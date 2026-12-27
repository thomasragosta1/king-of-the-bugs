import Foundation
import WebKit

/// Hands the game's files to the web view, at kotb://game/… There is no other way in: no internet, no other folder.
/// Everything is answered at once inside start(). So stop() can never come in the middle, and nobody talks to a task that is over (that would crash).
final class GameFiles: NSObject, WKURLSchemeHandler {
    static let scheme = "kotb"
    static let host = "game"
    static let start = URL(string: "kotb://game/index.html")!

    /// Nothing may be loaded from or sent to anywhere but the app. 'unsafe-inline' is for the small scripts js/manifest.js writes into the page.
    static let policy = ["default-src 'none'", "script-src kotb: 'unsafe-inline'", "style-src kotb: 'unsafe-inline'", "img-src kotb: data: blob:",
                         "font-src kotb:", "media-src kotb: data: blob:", "connect-src kotb:", "base-uri 'none'", "form-action 'none'",
                         "frame-src 'none'", "object-src 'none'", "worker-src 'none'"].joined(separator: "; ")

    /// iOS throws away a style sheet or a script that comes with the wrong type.
    static let types = ["html": "text/html; charset=utf-8", "css": "text/css; charset=utf-8", "js": "text/javascript; charset=utf-8",
                        "json": "application/json; charset=utf-8", "txt": "text/plain; charset=utf-8", "png": "image/png", "jpg": "image/jpeg",
                        "gif": "image/gif", "svg": "image/svg+xml", "woff2": "font/woff2", "mp3": "audio/mpeg", "m4a": "audio/mp4"]

    struct Answer {
        var status: Int
        var type = "text/plain; charset=utf-8"
        var data = Data()
        var more: [String: String] = [:]

        var headers: [String: String] {
            ["Content-Type": type, "Content-Length": String(data.count), "Content-Security-Policy": GameFiles.policy,
             "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"].merging(more) { $1 }
        }
        static func no(_ status: Int, _ text: String) -> Answer { Answer(status: status, data: Data(text.utf8)) }
    }

    private let root: URL
    private let state: () -> Data

    /// state: makes app-state.js. It is called every time the page asks, so a page that starts again gets what is stored now.
    init(root: URL = Bundle.main.bundleURL.appendingPathComponent("game", isDirectory: true), state: @escaping () -> Data) {
        self.root = root.resolvingSymlinksInPath()
        self.state = state
    }

    func answer(to request: URLRequest) -> Answer {
        guard (request.httpMethod ?? "GET") == "GET" else { return .no(405, "Only GET") }
        guard let url = request.url, url.scheme?.lowercased() == Self.scheme, url.host(percentEncoded: true) == Self.host,
              url.port == nil, url.user == nil, url.password == nil else { return .no(404, "Not here") }
        let path = url.path(percentEncoded: true)   // the query (?v=2.5.0) is not part of it
        if path == "/app-state.js" { return Answer(status: 200, type: Self.types["js"]!, data: state()) }
        guard let file = file(path), let type = Self.types[file.pathExtension.lowercased()], let all = try? Data(contentsOf: file, options: .mappedIfSafe)
        else { return .no(404, "Not here") }
        return Self.cut(all, type, request.value(forHTTPHeaderField: "Range"))
    }

    /// The file for a path, or nil. The game's own names are plain, so anything else is a trick: percent signs, dots in front, empty steps.
    private func file(_ path: String) -> URL? {
        guard path.first == "/", path.utf8.count < 200 else { return nil }
        let steps = path.dropFirst().split(separator: "/", omittingEmptySubsequences: false)
        guard steps.allSatisfy({ s in s.first != nil && s.first != "." && s.utf8.allSatisfy(Self.plain) }) else { return nil }
        let url = steps.reduce(root) { $0.appendingPathComponent(String($1), isDirectory: false) }.resolvingSymlinksInPath()
        guard url.path.hasPrefix(root.path + "/"), (try? url.resourceValues(forKeys: [.isRegularFileKey]))?.isRegularFile == true else { return nil }
        return url
    }

    private static func plain(_ c: UInt8) -> Bool {
        switch c {
        case UInt8(ascii: "a")...UInt8(ascii: "z"), UInt8(ascii: "A")...UInt8(ascii: "Z"), UInt8(ascii: "0")...UInt8(ascii: "9"),
             UInt8(ascii: "."), UInt8(ascii: "-"), UInt8(ascii: "_"): return true
        default: return false
        }
    }

    /// The whole file, or the piece a player for sound and film asks for ("bytes=0-1"). A Range that makes no sense is ignored, as the web's rules say.
    static func cut(_ all: Data, _ type: String, _ range: String?) -> Answer {
        let whole = Answer(status: 200, type: type, data: all, more: ["Accept-Ranges": "bytes"])
        guard let range, range.hasPrefix("bytes=") else { return whole }
        let ends = range.dropFirst(6).split(separator: "-", omittingEmptySubsequences: false).map { $0.trimmingCharacters(in: .whitespaces) }
        guard ends.count == 2, ends.allSatisfy({ $0.utf8.allSatisfy { (48...57).contains($0) } && $0.count < 16 }) else { return whole }
        let from: Int, to: Int
        switch (Int(ends[0]), Int(ends[1])) {
        case let (a?, b?): if b < a { return whole }; from = a; to = min(b, all.count - 1)
        case let (a?, nil): from = a; to = all.count - 1
        case let (nil, n?): from = n == 0 ? all.count : max(0, all.count - n); to = all.count - 1   // the last n bytes
        default: return whole
        }
        guard from < all.count else { return Answer(status: 416, type: type, more: ["Content-Range": "bytes */\(all.count)"]) }
        let piece = all.subdata(in: all.startIndex + from ..< all.startIndex + to + 1)
        return Answer(status: 206, type: type, data: piece, more: ["Accept-Ranges": "bytes", "Content-Range": "bytes \(from)-\(to)/\(all.count)"])
    }

    // MARK: WKURLSchemeHandler

    func webView(_ webView: WKWebView, start task: any WKURLSchemeTask) {
        let a = answer(to: task.request)
        guard let url = task.request.url, let head = HTTPURLResponse(url: url, statusCode: a.status, httpVersion: "HTTP/1.1", headerFields: a.headers)
        else { task.didFailWithError(URLError(.badURL)); return }
        task.didReceive(head)
        if !a.data.isEmpty { task.didReceive(a.data) }
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: any WKURLSchemeTask) {}   // it was finished before anybody could stop it

    // MARK: app-state.js

    /// window.__APP__, see "The bridge" in docs/APP.md. No string in it can end the script or break a line.
    static func stateScript(store: [String: String], cloud: [String: String]?, version: String, build: String) -> Data {
        let all: [String: Any] = ["v": 1, "version": version, "build": build, "store": store, "cloud": cloud ?? NSNull()]
        guard let data = try? JSONSerialization.data(withJSONObject: all, options: [.sortedKeys]) else { return Data("window.__APP__=null;".utf8) }
        let json = String(decoding: data, as: UTF8.self).replacingOccurrences(of: "<", with: "\\u003c")
            .replacingOccurrences(of: "\u{2028}", with: "\\u2028").replacingOccurrences(of: "\u{2029}", with: "\\u2029")
        return Data("window.__APP__=\(json);\n".utf8)
    }
}

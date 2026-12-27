import XCTest
import WebKit
@testable import KingOfTheBugs

final class FilesTests: XCTestCase {
    private var root: URL!, files: GameFiles!

    override func setUpWithError() throws {
        root = newFolder().appendingPathComponent("game", isDirectory: true)
        let fm = FileManager.default
        try fm.createDirectory(at: root.appendingPathComponent("js/core"), withIntermediateDirectories: true)
        try fm.createDirectory(at: root.appendingPathComponent("assets"), withIntermediateDirectories: true)
        for (name, text) in ["index.html": "<p>hi", "style.css": "p{}", "js/core/main.js": "1", "assets/title.mp3": "0123456789", "assets/a.png": "x", "assets/f.woff2": "x",
                             ".hidden": "no", "js/.git": "no", "notes.md": "no", "../secret.txt": "secret"] {
            try Data(text.utf8).write(to: root.appendingPathComponent(name))
        }
        try fm.createSymbolicLink(at: root.appendingPathComponent("assets/way-out.txt"), withDestinationURL: root.deletingLastPathComponent().appendingPathComponent("secret.txt"))
        try fm.createSymbolicLink(at: root.appendingPathComponent("up"), withDestinationURL: root.deletingLastPathComponent())
        files = GameFiles(root: root) { Data("window.__APP__={};".utf8) }
    }

    private func get(_ url: String, _ headers: [String: String] = [:]) -> PretendTask {
        let t = PretendTask(url, headers)
        files.webView(WKWebView(), start: t)
        XCTAssertTrue(t.finished, url)
        XCTAssertEqual(t.late, 0)
        return t
    }

    func testTypesAndHeaders() {
        for (path, type) in ["index.html": "text/html", "style.css": "text/css", "js/core/main.js": "text/javascript", "assets/title.mp3": "audio/mpeg",
                             "assets/a.png": "image/png", "assets/f.woff2": "font/woff2", "app-state.js": "text/javascript"] {
            let t = get("kotb://game/" + path)
            XCTAssertEqual(t.head?.statusCode, 200, path)
            XCTAssertEqual(t.head?.mimeType, type, path)
            XCTAssertEqual(t.head?.value(forHTTPHeaderField: "Content-Length"), String(t.body.count), path)
            XCTAssertEqual(t.head?.value(forHTTPHeaderField: "Cache-Control"), "no-store", path)
            XCTAssertEqual(t.head?.value(forHTTPHeaderField: "Content-Security-Policy"), GameFiles.policy, path)
        }
        XCTAssertFalse(GameFiles.policy.contains("http"))
        XCTAssertFalse(GameFiles.policy.contains("*"))
    }

    func testTheVersionBehindTheQuestionMarkDoesNotMatter() {
        XCTAssertEqual(get("kotb://game/js/core/main.js?v=2.5.0").body, Data("1".utf8))
        XCTAssertEqual(get("kotb://game/index.html?test").head?.statusCode, 200)
        XCTAssertEqual(get("kotb://game/index.html?x=/../../secret.txt#../secret.txt").body, Data("<p>hi".utf8))
    }

    func testNoWayOut() {
        for u in ["kotb://game/../secret.txt", "kotb://game/js/../../secret.txt", "kotb://game/%2e%2e/secret.txt", "kotb://game/..%2fsecret.txt", "kotb://game/%2e%2e%2fsecret.txt",
                  "kotb://game/js/%2E%2E/%2E%2E/secret.txt", "kotb://game/..%5csecret.txt", "kotb://game/assets/way-out.txt", "kotb://game/up/secret.txt", "kotb://game/index.html%00.png",
                  "kotb://game//etc/hosts", "kotb://game//index.html", "kotb://game/js//core/main.js", "kotb://game/./index.html", "kotb://game/.hidden", "kotb://game/js/.git", "kotb://game/%69ndex.html",
                  "kotb://game/notes.md", "kotb://game/js", "kotb://game/js/", "kotb://game/", "kotb://game", "kotb://other/index.html", "kotb:///index.html", "kotb://me@game/index.html",
                  "kotb://game:80/index.html", "https://game/index.html", "file:///etc/hosts", "kotb://game/nothing.js", "kotb://game/js/app-state.js", "kotb://game/" + String(repeating: "a", count: 5000)] {
            let t = get(u)
            XCTAssertEqual(t.head?.statusCode, 404, u)
            XCTAssertEqual(t.body, Data("Not here".utf8), u)
        }
    }

    func testOnlyReading() {
        var r = URLRequest(url: GameFiles.start)
        r.httpMethod = "POST"
        XCTAssertEqual(files.answer(to: r).status, 405)
    }

    func testPieces() {
        func piece(_ range: String) -> (Int?, String, String?) {
            let t = get("kotb://game/assets/title.mp3", ["Range": range])
            XCTAssertEqual(t.head?.value(forHTTPHeaderField: "Content-Length"), String(t.body.count), range)
            return (t.head?.statusCode, String(decoding: t.body, as: UTF8.self), t.head?.value(forHTTPHeaderField: "Content-Range"))
        }
        for (range, status, text, says) in [("bytes=0-1", 206, "01", "bytes 0-1/10"), ("bytes=3-", 206, "3456789", "bytes 3-9/10"), ("bytes=-4", 206, "6789", "bytes 6-9/10"),
                                            ("bytes=8-100", 206, "89", "bytes 8-9/10"), ("bytes=-100", 206, "0123456789", "bytes 0-9/10"), ("bytes=9-9", 206, "9", "bytes 9-9/10")] {
            let p = piece(range)
            XCTAssertEqual(p.0, status, range); XCTAssertEqual(p.1, text, range); XCTAssertEqual(p.2, says, range)
        }
        for range in ["bytes=10-", "bytes=-0", "bytes=99-100"] { let p = piece(range); XCTAssertEqual(p.0, 416, range); XCTAssertEqual(p.1, ""); XCTAssertEqual(p.2, "bytes */10") }
        for range in ["bytes=", "bytes=-", "bytes=5-2", "bytes=a-b", "bytes=0-1,3-4", "lines=1-2", "bytes=--1", "bytes=99999999999999999999-", "bytes=+1-2"] { let p = piece(range); XCTAssertEqual(p.0, 200, range); XCTAssertEqual(p.1, "0123456789", range) }
    }

    func testAStoppedTaskIsLeftAlone() {
        let t = PretendTask("kotb://game/index.html")
        let w = WKWebView()
        files.webView(w, start: t)
        t.stopped = true
        files.webView(w, stop: t)
        XCTAssertEqual(t.late, 0)
    }

    func testTheStateIsMadeWhenItIsAskedFor() {
        var n = 0
        let f = GameFiles(root: root) { n += 1; return Data("\(n)".utf8) }
        XCTAssertEqual(f.answer(to: URLRequest(url: URL(string: "kotb://game/app-state.js")!)).data, Data("1".utf8))
        XCTAssertEqual(f.answer(to: URLRequest(url: URL(string: "kotb://game/app-state.js?v=2")!)).data, Data("2".utf8))
    }

    func testNothingInASaveCanEndTheScript() throws {
        let nasty = "</script><script>alert(1)</script><!-- \u{2028}\u{2029} \" \\ \n \u{0} é 🐞"
        let s = String(decoding: GameFiles.stateScript(store: ["a": nasty], cloud: ["b": nasty], version: "1.0", build: "7"), as: UTF8.self)
        XCTAssertFalse(s.contains("<")); XCTAssertFalse(s.contains("\u{2028}")); XCTAssertFalse(s.contains("\u{2029}"))
        XCTAssertTrue(s.hasPrefix("window.__APP__={")); XCTAssertTrue(s.hasSuffix("};\n"))
        let o = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(s.dropFirst("window.__APP__=".count).dropLast(2).utf8)) as? [String: Any])
        XCTAssertEqual((o["store"] as? [String: String])?["a"], nasty)
        XCTAssertEqual((o["cloud"] as? [String: String])?["b"], nasty)
        XCTAssertEqual(o["v"] as? Int, 1); XCTAssertEqual(o["version"] as? String, "1.0"); XCTAssertEqual(o["build"] as? String, "7")
        let none = String(decoding: GameFiles.stateScript(store: [:], cloud: nil, version: "", build: ""), as: UTF8.self)
        XCTAssertTrue(none.contains("\"cloud\":null")); XCTAssertTrue(none.contains("\"store\":{}"))
    }

    /// What copy-game.sh put into the app: everything the game loads, and nothing else
    func testTheGameIsInTheApp() throws {
        let game = Bundle.main.bundleURL.appendingPathComponent("game", isDirectory: true), fm = FileManager.default
        XCTAssertEqual(try fm.contentsOfDirectory(atPath: game.path).sorted(), ["assets", "index.html", "js", "style.css"])
        let real = GameFiles { Data() }
        let list = try String(contentsOf: game.appendingPathComponent("js/manifest.js"), encoding: .utf8)
        let block = try XCTUnwrap(list.range(of: "const FILES=[").flatMap { a in list.range(of: "];", range: a.upperBound..<list.endIndex).map { list[a.upperBound..<$0.lowerBound] } })
        let names = block.components(separatedBy: "\n").map { $0.components(separatedBy: "//")[0] }.joined().components(separatedBy: "'").enumerated().filter { $0.offset % 2 == 1 }.map(\.element)
        XCTAssertGreaterThan(names.count, 90)
        for n in names.map({ "js/\($0).js" }) + ["index.html", "style.css", "js/boot.js", "assets/icon.png", "assets/fonts/jersey-10.woff2"] {
            XCTAssertEqual(real.answer(to: URLRequest(url: URL(string: "kotb://game/" + n)!)).status, 200, n)
        }
        for case let f as String in try XCTUnwrap(fm.enumerator(atPath: game.path)) {
            XCTAssertFalse(f.contains("/.") || f.hasPrefix("."), f)
            if !(f as NSString).pathExtension.isEmpty { XCTAssertEqual(real.answer(to: URLRequest(url: URL(string: "kotb://game/" + f)!)).status, 200, "\(f) is in the app, but nobody can get it") }
        }
    }
}

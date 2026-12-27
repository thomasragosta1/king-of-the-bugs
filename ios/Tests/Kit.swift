import XCTest
import WebKit
import OSLog
@testable import KingOfTheBugs

/// iCloud, as it would be with nobody at the other end
final class PretendCloud: CloudStore {
    var changed: ((String) -> Void)?
    var box: [String: String] = [:]
    var syncs = 0
    func all() -> [String: String] { box }
    func set(_ text: String, for key: String) -> Bool { guard CloudLimits.fits(text, for: key, in: box) else { return false }; box[key] = text; return true }
    func remove(_ key: String) -> Bool { guard Vault.good(key) else { return false }; box[key] = nil; return true }
    func sync() { syncs += 1 }
}

/// A request from the web view, without a web view. It notices what would crash in the real one.
final class PretendTask: NSObject, WKURLSchemeTask {
    let request: URLRequest
    var head: HTTPURLResponse?, body = Data(), finished = false, failed = false, stopped = false, late = 0
    init(_ url: String, _ headers: [String: String] = [:]) {
        var r = URLRequest(url: URL(string: url)!)
        headers.forEach { r.setValue($1, forHTTPHeaderField: $0) }
        request = r
    }
    private func called() { if finished || failed || stopped { late += 1 } }
    func didReceive(_ response: URLResponse) { called(); head = response as? HTTPURLResponse }
    func didReceive(_ data: Data) { called(); body.append(data) }
    func didFinish() { called(); finished = true }
    func didFailWithError(_ error: any Error) { called(); failed = true }
}

func newFolder() -> URL {
    let u = FileManager.default.temporaryDirectory.appendingPathComponent("test-" + UUID().uuidString, isDirectory: true)
    try! FileManager.default.createDirectory(at: u, withIntermediateDirectories: true)
    return u
}

struct Failed: Error, CustomStringConvertible { let description: String; init(_ s: String) { description = s } }

/// The real game in the real app screen, in a window, with files and an iCloud of its own.
@MainActor final class Game {
    let folder: URL, vault: Vault, cloud: PretendCloud?, screen: GameViewController
    private(set) var lines: [String] = []

    init(_ address: String = "kotb://game/index.html", folder: URL = newFolder(), cloud: PretendCloud? = PretendCloud()) {
        self.folder = folder
        vault = Vault(folder: folder)
        self.cloud = cloud
        screen = GameViewController(vault: vault, cloud: cloud, address: URL(string: address)!)
        // Everything that goes wrong in the page is written down: errors, files that don't load, promises nobody caught, things the policy forbids
        let ear = """
        window.__bad=[];
        addEventListener('error',e=>__bad.push('error: '+(e.message||'could not load '+(e.target&&(e.target.src||e.target.href)))+' '+(e.filename||'')+':'+(e.lineno||'')+' '+(e.error&&e.error.stack||'')),true);
        addEventListener('unhandledrejection',e=>__bad.push('nobody caught: '+(e.reason&&(e.reason.message+' '+e.reason.stack)||e.reason)));
        addEventListener('securitypolicyviolation',e=>__bad.push('policy: '+e.effectiveDirective+' '+e.blockedURI));
        for(const k of ['error','warn']){const was=console[k];console[k]=function(...a){__bad.push(k+': '+a.map(x=>x&&x.stack?x.message+' '+x.stack:String(x)).join(' '));return was.apply(this,a);};}
        """
        screen.webView.configuration.userContentController.addUserScript(WKUserScript(source: ear, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        screen.bridge.heard = { [weak self] in self?.lines.append($0) }
        Self.window.rootViewController = screen
    }

    static var window: UIWindow {
        let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }.first!
        return scene.windows.first!
    }

    func close() { Self.window.rootViewController = UIViewController() }

    @discardableResult func js(_ body: String, _ arguments: [String: Any] = [:]) async throws -> Any? {
        try await withCheckedThrowingContinuation { (c: CheckedContinuation<Any?, Error>) in
            screen.webView.callAsyncJavaScript("const r=await(async()=>{\(body)})();return r===undefined?null:r;", arguments: arguments, in: nil, in: .page) { r in
                switch r {
                case .success(let v): c.resume(returning: v is NSNull ? nil : v)
                case .failure(let e): c.resume(throwing: Failed((e as NSError).userInfo["WKJavaScriptExceptionMessage"] as? String ?? e.localizedDescription))
                }
            }
        }
    }

    func until(_ what: String, within seconds: Double = 30, _ ok: () async throws -> Bool) async throws {
        let end = Date().addingTimeInterval(seconds)
        while Date() < end {
            if (try? await ok()) == true { return }
            try await Task.sleep(nanoseconds: 200_000_000)
        }
        throw Failed("waited \(Int(seconds)) s for: \(what). Page at \(screen.webView.url?.absoluteString ?? "nowhere") says: \((try? await bad()) ?? []). App says: \(Self.log())")
    }
    func until(_ what: String, within seconds: Double = 30, js test: String) async throws {
        try await until(what, within: seconds) { try await self.js("return !!(\(test))") as? Bool == true }
    }

    /// What the app wrote into the phone's log in the last minute
    static func log() -> [String] {
        guard let s = try? OSLogStore(scope: .currentProcessIdentifier), let all = try? s.getEntries(at: s.position(date: Date().addingTimeInterval(-70))) else { return [] }
        return all.compactMap { $0 as? OSLogEntryLog }.filter { $0.subsystem == Bundle.main.bundleIdentifier }.map(\.composedMessage).suffix(20)
    }

    /// The title screen is up
    func started(within seconds: Double = 60) async throws {
        try await until("the title screen", within: seconds, js: "typeof Scenes!=='undefined'&&Scenes.top&&Scenes.top.name==='title'")
    }
    func bad() async throws -> [String] { try await js("return window.__bad") as? [String] ?? ["the page has no ear"] }

    /// One message through the bridge, from the page itself
    func post(_ message: String) async throws -> Any? { try await js("return await webkit.messageHandlers.app.postMessage(\(message))") }

    func kill() throws {   // not a pretend one: the process that runs the page is shot, as iOS does when memory is short
        guard let pid = process("_webProcessIdentifier") else { throw Failed("no web process") }
        XCTAssertEqual(Darwin.kill(pid, SIGKILL), 0)
    }

    /// The process that draws for the page and keeps its pictures
    var drawer: Int32? { process("_gpuProcessIdentifier") }
    private func process(_ name: String) -> Int32? {
        guard screen.webView.responds(to: NSSelectorFromString(name)), let pid = (screen.webView.value(forKey: name) as? NSNumber)?.int32Value, pid > 0 else { return nil }
        return pid
    }
}

import UIKit
import WebKit
import os

/// What the page may ask of the screen it is on
protocol BridgeHost: AnyObject {
    func ready()
    func share(_ text: String, done: @escaping (String) -> Void)
}

/// Answers webkit.messageHandlers.app.postMessage({do:…}), see "Page → app" in docs/APP.md.
/// It trusts nothing it hears: what isn't exactly right is answered with false.
final class Bridge: NSObject, WKScriptMessageHandlerWithReply {
    weak var host: BridgeHost?   // weak: the web view keeps the bridge, and the host keeps the web view
    private let vault: Vault
    private let cloud: CloudStore?
    private let haptics = Haptics()
    private let log = Logger(subsystem: Bundle.main.bundleIdentifier ?? "game", category: "game")
    /// The web pages the game may open, by name. Their address comes with the build (KBSite).
    static let pages = ["privacy": "privacy.html", "help": "help.html"]
    var heard: ((String) -> Void)?   // for the tests: every line of the log

    init(vault: Vault, cloud: CloudStore?) { self.vault = vault; self.cloud = cloud; super.init() }

    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping @MainActor @Sendable (Any?, String?) -> Void) {
        let from = message.frameInfo
        guard from.isMainFrame, from.securityOrigin.protocol == GameFiles.scheme, from.securityOrigin.host == GameFiles.host else { return replyHandler(false, nil) }
        var over = false   // a second answer to the same question would crash
        answer(message.body) { v in if !over { over = true; replyHandler(v, nil) } }
    }

    func answer(_ body: Any, _ reply: @escaping (Any) -> Void) {
        guard let m = body as? [String: Any], let what = m["do"] as? String else { return reply(false) }
        func text(_ name: String, _ most: Int = Vault.most) -> String? { (m[name] as? String).flatMap { $0.utf8.count <= most ? $0 : nil } }
        switch what {
        case "set":
            guard let k = text("k", 64), let v = text("v") else { return reply(false) }
            let ok = vault.set(v, for: k)
            if !ok { log.error("could not write \(k, privacy: .public)") }
            reply(ok)
        case "del":
            guard let k = text("k", 64) else { return reply(false) }
            reply(vault.remove(k))
        case "cloudSet":
            guard let cloud, let k = text("k", 64), let v = text("v", CloudLimits.one) else { return reply(false) }
            reply(cloud.set(v, for: k))
        case "cloudDel":
            guard let cloud, let k = text("k", 64) else { return reply(false) }
            reply(cloud.remove(k))
        case "buzz":
            guard let n = m["ms"] as? NSNumber, CFGetTypeID(n) != CFBooleanGetTypeID(), n.doubleValue.isFinite else { return reply(false) }
            haptics.buzz(n.doubleValue)
            reply(true)
        case "share":
            guard let t = text("text"), !t.isEmpty else { return reply(false) }
            guard let host else { return reply("fail") }
            host.share(t) { reply($0) }
        case "copy":
            guard let t = text("text") else { return reply(false) }
            UIPasteboard.general.string = t
            reply(true)
        case "paste":
            // iOS holds this line until the player has answered its question, so it must not be the main thread that waits
            DispatchQueue.global(qos: .userInitiated).async {
                let t = UIPasteboard.general.string ?? ""
                DispatchQueue.main.async { reply(t.utf8.count <= Vault.most ? t : "") }
            }
        case "open":
            guard let name = text("page", 20), let url = Self.page(name) else { return reply(false) }
            UIApplication.shared.open(url) { reply($0) }
        case "ready":
            haptics.prepare()
            host?.ready()
            reply(true)
        case "log":
            guard let t = text("text") else { return reply(false) }
            let line = String(t.prefix(2000))
            log.log("\(line, privacy: .public)")
            heard?(line)
            reply(true)
        default:
            reply(false)
        }
    }

    static func page(_ name: String, site: String? = Bundle.main.object(forInfoDictionaryKey: "KBSite") as? String) -> URL? {
        guard let file = pages[name], let site, site.hasPrefix("https://"), let base = URL(string: site.hasSuffix("/") ? site : site + "/") else { return nil }
        return URL(string: file, relativeTo: base)?.absoluteURL
    }
}

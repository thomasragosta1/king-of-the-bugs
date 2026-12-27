import XCTest
import WebKit
@testable import KingOfTheBugs

@MainActor final class BridgeTests: XCTestCase {
    private var vault: Vault!, cloud: PretendCloud!, bridge: Bridge!
    override func setUp() async throws { vault = Vault(folder: newFolder()); cloud = PretendCloud(); bridge = Bridge(vault: vault, cloud: cloud) }

    /// Answers that come at once
    private func ask(_ body: Any, _ b: Bridge? = nil) -> Any? { var out: Any?; (b ?? bridge).answer(body) { out = $0 }; return out }
    private func yes(_ body: [String: Any]) { XCTAssertEqual(ask(body) as? Bool, true, "\(body)".prefix(200).description) }
    private func no(_ body: Any, _ b: Bridge? = nil) { XCTAssertEqual(ask(body, b) as? Bool, false, "\(body)".prefix(200).description) }

    func testFiles() {
        yes(["do": "set", "k": "kotb3_slot_0", "v": "{}"])
        XCTAssertEqual(vault.get("kotb3_slot_0"), "{}")
        yes(["do": "del", "k": "kotb3_slot_0"])
        XCTAssertEqual(vault.all(), [:])
    }

    func testCloud() {
        yes(["do": "cloudSet", "k": "adv_1", "v": "{}"]); XCTAssertEqual(cloud.box, ["adv_1": "{}"])
        yes(["do": "cloudDel", "k": "adv_1"]); XCTAssertEqual(cloud.box, [:])
        yes(["do": "cloudSet", "k": "a", "v": String(repeating: "x", count: CloudLimits.one)])
        no(["do": "cloudSet", "k": "b", "v": String(repeating: "x", count: CloudLimits.one + 1)])
        yes(["do": "cloudSet", "k": "b", "v": String(repeating: "x", count: CloudLimits.one)])
        no(["do": "cloudSet", "k": "c", "v": String(repeating: "x", count: CloudLimits.one)])   // more than iCloud holds in all
        yes(["do": "cloudSet", "k": "b", "v": String(repeating: "y", count: CloudLimits.one)])   // the same place again is fine
        let without = Bridge(vault: vault, cloud: nil)
        no(["do": "cloudSet", "k": "a", "v": "1"], without); no(["do": "cloudDel", "k": "a"], without)
    }

    func testNonsense() {
        for body: Any in ["set", 5, NSNull(), [1, 2], [:] as [String: Any], ["do": 5], ["do": NSNull()], ["do": "format"], ["do": "SET", "k": "a", "v": "1"], ["do": ["set"]],
                          ["do": "set"], ["do": "set", "k": "a"], ["do": "set", "v": "1"], ["do": "set", "k": 5, "v": "1"], ["do": "set", "k": "a", "v": 5], ["do": "set", "k": "a", "v": NSNull()],
                          ["do": "set", "k": "a", "v": ["b": 1]], ["do": "set", "k": "../a", "v": "1"], ["do": "set", "k": "", "v": "1"], ["do": "set", "k": String(repeating: "a", count: 65), "v": "1"],
                          ["do": "set", "k": "a", "v": String(repeating: "x", count: Vault.most + 1)], ["do": "del"], ["do": "del", "k": "a/b"], ["do": "del", "k": ["a"]],
                          ["do": "cloudSet", "k": "a.b", "v": "1"], ["do": "cloudDel", "k": "é"], ["do": "buzz"], ["do": "buzz", "ms": "10"], ["do": "buzz", "ms": true], ["do": "buzz", "ms": Double.nan],
                          ["do": "buzz", "ms": Double.infinity], ["do": "copy"], ["do": "copy", "text": 5], ["do": "open"], ["do": "open", "page": "https://example.com"], ["do": "open", "page": 1], ["do": "log"]] {
            no(body)
        }
        XCTAssertEqual(vault.all(), [:]); XCTAssertEqual(cloud.box, [:])
        for body: Any in [["do": "share"], ["do": "share", "text": ""], ["do": "share", "text": 5], ["do": "share", "text": "nobody is there to show it"]] { XCTAssertEqual(ask(body) as? String, "fail") }
    }

    func testBuzz() {
        for (ms, kind) in [(1.0, Haptics.Kind.selection), (6, .selection), (8, .selection), (9, .light), (10, .light), (14, .light), (15, .medium), (30, .medium), (31, .heavy), (1e9, .heavy)] { XCTAssertEqual(Haptics.kind(ms), kind, "\(ms)") }
        for ms in [0, 6, 10, 20, 60, -5] { yes(["do": "buzz", "ms": ms]) }
    }

    func testCopyAndPaste() async throws {
        yes(["do": "copy", "text": "KOTB3.abc."])
        let back = await withCheckedContinuation { (c: CheckedContinuation<String?, Never>) in bridge.answer(["do": "paste"]) { c.resume(returning: $0 as? String) } }
        XCTAssertEqual(back, "KOTB3.abc.")
    }

    func testPages() {
        XCTAssertEqual(Bridge.page("privacy", site: "https://example.com/game/")?.absoluteString, "https://example.com/game/privacy.html")
        XCTAssertEqual(Bridge.page("help", site: "https://example.com/game")?.absoluteString, "https://example.com/game/help.html")
        for site in ["", "http://example.com/", "javascript:alert(1)", nil] { XCTAssertNil(Bridge.page("help", site: site)) }
        for name in ["", "../x", "Privacy", "https://example.com"] { XCTAssertNil(Bridge.page(name, site: "https://example.com/")) }
    }

    func testLogAndReady() {
        final class Host: BridgeHost { var n = 0; func ready() { n += 1 }; func share(_ t: String, done: @escaping (String) -> Void) { done("cancel") } }
        let h = Host(); bridge.host = h
        var heard: [String] = []; bridge.heard = { heard.append($0) }
        yes(["do": "log", "text": String(repeating: "x", count: 9000)]); XCTAssertEqual(heard.map(\.count), [2000])
        yes(["do": "ready"]); XCTAssertEqual(h.n, 1)
        XCTAssertEqual(ask(["do": "share", "text": "hi"]) as? String, "cancel")
    }

    func testWhatICloudSays() {
        XCTAssertEqual([NSUbiquitousKeyValueStoreServerChange, NSUbiquitousKeyValueStoreInitialSyncChange, NSUbiquitousKeyValueStoreAccountChange, NSUbiquitousKeyValueStoreQuotaViolationChange, 99].map(ICloud.why), ["server", "first", "account", "full", "server"])
        XCTAssertEqual(ICloud.why(nil), "server")
    }

    /// A page from somewhere else has the same door in front of it, but nobody opens
    func testOnlyTheGameIsAnswered() async throws {
        let c = WKWebViewConfiguration(); c.websiteDataStore = .nonPersistent()
        c.userContentController.addScriptMessageHandler(bridge, contentWorld: .page, name: "app")
        for base in ["https://game/index.html", "http://localhost/", "file:///game/index.html"] {
            let w = WKWebView(frame: CGRect(x: 0, y: 0, width: 100, height: 100), configuration: c)
            w.loadHTMLString("<p id=p>hi", baseURL: URL(string: base))
            var said: Any?
            for _ in 0..<50 {
                try await Task.sleep(nanoseconds: 100_000_000)
                said = try? await w.callAsyncJavaScript("if(!document.getElementById('p'))return 'wait';return await webkit.messageHandlers.app.postMessage({do:'set',k:'evil',v:'1'})", arguments: [:], in: nil, contentWorld: .page)
                if said as? String != "wait", said != nil { break }
            }
            XCTAssertEqual(said as? Bool, false, base)
        }
        XCTAssertEqual(vault.all(), [:])
    }
}

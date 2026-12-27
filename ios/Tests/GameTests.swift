import XCTest
import WebKit
@testable import KingOfTheBugs

/// The real game, in the engine it has on an iPhone
@MainActor final class GameTests: XCTestCase {
    private var game: Game!
    override func setUp() async throws { continueAfterFailure = false }
    override func tearDown() async throws { game?.close(); game = nil }

    private func needsTheBridge() async throws {   // js/core/app.js, the page's half of the bridge
        if try await game.js("return typeof App==='undefined'||typeof Store==='undefined'") as? Bool == true { throw XCTSkip("js/core/app.js is not in the game yet") }
    }

    func testTheGameStarts() async throws {
        let t = Date()
        game = Game()
        try await game.started()
        print("PROBE title screen after \(String(format: "%.1f", Date().timeIntervalSince(t))) s")
        let files = try await game.js("return FILES.length") as? Int ?? 0
        XCTAssertGreaterThan(files, 90)
        let there = try await game.js("return [...document.scripts].filter(s=>s.src).map(s=>s.src)") as? [String] ?? []
        XCTAssertGreaterThanOrEqual(there.count, files + 2)
        XCTAssertTrue(there.allSatisfy { $0.hasPrefix("kotb://game/") })
        let missing = try await game.js("const t={Main:typeof Main,World:typeof World,Save:typeof Save,Dialog:typeof Dialog,Script:typeof Script,BUGS:typeof BUGS,MAPS:typeof MAPS,Fish:typeof Fish,Music:typeof Music,CHAPTERS:typeof CHAPTERS,ITEMS:typeof ITEMS};return Object.keys(t).filter(k=>t[k]==='undefined')") as? [String]
        XCTAssertEqual(missing, [])
        let fonts = try await game.js("await document.fonts.ready;return [...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family.replace(/\"/g,'')).sort()") as? [String]
        XCTAssertEqual(fonts, ["Jersey 10", "Jersey 15", "Press Start 2P"])
        let look = try await game.js("const s=getComputedStyle(document.body);return {touch:document.body.classList.contains('touch'),display:s.display,over:s.overflow,w:innerWidth,h:innerHeight,ctrl:getComputedStyle(document.getElementById('ctrl')).display}") as? [String: Any]
        XCTAssertEqual(look?["touch"] as? Bool, true); XCTAssertEqual(look?["display"] as? String, "flex"); XCTAssertEqual(look?["ctrl"] as? String, "block")
        XCTAssertEqual(look?["w"] as? Double, Double(game.screen.view.bounds.width)); XCTAssertEqual(look?["h"] as? Double, Double(game.screen.view.bounds.height), "from edge to edge")
        let painted = try await game.js("await new Promise(r=>setTimeout(r,1500));const d=X.getImageData(0,0,SCREEN.width,SCREEN.height).data,s=new Set();for(let i=0;i<d.length;i+=404)s.add(d[i]<<16|d[i+1]<<8|d[i+2]);return s.size") as? Int
        XCTAssertGreaterThan(painted ?? 0, 30, "there is a picture")
        let bad = try await game.bad()
        XCTAssertEqual(bad, [])
    }

    /// Not a test but a list, for whoever writes the page's side: what does this engine have?
    func testWhatThisEngineCanDo() async throws {
        game = Game()
        try await game.started()
        let can = try await game.js("""
        const c={};c.secure=isSecureContext;c.origin=location.origin;c.audioSession='audioSession' in navigator;c.audioSessionType=navigator.audioSession&&navigator.audioSession.type;
        c.vibrate='vibrate' in navigator;c.share=typeof navigator.share;c.clipboard=!!navigator.clipboard;c.gamepads=typeof navigator.getGamepads;c.standalone=navigator.standalone;c.compression=typeof CompressionStream;
        c.serviceWorker='serviceWorker' in navigator;c.dpr=devicePixelRatio;c.touch=matchMedia('(pointer:coarse)').matches;c.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
        try{localStorage.setItem('t','1');c.localStorage=localStorage.getItem('t');localStorage.removeItem('t');}catch(e){c.localStorage=String(e);}
        const a=new AudioContext();await new Promise(r=>setTimeout(r,500));c.audioWithoutATap=a.state;const t0=a.currentTime;await new Promise(r=>setTimeout(r,300));c.audioClockRuns=a.currentTime>t0;a.close();
        const g=n=>getComputedStyle(document.documentElement).getPropertyValue(n);c.home=g('--home');c.screen=[innerWidth,innerHeight];c.canvas=[SCREEN.width,SCREEN.height,SCREEN.style.width,SCREEN.style.height];c.wasFocused=document.hasFocus();c.agent=navigator.userAgent;
        const f0=Main.frame,p0=performance.now();await new Promise(r=>setTimeout(r,3000));c.fps=Math.round((Main.frame-f0)/(performance.now()-p0)*1000);return JSON.stringify(c);
        """) as? String
        print("PROBE \(can ?? "nothing")")
        XCTAssertTrue(can?.contains("\"secure\":true") == true)
    }

    func testNothingGoesOut() async throws {
        game = Game()
        try await game.started()
        let r = try await game.js("""
        const out={};for(const u of['https://example.com/','http://example.com/x.js','https://1.1.1.1/','file:///etc/hosts','kotb://other/index.html'])out[u]=await fetch(u).then(()=>'WENT OUT',e=>'refused');
        out.beacon=await new Promise(r=>{try{r(navigator.sendBeacon('https://example.com/b','x')?'maybe':'refused')}catch(e){r('refused')}});
        out.socket=await new Promise(r=>{try{const w=new WebSocket('wss://example.com/');w.onopen=()=>r('WENT OUT');w.onerror=()=>r('refused');}catch(e){r('refused')}});
        out.image=await new Promise(r=>{const i=new Image();i.onload=()=>r('WENT OUT');i.onerror=()=>r('refused');i.src='https://example.com/a.png'});
        out.script=await new Promise(r=>{const i=document.createElement('script');i.onload=()=>r('WENT OUT');i.onerror=()=>r('refused');i.src='https://example.com/a.js';document.body.append(i)});
        out.window=window.open('https://example.com/')?'WENT OUT':'refused';
        return out
        """) as? [String: String] ?? [:]
        XCTAssertEqual(r.count, 10)
        for (k, v) in r { XCTAssertNotEqual(v, "WENT OUT", k) }
        let bad = try await game.bad()
        for d in ["connect-src https://example.com", "img-src https://example.com", "script-src"] { XCTAssertTrue(bad.contains { $0.hasPrefix("policy: ") && $0.contains(d) }, "\(d) in \(bad)") }
        // and nobody gets the page to go somewhere else
        for u in ["https://example.com/", "kotb://game/style.css", "kotb://game/index.html?test", "about:blank", "data:text/html,hi", "javascript:void(0)"] {
            _ = try? await game.js("location.href=u", ["u": u])
            try await Task.sleep(nanoseconds: 300_000_000)
        }
        XCTAssertEqual(game.screen.webView.url, GameFiles.start)
        let still = try await game.js("return Scenes.top.name") as? String
        XCTAssertEqual(still, "title")
        // a frame inside the page can't talk to the app either
        let frame = try await game.js("const f=document.createElement('iframe');document.body.append(f);try{const w=f.contentWindow;if(!w.webkit)return 'no door';return await w.webkit.messageHandlers.app.postMessage({do:'set',k:'evil',v:'1'})}catch(e){return 'threw'}")
        print("PROBE a frame gets \(frame ?? "nil")")
        XCTAssertNotEqual(frame as? Bool, true)
        XCTAssertNil(game.vault.get("evil"))
    }

    func testAnswersFromThePage() async throws {
        game = Game()
        try await game.started()
        for m in ["'x'", "null", "5", "[]", "{}", "{do:1}", "{do:'set',k:'../a',v:'1'}", "{do:'set',k:'a',v:1}", "{do:'set',k:'a'.repeat(65),v:'1'}", "{do:'buzz',ms:NaN}", "{do:'buzz',ms:true}", "{do:'erase everything'}"] {
            let v = try await game.js("return (await webkit.messageHandlers.app.postMessage(\(m)))===false")
            XCTAssertEqual(v as? Bool, true, m)
        }
        let long = try await game.js("return [await webkit.messageHandlers.app.postMessage({do:'set',k:'a',v:'x'.repeat(4*1024*1024+1)}),await webkit.messageHandlers.app.postMessage({do:'set',k:'a',v:'x'.repeat(4*1024*1024)})]") as? [Bool]
        XCTAssertEqual(long, [false, true])
        let how = try await game.js("const o=[];for(const n of[2e4,2e5,4e6]){const v='x'.repeat(n),t=performance.now();await webkit.messageHandlers.app.postMessage({do:'set',k:'b',v});o.push(n/1000+' KB: '+(performance.now()-t).toFixed(0)+' ms');}return o.join(', ')") as? String
        print("PROBE a save from the page to the disk: \(how ?? "")")
        let exact = try await game.js("return (await webkit.messageHandlers.app.postMessage({do:'buzz',ms:10}))===true")
        XCTAssertEqual(exact as? Bool, true, "true is really true")
        XCTAssertEqual(game.vault.all().keys.filter { $0 == "a" }, ["a"])
    }

    /// What is stored comes back: after loading the page again, after the page's process is killed, and in a new app.
    func testASaveSurvives() async throws {
        let box = PretendCloud(); box.box = ["adv_x": "{\"v\":1}"]
        game = Game(cloud: box)
        try await game.started()
        let save = "{\"name\":\"MAX </script> é 🐞 \u{2028}\"}"
        let ok = try await game.js("return await webkit.messageHandlers.app.postMessage({do:'set',k:'test_save',v:s})", ["s": save]) as? Bool
        XCTAssertEqual(ok, true)
        XCTAssertEqual(try String(contentsOf: game.folder.appendingPathComponent("test_save.json"), encoding: .utf8), save, "on the disk")
        let state = "const w={};(new Function('window',await(await fetch('app-state.js')).text()))(w);return w.__APP__"
        // new Function is not allowed by the policy, and that is right. Read it as text instead.
        let run = try? await game.js(state)
        XCTAssertNil(run)
        func stored() async throws -> [String: Any] {
            let t = try await game.js("return await(await fetch('app-state.js')).text()") as? String ?? ""
            return try XCTUnwrap(JSONSerialization.jsonObject(with: Data(t.dropFirst("window.__APP__=".count).dropLast(2).utf8)) as? [String: Any])
        }
        var a = try await stored()
        XCTAssertEqual((a["store"] as? [String: String])?["test_save"], save); XCTAssertEqual(a["cloud"] as? [String: String], ["adv_x": "{\"v\":1}"])

        _ = try? await game.js("window.__old=1;location.reload()")
        try await game.until("the page to start again", js: "!window.__old&&typeof Scenes!=='undefined'&&Scenes.top&&Scenes.top.name==='title'")
        a = try await stored()
        XCTAssertEqual((a["store"] as? [String: String])?["test_save"], save, "after a reload")

        for n in 1...2 {
            _ = try await game.js("window.__old=1")
            let t = Date()
            try game.kill()
            try await game.until("the game to come back after its process was killed", within: 60, js: "!window.__old&&typeof Scenes!=='undefined'&&Scenes.top&&Scenes.top.name==='title'")
            print("PROBE back \(String(format: "%.1f", Date().timeIntervalSince(t))) s after crash \(n)")
            a = try await stored()
            XCTAssertEqual((a["store"] as? [String: String])?["test_save"], save, "after a crash")
        }
        let folder = game.folder
        game.close()
        game = Game(folder: folder, cloud: nil)
        try await game.started()
        a = try await stored()
        XCTAssertEqual((a["store"] as? [String: String])?["test_save"], save, "in a new app"); XCTAssertTrue(a["cloud"] is NSNull)
    }

    func testKillManyTimes() async throws {   // TEMPORARY
        let folder = ProcessInfo.processInfo.environment["SHOTS"].map { URL(fileURLWithPath: $0) }
        print("PROBE kill: the folder is \(folder?.path ?? "missing")")
        game = Game()
        try await game.started()
        for n in 1...24 {
            let quiet = n % 2 == 0
            _ = try await game.js("window.__old=1;if(q)dispatchEvent(new Event('pagehide'));return 1", ["q": quiet])
            try await Task.sleep(nanoseconds: 900_000_000)
            let before = "web \(game.screen.webView.value(forKey: "_webProcessIdentifier") ?? "?"), drawer \(game.drawer ?? 0)"
            let mark = folder?.appendingPathComponent("killed")
            if let mark { do { try before.write(to: mark, atomically: true, encoding: .utf8) } catch { print("PROBE kill: no mark: \(error)") } }
            let t = Date()
            try game.kill()
            try await game.until("the game to come back", within: 900, js: "!window.__old&&typeof Scenes!=='undefined'&&Scenes.top&&Scenes.top.name==='title'")
            if let mark { try? FileManager.default.removeItem(at: mark) }
            let sound = try? await game.js("const c=new AudioContext(),r=[c.sampleRate,c.currentTime,c.state].join();c.close();return r") as? String
            print("PROBE kill \(n) \(quiet ? "asleep" : "playing"): back after \(String(format: "%.1f", Date().timeIntervalSince(t))) s. Before: \(before). Now: web \(game.screen.webView.value(forKey: "_webProcessIdentifier") ?? "?"), drawer \(game.drawer ?? 0). Sound: \(sound ?? "?")")
        }
    }

    func testReadyTakesTheCoverAway() async throws {
        game = Game()
        XCTAssertFalse(game.screen.isUncovered)
        try await game.started()
        try await needsTheBridge()
        let t = Date()
        try await game.until("'ready'", within: 7) { self.game.screen.isReady }
        XCTAssertLessThan(Date().timeIntervalSince(t), 7)
        try await game.until("the cover to go", within: 3) { self.game.screen.isUncovered }
    }

    func testTheCoverNeverStays() async throws {
        game = Game("kotb://game/js/boot.js")   // a page that will never be ready
        try await game.until("the cover to go", within: 40) { self.game.screen.isUncovered }
    }

    /// The game's own save, written by the game's own code
    func testTheGameSavesThroughTheBridge() async throws {
        game = Game()
        try await game.started()
        try await needsTheBridge()
        _ = try await game.js("G=freshState();G.name='MAX';G.party.push(newBug('stag',9));if(!Save.write(2))throw new Error('no')")
        try await game.until("the file", within: 5) { self.game.vault.get("kotb3_slot_2")?.contains("\"MAX\"") == true }
        try game.kill()
        try await game.until("the save in the game after a crash", within: 60, js: "typeof Save!=='undefined'&&Scenes.top&&Save.info(2)&&Save.info(2).name==='MAX'")
        let bad = try await game.bad()
        XCTAssertEqual(bad, [])
    }

    /// iOS ends the process that draws. The page doesn't notice, but every picture it kept is empty. The app has to notice, and start the game again.
    func testThePicturesComeBack() async throws {
        game = Game()
        try await game.started()
        try await needsTheBridge()
        try await game.until("'ready'", within: 7) { self.game.screen.isReady }
        let full = "(()=>{const d=BugArt.get('stag').getContext('2d').getImageData(0,0,64,64).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n})()"
        let before = try await game.js("return \(full)") as? Int ?? 0
        XCTAssertGreaterThan(before, 300, "a bug")
        _ = try await game.js("""
        window.__old=1;window.__lost=[];G=freshState();G.name='MAX';G.party.push(newBug('stag',9));if(!Save.write(1))throw new Error('no');
        window.__try={};for(const[n,s,o]of[['tiny',4],['small',64],['big',900],['read often',64,{willReadFrequently:true}]]){const c=makeCanvas(s,s),g=c.getContext('2d',o);g.fillStyle='#fff';g.fillRect(0,0,s,s);g.getImageData(0,0,1,1);
          for(const e of['contextlost','contextrestored'])c.addEventListener(e,()=>__lost.push(n+' '+e));__try[n]=g;}
        """)
        guard let pid = game.drawer else { throw XCTSkip("this iOS draws in the page's own process") }
        XCTAssertEqual(Darwin.kill(pid, SIGKILL), 0)
        for wait in [300, 1500] {
            try await Task.sleep(nanoseconds: UInt64(wait) * 1_000_000)
            let now = try? await game.js("const o={};if(!window.__old)return 'started again already';for(const k in __try){try{o[k]=__try[k].getImageData(0,0,1,1).data[0]===255?'there':'EMPTY';}catch(e){o[k]=e.name;}}try{o.stag=\(full)+' of \(before)';}catch(e){o.stag=e.name;}o.events=__lost.join();return JSON.stringify(o)") as? String
            print("PROBE \(wait) ms after the drawing process died: \(now ?? "no answer")")
        }
        game.screen.wake()   // back from another app
        let t = Date()
        try await game.until("the game to start again", within: 60, js: "!window.__old&&typeof Scenes!=='undefined'&&Scenes.top&&Scenes.top.name==='title'")
        try await game.until("'ready' again", within: 10) { self.game.screen.isReady && self.game.screen.isUncovered }
        print("PROBE back \(String(format: "%.1f", Date().timeIntervalSince(t))) s after that")
        let after = try await game.js("return [\(full),Save.info(1)&&Save.info(1).name]") as? [Any]
        XCTAssertEqual(after?.first as? Int, before, "the bug is there again"); XCTAssertEqual(after?.last as? String, "MAX", "and so is the save")
    }

    func testICloudReachesTheGame() async throws {
        game = Game()
        game.cloud?.changed?("server")   // before the page is there: kept until it is
        try await game.started()
        try await needsTheBridge()
        _ = try await game.js("window.__native=[];const was=App.native;App.native=function(t,d){__native.push([t,d&&d.why,d&&d.all?Object.keys(d.all).join():null]);return was.call(this,t,d)}")
        game.cloud?.box["adv_zz"] = "{\"v\":1,\"gone\":5}"
        game.cloud?.changed?("first")
        try await game.until("the news", within: 5, js: "__native.some(n=>n[0]==='cloud'&&n[1]==='first'&&n[2].includes('adv_zz'))")
        game.screen.sleep(); game.screen.wake()
        try await game.until("sleep and wake", within: 5, js: "['sleep','wake'].every(t=>__native.some(n=>n[0]===t))")
    }

    func testNobodyKeepsTheScreen() async throws {
        weak var screen: GameViewController?, web: WKWebView?
        do {
            var g: Game? = Game()
            try await g!.started()
            screen = g!.screen; web = g!.screen.webView
            g!.close(); g = nil
        }
        for _ in 0..<100 where screen != nil || web != nil { try await Task.sleep(nanoseconds: 100_000_000) }
        XCTAssertNil(screen); XCTAssertNil(web)
    }
}

import XCTest
@testable import KingOfTheBugs

/// The story bot of tools/story.js plays the whole game, from the bed to the credits, inside WebKit. Every error in the page counts.
@MainActor final class StoryTests: XCTestCase {
    func testTheWholeStory() async throws {
        // Macs in the cloud are short of everything, and now and then one ends the process that draws. That is not the story's fault (testThePicturesComeBack is about it).
        if try await play(last: false) == false { print("STORY once more, from the bed"); _ = try await play(last: true) }
    }

    /// false: the drawing process died on the way, so this one doesn't count
    private func play(last: Bool) async throws -> Bool {
        let game = Game("kotb://game/index.html?test")
        defer { game.close() }
        try await game.until("the test page", within: 60, js: "window.Test&&Test.manual")
        let breath = try await game.js("""
        const std=(n,r)=>{if(!Scenes.defs[n]){console.warn('stand-in for scene '+n);Scenes.register(n,{update(){Scenes.pop(r);},draw(){}});}};
        std('battle',{win:true});for(const n of['evolve','crest','credits','shop','hotel'])std(n);for(const m of['runner','cicada','strider','sudoku','dungball','dragonfly','flight','sorting'])std(m,{win:true,score:100});
        const say=Dialog.say;Dialog.say=function(...q){if(this.active)console.error('WIPED OFF THE SCREEN by "'+String(q[1]).slice(0,60)+'"');return say.apply(this,q);};
        window.__quests=[];const quest=S.quest;S.quest=function(id){__quests.push(id);return quest.call(this,id);};
        Test.fast=true;Test.winAll=true;
        const all=[],make=makeCanvas;makeCanvas=(w,h)=>{const c=make(w,h);all.push(new WeakRef(c));return c;};
        window.__kept=()=>{let n=0,b=0;for(const r of all){const c=r.deref();if(c){n++;b+=c.width*c.height*4;}}return n+' pictures, '+Math.round(b/1048576)+' MB';};
        // After every step the bot lets the page breathe. It does that with a MessageChannel, and in WebKit such a message goes through another process and back.
        // postMessage stays inside the page, so this is the same thing, only quicker.
        const time=async(f,n)=>{const t=performance.now();for(let i=0;i<n;i++)await f();return((performance.now()-t)/n).toFixed(3);},slow=await time(()=>Test.flush(),200),q=[];
        addEventListener('message',e=>{if(e.source===window&&e.data==='breathe'){const r=q.shift();if(r)r();}});Test.flush=()=>new Promise(r=>{q.push(r);window.postMessage('breathe','*');});
        const quick=await time(()=>Test.flush(),200);
        (async()=>{await Test.start({map:'dept',party:[],flags:{},enter:true});window.__story=await Test.story({winAll:true,max:20000});})().catch(e=>{window.__story={ok:false,why:'crash: '+e.message+' '+e.stack};});
        return 'one breath: '+slow+' ms with a channel, '+quick+' ms with postMessage';
        """)
        print("STORY \(breath ?? "")")
        let start = Date(), drawer = game.drawer
        var said = 0
        while Date().timeIntervalSince(start) < 900 {
            try await Task.sleep(nanoseconds: 3_000_000_000)
            if !last, game.drawer != drawer { print("STORY the drawing process died after \(Int(Date().timeIntervalSince(start))) s"); return false }
            let s = try await game.js("return {n:__quests.length,at:JSON.stringify(Test.where()).slice(0,300),kept:__kept(),done:!!window.__story}") as? [String: Any] ?? [:]
            let n = s["n"] as? Int ?? 0
            if n >= said + 10 || s["done"] as? Bool == true { said = n; print("STORY \(Int(Date().timeIntervalSince(start))) s, \(n) steps, \(s["kept"] ?? ""), \(s["at"] ?? "")") }
            if s["done"] as? Bool == true { break }
        }
        let end = try await game.js("const r=window.__story;return r?{ok:r.ok,why:(r.why||'')+' '+JSON.stringify(r.at||{}),done:!!G.flags.gameDone,steps:__quests.length}:null") as? [String: Any]
        let bad = try await game.bad()
        for b in bad.prefix(40) { print("STORY PROBLEM \(b.prefix(600))") }
        XCTAssertEqual(end?["ok"] as? Bool, true, "\(end ?? [:])")
        XCTAssertEqual(end?["done"] as? Bool, true, "the last page of the story")
        XCTAssertEqual(bad.count, 0, "\(bad.prefix(5))")
        return true
    }
}

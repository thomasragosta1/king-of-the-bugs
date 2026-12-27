import XCTest
@testable import KingOfTheBugs

/// The story bot runs through the talk and wins every fight without looking. This one takes its time, with the game's own clock and nothing skipped:
/// a real battle, all eight mini-games, every screen of the menu, and a save code out and in again.
@MainActor final class RealThingTests: XCTestCase {
    private var game: Game!
    override func setUp() async throws { continueAfterFailure = false }
    override func tearDown() async throws { game?.close(); game = nil }

    func testTheRealThing() async throws {
        // As in StoryTests: when the Mac ends the process that draws, the app starts the game again, and this has to begin once more
        if try await play(last: false) == false { print("PROBE the real thing once more"); _ = try await play(last: true) }
    }

    private func play(last: Bool) async throws -> Bool {
        game = Game()
        defer { game.close() }
        try await game.started()
        let drawer = game.drawer
        let r: [String: Any]
        do { r = try await game.js(Self.page) as? [String: Any] ?? [:] } catch { if !last, game.drawer != drawer { return false } else { throw error } }
        for l in r["log"] as? [String] ?? [] { print("PROBE real: \(l)") }
        XCTAssertEqual(r["left"] as? [String], [])
        let bad = try await game.bad()
        XCTAssertEqual(bad, [])
        XCTAssertTrue(game.vault.get("kotb3_slot_0")?.contains("\"MAX\"") == true, "and the save is a file")
        return true
    }

    /// A code from tools/pack.js, made by another engine. It has to open here, and come out the same, letter for letter: people carry codes between the website and the app.
    func testACodeFromAnotherEngine() async throws {
        let text = #"{"v":3,"name":"ROBIN","map":"dept","x":4,"y":6,"dir":"down","party":[],"box":[],"seen":{},"caught":{},"bag":{},"had":{},"money":300,"crests":[],"crestTeam":{},"flags":{"woke":true,"chapter":1},"quest":"c1","gear":{"hat":"none","jacket":"red","pants":"pajama","tool":"backpack"},"gearOwned":{"cap":1,"none":1,"red":1,"jeans":1,"backpack":1},"rest":{"map":"dept","x":10,"y":10,"dir":"up"},"visited":{"dept":true},"repel":0,"lure":0,"goldDex":{},"hatching":[],"finds":[],"read":{},"fish":{"casts":0,"got":{},"things":{},"maps":{},"row":0},"stats":{"steps":0,"battles":0,"wins":0,"catches":0,"golden":0,"perfect":0,"time":2.3166666666666633,"swats":0,"scores":{}},"uid":1,"savedAt":1790000000000}"#
        let code = "W3xhTktmec7JGaUDsg0w6gAArMEGpEpEM85kLghMbjehupQQD9dm51khGUIt2OSEo96ydK8PCSSzwvanaE"
        game = Game()
        try await game.started()
        let r = try await game.js("const t=performance.now(),a=Pack.unzip(code),b=Pack.zip(text);return [a,b,Math.round(performance.now()-t)+' ms']", ["text": text, "code": code]) as? [Any]
        XCTAssertEqual(r?[0] as? String, text); XCTAssertEqual(r?[1] as? String, code)
        print("PROBE a code in and out: \(r?[2] ?? "")")
    }

    private static let page = """
    const nap=n=>new Promise(r=>setTimeout(r,n)),press=async(b,ms=50)=>{Input.press(b,'touch');await nap(ms);Input.release(b);await nap(30);},left=[],log=[];
    const top=()=>Scenes.top?Scenes.top.name:'nothing';
    G=freshState();G.name='MAX';G.flags={firstCatch:true,chapter:9,humTold:true};G.crests=['moss','ripple'];
    for(const[id,lv]of[['stag',14],['ladybug',12],['strider',11]])if(BUGS[id])G.party.push(newBug(id,lv));
    for(const id of['honey','silknet','berry'])addItem(id,3);
    Save.write(0);Scenes.reset('world',{map:'mosswick',x:28,y:27});await nap(500);
    // a fight from the first word to the last, with nothing but the A button (and a step to the side when it is asked who comes next)
    const t0=performance.now();let end=null;Scenes.push('battle',{kind:'wild',team:[['ladybug',6]]}).then(r=>end=r||{});
    for(let i=0;i<900&&!end;i++)await press('a',40);
    log.push('battle '+JSON.stringify(end)+' in '+((performance.now()-t0)/1000).toFixed(1)+' s');if(!end||!end.win){left.push('the battle did not end: '+top());}
    for(let i=0;i<60&&top()!=='world';i++)await press('a');
    // every mini-game: begin, press this and that for a while, look whether there is a picture
    const colors=()=>{const d=X.getImageData(0,0,SCREEN.width,SCREEN.height).data,s=new Set();for(let i=0;i<d.length;i+=1204)s.add(d[i]<<16|d[i+1]<<8|d[i+2]);return s.size;};
    for(const m of['runner','cicada','strider','sudoku','dungball','dragonfly','flight','sorting']){const depth=Scenes.stack.length;Scenes.push(m,{level:1});await nap(250);if(top()!==m){left.push(m+' does not open');continue;}
      for(let i=0;i<26;i++)await press(i<4?'a':pick(['a','left','right','up','down','a']));const n=colors();if(n<12)left.push(m+' has only '+n+' colors');log.push(m+' '+n);while(Scenes.stack.length>depth)Scenes.pop({win:false});Script.waits=[];}
    // and every screen of the menu
    for(const[s,a]of[['menu'],['party'],['bag'],['dex'],['wardrobe'],['notebook'],['fishlog'],['crests'],['travel'],['options'],['about'],['slots',{mode:'load'}],['savecode',{n:0}],['saved',{slot:0}]]){const depth=Scenes.stack.length;Scenes.push(s,a);await nap(200);if(top()!==s){left.push(s+' does not open: '+top());continue;}
      for(const b of['down','right','up'])await press(b);const n=colors();if(n<8)left.push(s+' has only '+n+' colors');log.push(s+' '+n);while(Scenes.stack.length>depth)Scenes.pop(null);}
    await nap(200);
    // a save code made here opens here
    const code=Save.code(0),back=Save.decode('Hi!\\n'+Save.letter(0));
    if(!code.startsWith('KOTB4.')||!back||back.name!=='MAX'||back.party.length!==G.party.length)left.push('the save code does not come back: '+code.slice(0,40));
    log.push('code '+code.length+' letters for '+Store.getItem('kotb3_slot_0').length);
    if(top()!=='world')left.push('at the end it is at '+top());if(Main.errs)left.push(Main.errs+' errors');
    return{left,log};
    """
}

import XCTest
import WebKit
@testable import KingOfTheBugs

/// Fishing in the phone's own engine, with the game's own clock: four casts in four kinds of water, from the splash to the card.
/// The hand here knows what everybody finds out after a few casts: it turns the reel, holds still while a big one is thinking it over, and presses when the ring is gold.
@MainActor final class FishingTests: XCTestCase {
    private var game: Game!
    override func setUp() async throws { continueAfterFailure = false }
    override func tearDown() async throws { game?.close(); game = nil }

    func testFourCasts() async throws {
        // As in StoryTests: when the Mac ends the process that draws, the app starts the game again, and this has to begin once more
        if try await play(last: false) == false { print("PROBE fishing once more"); _ = try await play(last: true) }
    }

    private func play(last: Bool) async throws -> Bool {
        game = Game()
        defer { game.close() }
        try await game.started()
        let drawer = game.drawer
        do {
            try await game.js(Self.hand)
            for (i, map) in ["murkypond", "lilyport", "mushicity", "high"].enumerated() {
                try await game.js("await __fish.go('\(map)')")
                try await game.until("two bugs on the string at \(map)", within: 60, js: "__fish.n>1||__fish.st==='card'")
                try await shot("fishing-\(i + 1)-\(map)")
                try await game.until("the card at \(map)", within: 90, js: "__fish.st==='card'&&__fish.free")
                if i == 0 { try await shot("fishing-card") }
                let r = try await game.js("return await __fish.home()") as? [String: Any] ?? [:]
                print("PROBE fishing at \(map): \(r["say"] ?? "")")
                XCTAssertGreaterThan(r["bugs"] as? Int ?? 0, 0, "nobody comes home empty")
                XCTAssertGreaterThan(r["colors"] as? Int ?? 0, 40, "there is a picture")
                XCTAssertEqual(r["top"] as? String, "world")
                XCTAssertEqual(r["once"] as? Bool, true, "one press on the card is enough")
            }
        } catch { if !last, game.drawer != drawer { return false } else { throw error } }
        let errors = try await game.js("return Main.errs") as? Int
        XCTAssertEqual(errors, 0)
        let bad = try await game.bad()
        XCTAssertEqual(bad, [])
        return true
    }

    private func shot(_ name: String) async throws {
        guard let to = ProcessInfo.processInfo.environment["SHOTS"] else { return }
        let s = try await game.screen.webView.takeSnapshot(configuration: nil)
        try? s.pngData()?.write(to: URL(fileURLWithPath: to).appendingPathComponent(name + ".png"))
    }

    static let hand = """
    const nap=n=>new Promise(r=>setTimeout(r,n)),press=async(b,ms=50)=>{Input.press(b,'touch');await nap(ms);Input.release(b);await nap(30);},top=()=>Scenes.top?Scenes.top.name:'nothing';
    const all=[],make=makeCanvas;makeCanvas=(w,h)=>{const c=make(w,h);all.push(new WeakRef(c));return c;};
    const kept=()=>{let n=0,b=0;for(const r of all){const c=r.deref();if(c){n++;b+=c.width*c.height*4;}}return n+' pictures, '+Math.round(b/1048576)+' MB';};
    const colors=()=>{const d=X.getImageData(0,0,SCREEN.width,SCREEN.height).data,s=new Set();for(let i=0;i<d.length;i+=1204)s.add(d[i]<<16|d[i+1]<<8|d[i+2]);return s.size;};
    G=freshState();G.name='MAX';G.flags={firstCatch:true,chapter:14,humTold:true,c2_done:1,c2_raced:1,gameDone:1};G.crests=['moss','ripple'];G.party.push(newBug('stag',30));addItem('crumbrod',1);
    const F=window.__fish={n:0,st:'',free:false,
      async go(map){Scenes.reset('world',{map});await nap(400);const m=World.map,P=World.player;let ok=false;
        for(let y=1;y<m.h-1&&!ok;y++)for(let x=1;x<m.w-1&&!ok;x++)if(World.free(x,y,P))for(const d of DIRN){P.x=x;P.y=y;P.px=x*16;P.py=y*16;P.dir=d;if(Fish.spot()){ok=true;break;}}
        if(!ok)throw new Error('no place to fish at '+map);World.snapCam();await nap(300);
        this.n=0;this.st='';this.free=false;this.c=0;this.t0=performance.now();this.dive=null;this.turn();await press('a');for(let i=0;i<80&&top()!=='dive';i++){await nap(100);if(top()!=='dive'&&i%12===11)await press('a');}if(top()!=='dive')throw new Error('no dive at '+map+' but '+top()+(Dialog.active?' and words':''));},
      turn(){const me=this.id={};let k=0,shy=0;(async()=>{while(this.id===me){await nap(40);const s=Scenes.top;if(top()!=='dive')continue;const d=this.dive=s.d;this.n=d.chain.length;this.st=d.st;this.free=s.free>=1;
        if(d.st==='yank'){if(d.ring.u-d.ring.at>=-4)await press('a',30);continue;}
        if(d.st!=='dive'||!d.plunged)continue;if(!this.c&&this.n)this.c=colors();
        const b=d.bugs.find(b=>b.shy&&b.mind>.06&&b.st==='live'&&Math.abs(b.y-d.y)<70);if(b&&shy<40||d.big&&d.big.st==='pull'){shy++;continue;}
        await press(['up','right','down','left'][k++%4],40);}})();},
      async home(){const d=this.dive,t=performance.now()-this.t0,bugs=d.chain.filter(c=>c.w.k==='bug').length;await press('a');await nap(120);const once=!!(Scenes.top.bye||Scenes.top.shut||top()!=='dive');for(let i=0;i<150&&(top()!=='world'||Fish.now||Script.running||Dialog.active);i++){if(i%12===11&&top()==='dive'&&!Scenes.top.bye&&!Scenes.top.shut)await press('a');await nap(100);if(Dialog.active||top()!=='world'&&top()!=='dive')await press('a');}this.id=null;
        return{bugs,once,colors:this.c,top:top(),say:bugs+' bugs in '+(t/1000).toFixed(1)+' s, '+d.t+' frames, '+this.c+' colors, '+kept()};}};
    """
}

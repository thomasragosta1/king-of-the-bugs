#if DEBUG
import UIKit
import WebKit

/// The game is one big picture, so a test that taps on it can't see what happened. This writes it into an invisible label, twice a second.
/// Only in the builds for the tests, and only when they start the app with --fresh.
final class Probe: UILabel {
    private weak var web: WKWebView?
    private var timer: Timer?
    private var looks = 0   // while the app is away the last words stay here: the number tells old ones from new ones

    init(_ web: WKWebView) {
        self.web = web
        super.init(frame: CGRect(x: 0, y: 0, width: 2, height: 2))
        isAccessibilityElement = true
        accessibilityIdentifier = "probe"
        textColor = .clear
        isUserInteractionEnabled = false
        timer = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak self] _ in self?.look() }
    }
    required init?(coder: NSCoder) { nil }

    private func look() {
        guard let web, let window = web.window else { return }
        looks += 1
        // has: the game's own buttons, name and middle. No comment on the last line of the script: WebKit puts its } right behind it.
        web.callAsyncJavaScript("""
        if(typeof Scenes==='undefined'||!Scenes.top)return null;
        const r=q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return[b.left,b.top,b.width,b.height]},p=World.player;
        return JSON.stringify({n,scene:Scenes.top.name,t:Scenes.top.t,busy:!!Dialog.active||Script.running>0,quest:G.quest||'',map:World.map?World.map.id:'',x:p?p.x:-1,y:p?p.y:-1,slot:Save.latest()===null?-1:Save.latest(),
          errors:Main.errs,picture:r('#c'),pad:r('#pad'),a:r('#ab .a'),b:r('#ab .b'),menu:r('#mid button'),box:r('#code textarea'),app:typeof App!=='undefined',focus:document.hasFocus(),scroll:[...scr],
          has:Object.fromEntries(UI.items.filter(i=>!i.dis).map(i=>[i.id,[i.x+i.w/2,i.y+i.h/2]]))});
        """, arguments: ["n": looks, "scr": [web.scrollView.contentOffset.x, web.scrollView.contentOffset.y, window.safeAreaInsets.top, window.safeAreaInsets.bottom]], in: nil, in: .page) { [weak self] r in
            if case .success(let v) = r, let t = v as? String { self?.accessibilityLabel = t }
        }
    }
}
#endif

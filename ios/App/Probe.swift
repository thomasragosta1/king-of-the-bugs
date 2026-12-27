#if DEBUG
import UIKit
import WebKit

/// The game is one big picture, so a test that taps on it can't see what happened. This writes it into an invisible label, twice a second.
/// Only in the builds for the tests, and only when they start the app with --fresh.
final class Probe: UILabel {
    private weak var web: WKWebView?
    private var timer: Timer?

    init(_ web: WKWebView) {
        self.web = web
        super.init(frame: CGRect(x: 0, y: 0, width: 2, height: 2))
        isAccessibilityElement = true
        accessibilityIdentifier = "probe"
        textColor = .clear
        isUserInteractionEnabled = false
        let a = ProcessInfo.processInfo.arguments
        if let i = a.firstIndex(of: "--try"), i + 1 < a.count { web.configuration.userContentController.addUserScript(WKUserScript(source: Self.leaving(a[i + 1]), injectionTime: .atDocumentStart, forMainFrameOnly: true)); web.load(URLRequest(url: GameFiles.start)) }
        timer = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak self] _ in self?.look() }
    }
    required init?(coder: NSCoder) { nil }

    /// Trying out what makes iOS forget that the game was playing sound, see testTheIsland
    static func leaving(_ how: String) -> String { """
    window.__ctx=[];const C=AudioContext;window.AudioContext=class extends C{constructor(...a){super(...a);__ctx.push(this);}};
    document.addEventListener('visibilitychange',()=>{const how='\(how)',s=navigator.audioSession,m=navigator.mediaSession;if(!document.hidden)return;
      if(how==='ambient')s.type='ambient';if(how==='auto')s.type='auto';if(how==='close')for(const c of __ctx)c.close();if(how==='none'){m.metadata=null;m.playbackState='none';}},true);
    if('\(how)'==='never')Object.defineProperty(AudioSession.prototype,'type',{get:()=>'ambient',set(){}});
    """ }

    private func look() {
        guard let web, let window = web.window else { return }
        web.callAsyncJavaScript("""
        if(typeof Scenes==='undefined'||!Scenes.top)return null;
        const r=q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return[b.left,b.top,b.width,b.height]},p=World.player;
        return JSON.stringify({scene:Scenes.top.name,busy:!!Dialog.active||Script.running>0,quest:G.quest||'',map:World.map?World.map.id:'',x:p?p.x:-1,y:p?p.y:-1,slot:Save.latest()===null?-1:Save.latest(),
          errors:Main.errs,picture:r('#c'),pad:r('#pad'),a:r('#ab .a'),b:r('#ab .b'),menu:r('#mid button'),box:r('#code textarea'),app:typeof App!=='undefined',focus:document.hasFocus(),scroll:[...scr]});
        """, arguments: ["scr": [web.scrollView.contentOffset.x, web.scrollView.contentOffset.y, window.safeAreaInsets.top, window.safeAreaInsets.bottom]], in: nil, in: .page) { [weak self] r in
            if case .success(let v) = r, let t = v as? String { self?.accessibilityLabel = t }
        }
    }
}
#endif

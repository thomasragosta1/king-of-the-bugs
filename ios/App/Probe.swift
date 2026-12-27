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

import AVFoundation
import os

/// For measuring only.
@MainActor enum Ears {
    static var how = "", label = UILabel(), timer: Timer?
    static let log = Logger(subsystem: "com.kingofthebugs.game", category: "ears")
    static func on(_ g: GameViewController, how: String) {
        self.how = how
        let script = """
        (()=>{const E=window.__ears={ctx:null,log:[]},AC=window.AudioContext,HOW='\(how)',t0=Date.now();
        const say=w=>{const c=E.ctx,d=new Date();let s='-';try{s=navigator.audioSession.type+'/'+navigator.audioSession.state;}catch(e){s='no session';}
          E.log.push(d.toISOString().slice(11,23)+' '+w+' '+(c?c.state+' '+c.currentTime.toFixed(2):'no ctx')+' '+s+' '+document.visibilityState);};
        window.AudioContext=class extends AC{constructor(...a){super(...a);E.ctx=this;say('NEW');this.addEventListener('statechange',()=>{say('STATE');if(HOW==='twice'&&this.state==='running')this.resume().then(()=>say('TWICE'));});}};
        const hidden=async()=>{if(HOW==='auto'||HOW==='close'){const c=E.ctx;try{await c.suspend();if(HOW==='close')await c.close();navigator.audioSession.type='auto';say('DONE '+HOW);}catch(e){say('OOPS '+e);}}};
        const shown=()=>{if(HOW==='auto'||HOW==='close')navigator.audioSession.type='playback';};
        document.addEventListener('visibilitychange',()=>{say('VISIBILITY');if(document.hidden)hidden();else shown();},true);
        for(const e of['pagehide','pageshow','blur','focus'])window.addEventListener(e,()=>say(e));
        try{navigator.audioSession.addEventListener('statechange',()=>say('SESSION'));}catch(e){}
        let had='';setInterval(()=>{const c=E.ctx,k=(c?c.state:'-')+document.visibilityState,now=Date.now();if(k!==had||now-E.at>2900||c&&c.state==='suspended'&&c.currentTime!==E.clock)say('tick');had=k;E.clock=c?c.currentTime:0;E.at=E.at&&now-E.at<2900?E.at:now;},500);
        if(HOW==='quiet'){const i=setInterval(()=>{if(typeof Opts!=='undefined'){Opts.onSilent=false;}},50);setTimeout(()=>clearInterval(i),15000);}
        })();
        """
        g.webView.configuration.userContentController.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        g.loadViewIfNeeded()
        label.frame = CGRect(x: 4, y: 0, width: 2, height: 2); label.isAccessibilityElement = true; label.accessibilityIdentifier = "ears"; label.textColor = .clear
        g.view.addSubview(label)
        for n in [AVAudioSession.interruptionNotification, AVAudioSession.routeChangeNotification, AVAudioSession.silenceSecondaryAudioHintNotification] {
            NotificationCenter.default.addObserver(forName: n, object: nil, queue: .main) { note in log.log("app hears \(n.rawValue, privacy: .public) \(String(describing: note.userInfo), privacy: .public)") }
        }
        timer = Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { [weak g] _ in
            let s = AVAudioSession.sharedInstance()
            log.log("app session: \(s.category.rawValue, privacy: .public) other plays \(s.isOtherAudioPlaying), silence \(s.secondaryAudioShouldBeSilencedHint), state \(UIApplication.shared.applicationState.rawValue)")
            g?.webView.callAsyncJavaScript("const E=window.__ears;return E?E.log.slice(-90).join('|'):''", arguments: [:], in: nil, in: .page) { r in if case .success(let v) = r, let t = v as? String { label.accessibilityLabel = t } }
        }
    }
    static func left() {
        guard how == "native" else { return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            do { try AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation); log.log("setActive(false) worked") } catch { log.log("setActive(false): \(error.localizedDescription, privacy: .public)") }
        }
    }
}
#endif

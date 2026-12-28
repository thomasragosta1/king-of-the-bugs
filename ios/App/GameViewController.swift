import UIKit
import WebKit
import AVFoundation
import GameController
import os

/// The whole app: one web view from edge to edge with the game in it, and a cover over it until the game has drawn its first picture.
final class GameViewController: UIViewController, BridgeHost {
    let webView: WKWebView
    let bridge: Bridge
    private let vault: Vault
    private let cloud: CloudStore?
    private let address: URL
    private let log = Logger(subsystem: Bundle.main.bundleIdentifier ?? "game", category: "app")

    /// How a start went, for the phone's log: ios/ci/launch.sh reads it
    private static let started = Logger(subsystem: Bundle.main.bundleIdentifier ?? "game", category: "start")
    private let cover = UIView()
    private var coverLimit: DispatchWorkItem?
    private(set) var isReady = false       // the page has drawn its first picture
    var isUncovered: Bool { isViewLoaded && cover.isHidden }
    private var cloudWaits: String?        // iCloud changed while the page was still loading
    private var loadLater = false          // the page died while we were in the background
    private var deaths: [Date] = []
    private var keyboardUp = false
    private var nap: UIBackgroundTaskIdentifier = .invalid
    private var pictureTimer: Timer?
    private var padTimer: Timer?, padLast: TimeInterval = 0, padQuiet = 0

    init(vault: Vault = Vault(), cloud: CloudStore? = ICloud.ifAllowed(), address: URL = GameFiles.start) {
        self.vault = vault
        self.cloud = cloud
        self.address = address
        bridge = Bridge(vault: vault, cloud: cloud)
        let c = WKWebViewConfiguration(), info = Bundle.main.infoDictionary ?? [:]
        c.websiteDataStore = .nonPersistent()   // nothing is kept in the web view: iOS may throw that away. The saves are files, see Vault
        c.setURLSchemeHandler(GameFiles {
            let t = Date(), store = vault.all(), files = Int(-t.timeIntervalSinceNow * 1000), all = cloud?.all(), both = Int(-t.timeIntervalSinceNow * 1000)
            Self.started.log("the page asks what is stored. Files: \(files) ms, iCloud: \(both - files) ms")
            return GameFiles.stateScript(store: store, cloud: all, version: info["CFBundleShortVersionString"] as? String ?? "", build: info["CFBundleVersion"] as? String ?? "")
        }, forURLScheme: GameFiles.scheme)
        c.userContentController.addScriptMessageHandler(bridge, contentWorld: .page, name: "app")
        c.mediaTypesRequiringUserActionForPlayback = []
        c.allowsInlineMediaPlayback = true
        c.allowsPictureInPictureMediaPlayback = false
        c.allowsAirPlayForMediaPlayback = false
        c.dataDetectorTypes = []
        c.defaultWebpagePreferences.preferredContentMode = .mobile
        c.preferences.javaScriptCanOpenWindowsAutomatically = false
        if #available(iOS 18.0, *) { c.writingToolsBehavior = .none }
        webView = WKWebView(frame: .zero, configuration: c)
        super.init(nibName: nil, bundle: nil)
        bridge.host = self
        cloud?.changed = { [weak self] why in self?.cloudChanged(why) }
    }
    required init?(coder: NSCoder) { fatalError("made in code only") }

    // MARK: the view

    override func viewDidLoad() {
        super.viewDidLoad()
        let dark = UIColor(named: "LaunchColor") ?? .black
        view.backgroundColor = dark
        webView.navigationDelegate = self
        webView.backgroundColor = dark
        webView.isOpaque = false   // or it is white for as long as the page hasn't painted anything, and a very slow iPhone gets to see that
        webView.underPageBackgroundColor = dark
        webView.allowsLinkPreview = false
        webView.allowsBackForwardNavigationGestures = false
        #if DEBUG
        webView.isInspectable = true
        #endif
        let s = webView.scrollView   // the game fills the screen and stays put
        s.delegate = self
        s.isScrollEnabled = false
        s.bounces = false
        s.alwaysBounceVertical = false
        s.alwaysBounceHorizontal = false
        s.showsVerticalScrollIndicator = false
        s.showsHorizontalScrollIndicator = false
        s.contentInsetAdjustmentBehavior = .never
        s.scrollsToTop = false
        fill(webView)

        cover.backgroundColor = dark
        cover.accessibilityIdentifier = "cover"
        let icon = UIImageView(image: UIImage(named: "Cover"))
        icon.layer.magnificationFilter = .nearest   // 64 big pixels: they stay sharp
        icon.layer.cornerRadius = 28
        icon.layer.cornerCurve = .continuous
        icon.clipsToBounds = true
        icon.translatesAutoresizingMaskIntoConstraints = false
        cover.addSubview(icon)
        NSLayoutConstraint.activate([icon.widthAnchor.constraint(equalToConstant: 128), icon.heightAnchor.constraint(equalToConstant: 128),
                                     icon.centerXAnchor.constraint(equalTo: cover.centerXAnchor), icon.centerYAnchor.constraint(equalTo: cover.centerYAnchor)])
        fill(cover)
        listen()
        load()
    }

    private func fill(_ v: UIView) {
        v.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(v)
        NSLayoutConstraint.activate([v.leadingAnchor.constraint(equalTo: view.leadingAnchor), v.trailingAnchor.constraint(equalTo: view.trailingAnchor),
                                     v.topAnchor.constraint(equalTo: view.topAnchor), v.bottomAnchor.constraint(equalTo: view.bottomAnchor)])
    }

    override var prefersStatusBarHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .allButUpsideDown }
    /// Thumbs live at the bottom, and held sideways at the sides too: there a swipe for the system needs two goes. This also dims the home bar.
    /// (Hiding the home bar would switch this off again.)
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { view.bounds.width > view.bounds.height ? [.bottom, .left, .right] : .bottom }
    override func viewWillTransition(to size: CGSize, with coordinator: any UIViewControllerTransitionCoordinator) {
        super.viewWillTransition(to: size, with: coordinator)
        coordinator.animate(alongsideTransition: nil) { [weak self] _ in self?.setNeedsUpdateOfScreenEdgesDeferringSystemGestures(); self?.settle() }
    }

    // MARK: loading, and the cover

    private func load() {
        isReady = false
        cover.layer.removeAllAnimations()
        cover.alpha = 1
        cover.isHidden = false
        coverLimit?.cancel()
        Self.started.log("asking for the page")
        giveUp(after: 3)
        webView.load(URLRequest(url: address, cachePolicy: .reloadIgnoringLocalCacheData))
    }

    /// Whatever is wrong, nobody looks at an icon forever: 8 seconds, or up to 24 while the page is still on its way.
    private func giveUp(after rounds: Int) {
        let limit = DispatchWorkItem { [weak self] in
            guard let self else { return }
            if rounds > 1, self.webView.isLoading { self.giveUp(after: rounds - 1); return }
            self.log.error("no 'ready' from the game")
            self.uncover()
        }
        coverLimit = limit
        DispatchQueue.main.asyncAfter(deadline: .now() + 8, execute: limit)
    }

    private func uncover() {
        coverLimit?.cancel()
        coverLimit = nil
        UIView.animate(withDuration: 0.25) { self.cover.alpha = 0 } completion: { _ in
            if self.coverLimit == nil { self.cover.isHidden = true }   // unless the page is loading again by now. A fade that was cut short counts too
        }
        takeKeys()
    }

    func ready() {
        isReady = true
        Self.started.log("the first picture is there")
        uncover()
        lookAtPictures()
        pictureTimer?.invalidate()
        pictureTimer = Timer.scheduledTimer(withTimeInterval: 10, repeats: true) { [weak self] _ in self?.lookAtPictures() }
        if let why = cloudWaits { cloudWaits = nil; cloudChanged(why) }
    }

    /// Keyboards and game controllers only reach the page while the web view is the first responder.
    private func takeKeys() {
        guard presentedViewController == nil, !webView.isFirstResponder, viewIfLoaded?.window != nil else { return }
        webView.becomeFirstResponder()
    }

    // MARK: are the pictures still there?
    // The game draws every picture once and keeps it. What it keeps is not in the page but in the process that draws for it, and iOS may end that one
    // when memory is short, mostly while another app is in front. The page itself runs on and nobody tells it: from then on its pictures are empty.
    // So we keep a small white picture of our own next to them. Has it gone? Then so have the others, and only starting again brings them back.

    private static let ours = WKContentWorld.world(name: "app")   // the same page, but the game can't see what we put there
    private func lookAtPictures() {
        guard isReady, UIApplication.shared.applicationState != .background else { return }
        webView.callAsyncJavaScript("""
        let m=window.mark;const first=!m;
        try{
          if(first){m=window.mark=document.createElement('canvas');m.width=m.height=64;const g=m.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);}
          const c=document.createElement('canvas');c.width=c.height=1;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(m,0,0,1,1);
          return first||g.getImageData(0,0,1,1).data[0]>200;
        }catch(e){return first;}
        """, arguments: [:], in: nil, in: Self.ours) { [weak self] r in
            guard let self, self.isReady, case .success(let v) = r, v as? Bool == false else { return }
            self.log.error("the pictures are gone")
            self.isReady = false   // once is enough
            self.tell("sleep") { [weak self] _ in self?.again() }   // the game saves first
        }
    }

    /// Start the game again after something died under it. If that happens again and again, take a breath in between.
    private func again() {
        deaths = deaths.filter { $0.timeIntervalSinceNow > -60 } + [Date()]
        if deaths.count < 3 { load() } else { DispatchQueue.main.asyncAfter(deadline: .now() + 2) { [weak self] in self?.load() } }
    }

    // MARK: talking to the page

    /// App.native(type, data). done(false): the page isn't there, or not yet.
    private func tell(_ type: String, _ data: Any = NSNull(), done: @escaping (Bool) -> Void = { _ in }) {
        webView.callAsyncJavaScript("if(typeof App==='undefined'||!App.native)return false;await App.native(type,data);return true;",
                                    arguments: ["type": type, "data": data], in: nil, in: .page) { r in
            if case .success(let v) = r { done(v as? Bool ?? false) } else { done(false) }
        }
    }

    private func cloudChanged(_ why: String) {
        guard let cloud else { return }
        guard isReady else { cloudWaits = why; return }
        tell("cloud", ["why": why, "all": cloud.all()])
    }

    func share(_ text: String, done: @escaping (String) -> Void) {
        guard presentedViewController == nil, viewIfLoaded?.window != nil else { return done("fail") }
        let sheet = UIActivityViewController(activityItems: [text], applicationActivities: nil)
        sheet.completionWithItemsHandler = { [weak self] _, ok, _, error in
            let how = error != nil ? "fail" : ok ? "done" : "cancel"
            self?.log.log("the share sheet closed: \(how, privacy: .public)")
            done(how)
            self?.takeKeys()
        }
        sheet.popoverPresentationController?.sourceView = view   // never used on an iPhone, but without it an iPad would crash
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        present(sheet, animated: true) { [weak self] in self?.log.log("the share sheet is open") }
    }

    // MARK: coming and going

    /// To the background: the game saves, and the phone stays awake until it has, or for five seconds.
    func sleep() {
        guard nap == .invalid else { return }
        let this = UIApplication.shared.beginBackgroundTask(withName: "save the game") { [weak self] in self?.endNap() }
        nap = this
        tell("sleep") { [weak self] _ in   // the page's writes arrive before this answer does
            self?.cloud?.sync()
            self?.endNap(this)
        }
        DispatchQueue.main.asyncAfter(deadline: .now() + 5) { [weak self] in self?.endNap(this) }
    }

    private func endNap(_ which: UIBackgroundTaskIdentifier? = nil) {
        guard nap != .invalid, which == nil || which == nap else { return }
        UIApplication.shared.endBackgroundTask(nap)
        nap = .invalid
    }

    func wake() {
        if loadLater { loadLater = false; load(); return }
        cloud?.sync()
        settle()
        takeKeys()
        tell("wake")
        lookAtPictures()
    }

    private func listen() {
        let on = { [weak self] (name: Notification.Name, then: @escaping (GameViewController, Notification) -> Void) in
            guard let self else { return }
            self.watches.append(NotificationCenter.default.addObserver(forName: name, object: nil, queue: .main) { [weak self] n in if let self { then(self, n) } })
        }
        // The web view looks after the sound itself. After a call or with other headphones it can be left asleep, so the game gives it a push.
        on(AVAudioSession.interruptionNotification) { me, n in
            if n.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt == AVAudioSession.InterruptionType.ended.rawValue { me.tell("sound") }
        }
        on(AVAudioSession.routeChangeNotification) { me, n in
            let why = (n.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt).flatMap(AVAudioSession.RouteChangeReason.init)
            if why == .newDeviceAvailable || why == .oldDeviceUnavailable { me.tell("sound") }
        }
        on(AVAudioSession.mediaServicesWereResetNotification) { me, _ in me.tell("sound") }
        on(UIResponder.keyboardWillShowNotification) { me, _ in me.keyboardUp = true }
        on(UIResponder.keyboardWillHideNotification) { me, _ in me.keyboardUp = false; me.settle() }
        on(UIResponder.keyboardDidHideNotification) { me, _ in me.keyboardUp = false; me.settle(); me.takeKeys() }
        on(.GCControllerDidConnect) { me, _ in me.padsChanged() }
        on(.GCControllerDidDisconnect) { me, _ in me.padsChanged() }
        padsChanged()
    }
    private var watches: [NSObjectProtocol] = []

    deinit {
        watches.forEach(NotificationCenter.default.removeObserver)
        padTimer?.invalidate()
        pictureTimer?.invalidate()
    }

    /// A keyboard pushes the page up and sometimes forgets to put it back.
    private func settle() {
        guard !keyboardUp, webView.scrollView.contentOffset != .zero else { return }
        webView.scrollView.setContentOffset(.zero, animated: false)
    }

    // MARK: game controllers
    // iOS doesn't count a controller as somebody touching the phone, and would dim the screen in the middle of a battle.
    // One that lies on the table doesn't keep the screen on: after three minutes without a button it may go dark.

    private func padsChanged() {
        if GCController.controllers().isEmpty {
            padTimer?.invalidate()
            padTimer = nil
            UIApplication.shared.isIdleTimerDisabled = false
        } else if padTimer == nil {
            padQuiet = 0
            UIApplication.shared.isIdleTimerDisabled = true
            padTimer = Timer.scheduledTimer(withTimeInterval: 20, repeats: true) { [weak self] _ in self?.padsCheck() }
        }
    }

    private func padsCheck() {
        let last = GCController.controllers().map { $0.physicalInputProfile.lastEventTimestamp }.max() ?? 0
        padQuiet = last == padLast ? padQuiet + 1 : 0
        padLast = last
        UIApplication.shared.isIdleTimerDisabled = padQuiet < 9
    }
}

// MARK: - what the web view may do

extension GameViewController: WKNavigationDelegate {
    /// The game's own page and nothing else: no links, no other pages, no frames.
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        let ok = action.targetFrame?.isMainFrame == true && action.request.url == address && !action.shouldPerformDownload
        if !ok { log.error("not going to \(action.request.url?.absoluteString ?? "nowhere", privacy: .public)") }
        decisionHandler(ok ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, decidePolicyFor response: WKNavigationResponse, decisionHandler: @escaping @MainActor @Sendable (WKNavigationResponsePolicy) -> Void) {
        // For a scheme of our own WebKit doesn't pass the 200 or 404 on to us here. But only the page itself is HTML: every "Not here" is plain text.
        let ok = response.response.mimeType == "text/html"
        if !ok { log.error("the answer is not a page") }
        decisionHandler(ok ? .allow : .cancel)
    }

    /// iOS took the page's memory, or it crashed. The save is on the disk, so start the game again.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        log.error("the web process is gone")
        isReady = false
        endNap()
        if UIApplication.shared.applicationState == .background { loadLater = true; return }
        again()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: any Error) {
        log.error("the page did not load: \(error.localizedDescription, privacy: .public)")
    }
}

extension GameViewController: UIScrollViewDelegate {
    func scrollViewDidScroll(_ scrollView: UIScrollView) { settle() }
    func scrollViewWillBeginZooming(_ scrollView: UIScrollView, with view: UIView?) { scrollView.pinchGestureRecognizer?.isEnabled = false }
}

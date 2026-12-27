import UIKit

@main
final class KingApp: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool { true }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var game: GameViewController?
    private var wasAway = false

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        let w = UIWindow(windowScene: scene)
        w.backgroundColor = UIColor(named: "LaunchColor")
        w.rootViewController = root()
        window = w
        w.makeKeyAndVisible()
    }

    private func root() -> UIViewController {
        #if DEBUG
        let p = ProcessInfo.processInfo
        if p.environment["XCTestConfigurationFilePath"] != nil { return UIViewController() }   // the tests bring their own game
        if p.arguments.contains("--fresh") {   // the taps in UITests start with an empty phone, and never touch a real save
            let folder = FileManager.default.temporaryDirectory.appendingPathComponent("fresh", isDirectory: true)
            if !p.arguments.contains("--again") { try? FileManager.default.removeItem(at: folder) }
            let g = GameViewController(vault: Vault(folder: folder), cloud: nil)
            if p.arguments.contains("--ears") { Ears.on(g, how: p.arguments.first { $0.hasPrefix("--how=") }.map { String($0.dropFirst(6)) } ?? "") }
            g.loadViewIfNeeded()
            g.view.addSubview(Probe(g.webView))
            game = g
            return g
        }
        #endif
        let g = GameViewController()
        game = g
        return g
    }

    func sceneWillResignActive(_ scene: UIScene) { wasAway = true }
    func sceneDidEnterBackground(_ scene: UIScene) {
        game?.sleep()
        #if DEBUG
        Ears.left()
        #endif
    }
    func sceneDidBecomeActive(_ scene: UIScene) {
        if wasAway { wasAway = false; game?.wake() }
    }
}

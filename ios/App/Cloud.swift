import Foundation
import os

/// The player's own iCloud, as a small box of texts. All the thinking about it is done in js/core/app.js.
protocol CloudStore: AnyObject {
    /// Somebody else changed it: "server", "first" (the first download on a new phone), "account" or "full"
    var changed: ((String) -> Void)? { get set }
    func all() -> [String: String]
    func set(_ text: String, for key: String) -> Bool
    func remove(_ key: String) -> Bool
    /// A good moment to send and fetch. iCloud decides by itself when it really does.
    func sync()
}

enum CloudLimits {
    static let one = 400 * 1024          // one value
    static let together = 1_000_000      // iCloud takes a megabyte in all, keys included, and silently drops what is over
    static func fits(_ text: String, for key: String, in all: [String: String]) -> Bool {
        guard Vault.good(key), text.utf8.count <= one else { return false }
        return all.reduce(key.utf8.count + text.utf8.count) { $0 + ($1.key == key ? 0 : $1.key.utf8.count + $1.value.utf8.count) } <= together
    }
}

final class ICloud: CloudStore {
    var changed: ((String) -> Void)?
    private let store = NSUbiquitousKeyValueStore.default
    private var watch: NSObjectProtocol?

    /// nil when this build was signed without iCloud
    static func ifAllowed(_ bundle: Bundle = .main) -> ICloud? {
        bundle.object(forInfoDictionaryKey: "KBCloudAvailable") as? Bool == true ? ICloud() : nil
    }

    init() {
        watch = NotificationCenter.default.addObserver(forName: NSUbiquitousKeyValueStore.didChangeExternallyNotification, object: store, queue: .main) { [weak self] note in
            self?.changed?(Self.why(note.userInfo?[NSUbiquitousKeyValueStoreChangeReasonKey] as? Int))
        }
        let t = Date()
        store.synchronize()
        Logger(subsystem: Bundle.main.bundleIdentifier ?? "game", category: "start").log("iCloud woke in \(Int(-t.timeIntervalSinceNow * 1000)) ms")
    }
    deinit { if let watch { NotificationCenter.default.removeObserver(watch) } }

    static func why(_ reason: Int?) -> String {
        switch reason {
        case NSUbiquitousKeyValueStoreInitialSyncChange: return "first"
        case NSUbiquitousKeyValueStoreAccountChange: return "account"
        case NSUbiquitousKeyValueStoreQuotaViolationChange: return "full"
        default: return "server"
        }
    }

    func all() -> [String: String] { store.dictionaryRepresentation.compactMapValues { $0 as? String } }
    func set(_ text: String, for key: String) -> Bool {
        guard CloudLimits.fits(text, for: key, in: all()) else { return false }
        store.set(text, forKey: key)
        return true
    }
    func remove(_ key: String) -> Bool {
        guard Vault.good(key) else { return false }
        store.removeObject(forKey: key)
        return true
    }
    func sync() { store.synchronize() }
}

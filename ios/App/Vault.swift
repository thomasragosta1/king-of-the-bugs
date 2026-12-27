import Foundation

/// The player's files: Application Support/Saves/<key>.json, and <key>.prev with what was in it before.
/// At every moment of a write there is at least one whole file on the disk, whatever happens to the phone in between.
final class Vault {
    static let most = 4 * 1024 * 1024
    let folder: URL
    private let files = FileManager.default

    init(folder: URL = URL.applicationSupportDirectory.appendingPathComponent("Saves", isDirectory: true)) {
        self.folder = folder
        try? files.createDirectory(at: folder, withIntermediateDirectories: true)
        for name in (try? files.contentsOfDirectory(atPath: folder.path)) ?? [] where name.hasSuffix(".new") || name.hasSuffix(".old") {
            try? files.removeItem(at: folder.appendingPathComponent(name))   // a write that never got to the end
        }
    }

    /// Letters, digits and _, 1 to 64 of them: a key can never be a path.
    static func good(_ key: String) -> Bool {
        (1...64).contains(key.utf8.count) && key.utf8.allSatisfy {
            (UInt8(ascii: "a")...UInt8(ascii: "z")).contains($0) || (UInt8(ascii: "A")...UInt8(ascii: "Z")).contains($0)
                || (UInt8(ascii: "0")...UInt8(ascii: "9")).contains($0) || $0 == UInt8(ascii: "_")
        }
    }

    /// Is it on the disk now? The old text moves to .prev only if it is in good order itself: a damaged file must not push out the last good one.
    func set(_ text: String, for key: String) -> Bool {
        guard Self.good(key), text.utf8.count <= Self.most else { return false }
        let now = place(key, "json"), new = place(key, "new"), old = place(key, "old"), prev = place(key, "prev")
        do {
            try files.createDirectory(at: folder, withIntermediateDirectories: true)
            try Data(text.utf8).write(to: new)
            let h = try FileHandle(forWritingTo: new); try h.synchronize(); try h.close()   // really on the disk before it gets its name
            if let was = read(now), was.worth >= (read(prev)?.worth ?? 0) {
                try? files.removeItem(at: old)
                try files.copyItem(at: now, to: old)
                try swap(old, prev)
            }
            try swap(new, now)
            return true
        } catch {
            try? files.removeItem(at: new); try? files.removeItem(at: old)
            return false
        }
    }

    func remove(_ key: String) -> Bool {
        guard Self.good(key) else { return false }
        for end in ["prev", "json"] {   // the copy first: if the phone dies in between, the file is simply still there
            let f = place(key, end)
            do { try files.removeItem(at: f) } catch { if files.fileExists(atPath: f.path) { return false } }
        }
        return true
    }

    func get(_ key: String) -> String? {
        guard Self.good(key) else { return nil }
        let now = read(place(key, "json")), prev = read(place(key, "prev"))
        guard let now else { return prev?.text }
        if let prev, prev.worth > now.worth { return prev.text }
        return now.text
    }

    /// Everything there is, for app-state.js
    func all() -> [String: String] {
        var out: [String: String] = [:]
        for name in (try? files.contentsOfDirectory(atPath: folder.path)) ?? [] {
            guard name.hasSuffix(".json") || name.hasSuffix(".prev") else { continue }
            let key = String(name.dropLast(5))
            if out[key] == nil, let text = get(key) { out[key] = text }
        }
        return out
    }

    private func place(_ key: String, _ end: String) -> URL { folder.appendingPathComponent(key + "." + end, isDirectory: false) }

    private func swap(_ from: URL, _ to: URL) throws {   // rename() puts the new file in place of the old one in a single step
        guard rename(from.path, to.path) == 0 else { throw POSIXError(POSIXErrorCode(rawValue: errno) ?? .EIO) }
    }

    /// What is in a file, and how sound it looks: 2 = whole JSON (all the game writes, but for the copies it keeps of broken saves), 1 = some other text.
    /// nil: gone, empty, or not text, which is what a file looks like that the phone lost.
    private func read(_ url: URL) -> (text: String, worth: Int)? {
        guard let data = try? Data(contentsOf: url), !data.isEmpty, !data.contains(0), let text = String(data: data, encoding: .utf8) else { return nil }
        return (text, (try? JSONSerialization.jsonObject(with: data, options: .fragmentsAllowed)) == nil ? 1 : 2)
    }
}

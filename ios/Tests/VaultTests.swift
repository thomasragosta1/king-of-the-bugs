import XCTest
@testable import KingOfTheBugs

final class VaultTests: XCTestCase {
    private var folder: URL!, vault: Vault!
    override func setUp() { folder = newFolder(); vault = Vault(folder: folder) }
    private func file(_ n: String) -> URL { folder.appendingPathComponent(n) }
    private func text(_ n: String) -> String? { try? String(contentsOf: file(n), encoding: .utf8) }
    private func put(_ n: String, _ d: Data) { try! d.write(to: file(n)) }
    private var names: [String] { try! FileManager.default.contentsOfDirectory(atPath: folder.path).sorted() }

    func testWriteReadAndTheOneBefore() {
        XCTAssertTrue(vault.set("{\"n\":1}", for: "kotb3_slot_0"))
        XCTAssertEqual(names, ["kotb3_slot_0.json"])
        XCTAssertEqual(text("kotb3_slot_0.json"), "{\"n\":1}")   // on the disk before the answer
        XCTAssertTrue(vault.set("{\"n\":2}", for: "kotb3_slot_0"))
        XCTAssertEqual(text("kotb3_slot_0.json"), "{\"n\":2}")
        XCTAssertEqual(text("kotb3_slot_0.prev"), "{\"n\":1}")
        XCTAssertEqual(names, ["kotb3_slot_0.json", "kotb3_slot_0.prev"])
        XCTAssertEqual(Vault(folder: folder).all(), ["kotb3_slot_0": "{\"n\":2}"])
    }

    func testADamagedFileFallsBack() {
        let good = "{\"name\":\"MAX é 🐞\"}"
        for (what, damage) in ["empty": Data(), "zeros": Data(count: 400), "cut off": Data("{\"name\":\"MA".utf8), "not text": Data([0xff, 0xfe, 0x7b, 0xc3])] {
            XCTAssertTrue(vault.set("{\"old\":1}", for: "a")); XCTAssertTrue(vault.set(good, for: "a")); XCTAssertTrue(vault.set("{\"new\":1}", for: "a"))
            put("a.json", damage)
            XCTAssertEqual(vault.get("a"), good, what)
            XCTAssertEqual(vault.all(), ["a": good], what)
            XCTAssertTrue(vault.set("{\"next\":1}", for: "a"))
            XCTAssertEqual(text("a.prev"), good, "\(what): the damaged file must not push out the good one")
            XCTAssertEqual(vault.get("a"), "{\"next\":1}")
            _ = vault.remove("a")
        }
    }

    func testAMissingFileFallsBack() throws {
        _ = vault.set("1", for: "a"); _ = vault.set("2", for: "a")
        try FileManager.default.removeItem(at: file("a.json"))
        XCTAssertEqual(vault.all(), ["a": "1"])
    }

    /// The game keeps a copy of a save it could not read. That is not JSON, and it has to come back exactly as it is.
    func testBrokenTextIsKeptAsItIs() {
        for s in ["{\"broken", "KOTB3.abc", " ", "\n", "null", "é"] { XCTAssertTrue(vault.set(s, for: "kotb3_bad_0")); XCTAssertEqual(vault.get("kotb3_bad_0"), s); _ = vault.remove("kotb3_bad_0") }
    }

    func testRemove() {
        _ = vault.set("1", for: "a"); _ = vault.set("2", for: "a"); _ = vault.set("3", for: "b")
        XCTAssertTrue(vault.remove("a"))
        XCTAssertNil(vault.get("a")); XCTAssertEqual(names, ["b.json"]); XCTAssertEqual(vault.all(), ["b": "3"])
        XCTAssertTrue(vault.remove("a"), "gone is gone")
    }

    func testBadKeys() {
        let long = String(repeating: "a", count: 65)
        for k in ["", "../a", "a/b", "a.b", ".", "..", "a b", "é", "a\u{0}", "a\n", "٣", "ａ", "a-b", long] {
            XCTAssertFalse(vault.set("1", for: k), k); XCTAssertNil(vault.get(k), k); XCTAssertFalse(vault.remove(k), k)
        }
        XCTAssertEqual(names, [])
        XCTAssertTrue(vault.set("1", for: String(long.dropLast())))
    }

    func testStrangersInTheFolderAreNotRead() {
        put("notes.txt", Data("x".utf8)); put("a b.json", Data("1".utf8)); put(".json", Data("1".utf8)); put("ok.json", Data("1".utf8))
        XCTAssertEqual(vault.all(), ["ok": "1"])
    }

    func testAWriteThatNeverEnded() {
        _ = vault.set("1", for: "a")
        put("a.new", Data("{\"half".utf8)); put("a.old", Data("{\"ha".utf8))
        let again = Vault(folder: folder)
        XCTAssertEqual(again.all(), ["a": "1"]); XCTAssertEqual(names, ["a.json"])
    }

    func testSize() {
        XCTAssertTrue(vault.set(String(repeating: "a", count: Vault.most), for: "big"))
        XCTAssertFalse(vault.set(String(repeating: "a", count: Vault.most + 1), for: "big"))
        XCTAssertFalse(vault.set(String(repeating: "é", count: Vault.most / 2 + 1), for: "big"), "counted in bytes")
        XCTAssertEqual(vault.get("big")?.count, Vault.most)
    }

    func testItSaysSoWhenTheDiskSaysNo() throws {
        _ = vault.set("1", for: "a")
        try FileManager.default.setAttributes([.posixPermissions: 0o500], ofItemAtPath: folder.path)
        XCTAssertFalse(vault.set("2", for: "a"))
        try FileManager.default.setAttributes([.posixPermissions: 0o700], ofItemAtPath: folder.path)
        XCTAssertEqual(vault.get("a"), "1"); XCTAssertEqual(names, ["a.json"])
        try FileManager.default.removeItem(at: folder)   // somebody took the whole folder away
        XCTAssertTrue(vault.set("3", for: "a")); XCTAssertEqual(vault.get("a"), "3")
    }

    func testHowLongASaveTakes() {
        let save = "{\"a\":\"" + String(repeating: "x", count: 200_000) + "\"}"
        _ = vault.set(save, for: "a")
        let t = Date()
        for _ in 0..<20 { XCTAssertTrue(vault.set(save, for: "a")) }
        print("PROBE one save of 200 KB: \(Int(Date().timeIntervalSince(t) / 20 * 1000)) ms")
    }
}

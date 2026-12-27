import XCTest

/// Taps the real app like a player would: a new game, a walk, the menu, the phone on its side, away and back again. A picture at every step.
@MainActor final class PlayTests: XCTestCase {
    private let app = XCUIApplication()
    private var shots = 0

    /// What App/Probe.swift says about the game
    struct Look: Decodable {
        var scene: String, busy: Bool, quest: String, map: String, x: Int, y: Int, slot: Int, errors: Int
        var picture: [Double], pad: [Double], a: [Double], b: [Double], menu: [Double], box: [Double]?, app: Bool, focus: Bool, scroll: [Double]
    }

    override func setUp() async throws {
        continueAfterFailure = false
        XCUIDevice.shared.orientation = .portrait
    }

    private func start(_ more: [String] = []) throws {
        app.launchArguments = ["--fresh"] + more
        app.launch()
        try until("the title screen", within: 60) { $0.scene == "title" }
    }

    private func look() -> Look? {
        let p = app.descendants(matching: .any)["probe"]
        guard p.exists else { return nil }
        return try? JSONDecoder().decode(Look.self, from: Data(p.label.utf8))
    }
    struct Failed: Error, CustomStringConvertible { let description: String }
    @discardableResult private func until(_ what: String, within seconds: Double = 15, _ ok: (Look) -> Bool) throws -> Look {
        let end = Date().addingTimeInterval(seconds)
        var last: Look?
        while Date() < end {
            if let l = look() { last = l; if ok(l) { return l } }
            Thread.sleep(forTimeInterval: 0.3)
        }
        shot("stuck")
        throw Failed(description: "waited \(Int(seconds)) s for \(what), but it is \(String(describing: last))")
    }

    private func point(_ x: Double, _ y: Double) -> XCUICoordinate { app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y)) }
    private func tap(_ r: [Double]) { point(r[0] + r[2] / 2, r[1] + r[3] / 2).tap() }
    /// x and y on the game's own picture, which is 480 by 432
    private func tapPicture(_ x: Double, _ y: Double) throws {
        let p = try until("a picture", { $0.picture.count == 4 }).picture
        point(p[0] + x * p[2] / 480, p[1] + y * p[3] / 432).tap()
    }

    private func shot(_ name: String) {
        shots += 1
        let s = XCUIScreen.main.screenshot(), file = String(format: "%02d-%@", shots, name)
        let a = XCTAttachment(screenshot: s); a.name = file; a.lifetime = .keepAlways; add(a)
        // Straight into a folder on the Mac as well: there the pipeline prints them into its log
        if let to = ProcessInfo.processInfo.environment["SHOTS"] { try? s.pngRepresentation.write(to: URL(fileURLWithPath: to).appendingPathComponent(file + ".png")) }
    }

    func testTheFirstMinutes() throws {
        try start()
        Thread.sleep(forTimeInterval: 9)   // the cover goes by itself, even if nobody says 'ready'
        shot("title")
        try tapPicture(240, 216)
        Thread.sleep(forTimeInterval: 1.5)
        shot("title-menu")
        try tapPicture(86, 258)
        try until("the question about the guide") { $0.scene == "guidance" }
        Thread.sleep(forTimeInterval: 0.6)
        shot("guide")
        try tapPicture(126, 200)
        try until("the name") { $0.scene == "naming" }
        Thread.sleep(forTimeInterval: 0.8)
        shot("name")
        try tapPicture(390, 353)
        try until("the story before the story") { $0.scene == "prologue" }
        Thread.sleep(forTimeInterval: 1.5)
        shot("prologue")
        for _ in 0..<6 where look()?.scene == "prologue" { try tapPicture(436, 412); Thread.sleep(forTimeInterval: 1.2) }
        try until("the hospital") { $0.scene == "world" }
        shot("first-words")
        var quiet = 0
        for _ in 0..<120 where quiet < 3 {   // the A button until everybody has finished talking
            guard let l = look() else { continue }
            if l.busy { quiet = 0; tap(l.a) } else { quiet += 1 }
            Thread.sleep(forTimeInterval: 0.35)
        }
        let here = try until("a quiet room") { $0.scene == "world" && !$0.busy && !$0.quest.isEmpty }
        shot("world")

        // a walk with the thumb on the pad: down, then right
        let middle = point(here.pad[0] + here.pad[2] / 2, here.pad[1] + here.pad[3] / 2), far = here.pad[2] * 0.36
        middle.press(forDuration: 0.1, thenDragTo: middle.withOffset(CGVector(dx: 0, dy: far)), withVelocity: .fast, thenHoldForDuration: 0.7)
        middle.press(forDuration: 0.1, thenDragTo: middle.withOffset(CGVector(dx: far, dy: 0)), withVelocity: .fast, thenHoldForDuration: 0.7)
        let there = try until("a few steps") { $0.x != here.x || $0.y != here.y }
        XCTAssertEqual(there.scroll[0], 0); XCTAssertEqual(there.scroll[1], 0)
        shot("walked")

        tap(there.menu)
        try until("the menu") { $0.scene == "menu" }
        Thread.sleep(forTimeInterval: 0.6)
        shot("menu")

        // on its side, both ways
        for (o, name) in [(UIDeviceOrientation.landscapeLeft, "menu-sideways"), (.landscapeRight, "world-sideways")] {
            XCUIDevice.shared.orientation = o
            let l = try until("the sideways look") { $0.picture[0] > 40 }
            XCTAssertEqual(l.scroll[0], 0); XCTAssertEqual(l.scroll[1], 0)
            Thread.sleep(forTimeInterval: 1)
            if name.hasPrefix("world") { tap(l.b); try until("the room again") { $0.scene == "world" }; Thread.sleep(forTimeInterval: 0.6) }
            shot(name)
        }

        // away and back
        XCUIDevice.shared.press(.home)
        Thread.sleep(forTimeInterval: 2)
        shot("home-screen")
        app.activate()
        XCUIDevice.shared.orientation = .portrait
        let back = try until("the same place as before") { $0.scene == "world" && $0.picture[0] < 40 && $0.map == there.map }
        XCTAssertEqual(back.errors, 0)
        XCTAssertTrue(back.focus, "without this a keyboard or a game controller does nothing")
        Thread.sleep(forTimeInterval: 1)
        shot("back-again")
        XCTAssertTrue(app.state == .runningForeground)

        // closed and opened again: what is stored is still there (needs js/core/app.js, which keeps the saves in files)
        guard back.app else { return }
        XCUIDevice.shared.press(.home)
        Thread.sleep(forTimeInterval: 3)
        app.terminate()
        try start(["--again"])
        let l = try until("the save after starting again") { $0.slot >= 0 }
        XCTAssertEqual(l.slot, 0)
        try tapPicture(240, 216)
        Thread.sleep(forTimeInterval: 1.5)
        shot("continue")
    }

    /// iOS shows whatever played sound last in the island and on the lock screen. A game has no business there.
    func testTheIsland() throws {
        guard UIScreen.main.bounds.height > 800 else { throw XCTSkip("no island on this phone") }
        let home = XCUIApplication(bundleIdentifier: "com.apple.springboard")
        for how in ["asitis", "ambient", "auto", "close", "none", "never"] {
            try start(["--try", how])
            Thread.sleep(forTimeInterval: 3)
            try tapPicture(240, 216)
            Thread.sleep(forTimeInterval: 4)
            XCUIDevice.shared.press(.home)
            Thread.sleep(forTimeInterval: 3)
            shot("island-" + how)
            let lines = home.debugDescription.components(separatedBy: "\n").filter { l in ["playing", "island", "media", "aperture", "king"].contains { l.lowercased().contains($0) } }
            print("PROBE island \(how): \(lines.map { $0.trimmingCharacters(in: .whitespaces).prefix(160) })")
            app.terminate()
            Thread.sleep(forTimeInterval: 2)
        }
    }

    /// The one real text box in the game brings up the keyboard. When it goes away, the picture has to be where it was.
    func testTheKeyboardLeavesNothingBehind() throws {
        try start()
        Thread.sleep(forTimeInterval: 9)
        let before = try until("a picture") { $0.picture.count == 4 }
        try tapPicture(240, 216)
        Thread.sleep(forTimeInterval: 1.5)
        try tapPicture(240, 258)   // Load
        try until("the saves") { $0.scene == "slots" }
        Thread.sleep(forTimeInterval: 0.5)
        try tapPicture(356, 372)   // Use a save code
        let l = try until("the text box") { $0.box != nil }
        tap(l.box!)
        XCTAssertTrue(app.keyboards.firstMatch.waitForExistence(timeout: 10), "a keyboard")
        Thread.sleep(forTimeInterval: 1)
        shot("keyboard")
        point(before.picture[0] + 10, before.picture[1] + 10).tap()   // next to the box
        if let l = look(), l.box != nil, app.keyboards.firstMatch.exists { try tapPicture(380, 385) }   // Back
        let gone = Date().addingTimeInterval(10)
        while app.keyboards.firstMatch.exists, Date() < gone { Thread.sleep(forTimeInterval: 0.3) }
        Thread.sleep(forTimeInterval: 1)
        shot("keyboard-gone")
        let after = try until("a picture") { $0.picture.count == 4 }
        XCTAssertEqual(after.picture, before.picture)
        XCTAssertEqual(after.scroll, before.scroll)
        XCTAssertEqual(after.errors, 0)
    }
}

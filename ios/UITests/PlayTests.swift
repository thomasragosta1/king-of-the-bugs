import XCTest

/// Taps the real app like a player would: a new game, a walk, the menu, the phone on its side, away and back again. A picture at every step.
@MainActor final class PlayTests: XCTestCase {
    private let app = XCUIApplication()
    private var shots = 0

    /// What App/Probe.swift says about the game
    struct Look: Decodable {
        var n: Int, scene: String, t: Int, busy: Bool, quest: String, map: String, x: Int, y: Int, slot: Int, errors: Int
        var picture: [Double], pad: [Double], a: [Double], b: [Double], menu: [Double], box: [Double]?, app: Bool, focus: Bool, scroll: [Double]
        var has: [String: [Double]]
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

    /// Back from another app. What the probe says at first can be from before, so this waits for two new looks. Then the game has to be there, with the keys.
    @discardableResult private func returned(_ what: String, _ ok: (Look) -> Bool) throws -> Look {
        let old = try until("the probe") { _ in true }.n
        try until("news from the probe") { $0.n >= old + 2 }
        let l = try until(what + ", and it hears the keys: without that a keyboard or a game controller does nothing", within: 5) { ok($0) && $0.focus }
        XCTAssertEqual(l.errors, 0)
        return l
    }

    private func point(_ x: Double, _ y: Double) -> XCUICoordinate { app.coordinate(withNormalizedOffset: .zero).withOffset(CGVector(dx: x, dy: y)) }
    private func tap(_ r: [Double]) { point(r[0] + r[2] / 2, r[1] + r[3] / 2).tap() }
    /// x and y on the game's own picture, which is 480 by 432
    private func tapPicture(_ x: Double, _ y: Double) throws {
        let p = try until("a picture", { $0.picture.count == 4 }).picture
        point(p[0] + x * p[2] / 480, p[1] + y * p[3] / 432).tap()
    }

    /// For the first third of a second some screens don't listen, so that a hasty tap doesn't skip them. t counts the pictures since a screen opened.
    private let listens = 25
    /// Taps a button of the game by its name. The game says where it is, twice in a row the same: buttons slide in, and on a busy Mac that takes a while.
    private func press(_ id: String) throws {
        var seen: [Double]?, n = -1
        let l = try until("a button called '\(id)'") { l in
            guard l.n != n, l.t > listens else { return false }
            defer { n = l.n; seen = l.has[id] }
            return l.has[id] != nil && l.has[id] == seen
        }
        let p = l.picture, b = l.has[id]!
        point(p[0] + b[0] * p[2] / 480, p[1] + b[1] * p[3] / 432).tap()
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
        Thread.sleep(forTimeInterval: 3)   // the cover needs a moment to fade
        shot("title")
        try tapPicture(240, 216)
        Thread.sleep(forTimeInterval: 1.5)
        shot("title-menu")
        try press("new")
        try until("the question about the guide") { $0.scene == "guidance" }
        Thread.sleep(forTimeInterval: 0.6)
        shot("guide")
        try press("on")
        try until("the name") { $0.scene == "naming" }
        Thread.sleep(forTimeInterval: 0.8)
        shot("name")
        try press("ok")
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
        let back = try returned("the same place as before") { $0.scene == "world" && $0.picture[0] < 40 && $0.map == there.map }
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
        try whatOnlyAPhoneHas()
    }

    /// The share sheet, the clipboard and the browser. Starts on the title screen with one save.
    private func whatOnlyAPhoneHas() throws {
        try press("load")
        try until("the saves") { $0.scene == "slots" }
        Thread.sleep(forTimeInterval: 0.5)
        try press("copy")
        try until("the code") { $0.scene == "savecode" && $0.t > listens }
        let send = app.buttons["Send to Notes"], sheet = app.otherElements["ActivityListView"]
        XCTAssertTrue(send.waitForExistence(timeout: 10), "the button for the notes")
        Thread.sleep(forTimeInterval: 1)
        shot("save-code")
        send.tap()
        let there = sheet.waitForExistence(timeout: 20)
        Thread.sleep(forTimeInterval: 1)
        shot("share-sheet")
        XCTAssertTrue(there, "the share sheet. What is there: \(app.debugDescription.prefix(6000))")
        let close = app.buttons["Close"].firstMatch
        if close.exists, close.isHittable { close.tap() } else { sheet.swipeDown(velocity: .fast) }
        let gone = Date().addingTimeInterval(10)
        while sheet.exists, Date() < gone { Thread.sleep(forTimeInterval: 0.3) }
        // It stayed 2 times out of 69, both times on a Mac that had far too much to do (see ci/calm.sh). If it does that again, this says what was on the screen,
        // and the app's own log says whether it heard of the swipe
        if sheet.exists { shot("sheet-stays"); XCTFail("the share sheet goes away. What is there: \(app.debugDescription.prefix(6000))") }
        try until("the game under it") { $0.scene == "savecode" && $0.errors == 0 }
        XCTAssertFalse(app.buttons["Sent!"].exists, "nothing was sent")

        // out through the clipboard, and in again as a second save
        app.buttons["Copy"].firstMatch.tap()
        XCTAssertTrue(app.buttons["Copied!"].waitForExistence(timeout: 5), "copied")
        app.buttons["Back"].firstMatch.tap()
        try until("the saves again") { $0.scene == "slots" }
        Thread.sleep(forTimeInterval: 0.6)
        try press("paste")
        try until("the empty box") { $0.scene == "savecode" && $0.t > listens }
        Thread.sleep(forTimeInterval: 0.8)
        app.buttons["Paste"].firstMatch.tap()
        let allow = XCUIApplication(bundleIdentifier: "com.apple.springboard").buttons["Allow Paste"]   // iOS asks when the text comes from another app
        if allow.waitForExistence(timeout: 2) { allow.tap() }
        try until("the question where to put it") { $0.scene == "slots" }
        Thread.sleep(forTimeInterval: 0.6)
        shot("put-it-where")
        try press("slot1")
        try until("a second save") { $0.slot == 1 && $0.errors == 0 }
        Thread.sleep(forTimeInterval: 0.6)
        shot("two-saves")

        // Options, the last line, Privacy: that opens the browser, and the game waits
        tap(try until("the buttons") { $0.b.count == 4 }.b)
        try until("the title") { $0.scene == "title" }
        Thread.sleep(forTimeInterval: 0.8)
        try press("options")
        let l = try until("the options") { $0.scene == "options" }
        Thread.sleep(forTimeInterval: 0.6)
        point(l.pad[0] + l.pad[2] / 2, l.pad[1] + l.pad[3] * 0.14).tap()   // up from the first line is the last one
        Thread.sleep(forTimeInterval: 0.6)
        shot("options")
        tap(l.a)
        try until("the page about the game") { $0.scene == "about" }
        Thread.sleep(forTimeInterval: 0.6)
        shot("about")
        try press("privacy")
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        XCTAssertTrue(safari.wait(for: .runningForeground, timeout: 40), "the privacy page opens in the browser")
        Thread.sleep(forTimeInterval: 5)
        shot("privacy-page")
        app.activate()
        try returned("the game again") { $0.scene == "about" }
    }

    func testLeaveManyTimes() throws {   // TEMPORARY
        try start()
        Thread.sleep(forTimeInterval: 3)
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        var gone = 0
        for n in 1...16 {
            if look()?.scene != "about" {
                try tapPicture(240, 216)
                Thread.sleep(forTimeInterval: 1.5)
                try press("options")
                let l = try until("the options", within: 60) { $0.scene == "options" && $0.t > listens }
                point(l.pad[0] + l.pad[2] / 2, l.pad[1] + l.pad[3] * 0.14).tap()
                Thread.sleep(forTimeInterval: 0.8)
                tap(l.a)
                try until("about", within: 30) { $0.scene == "about" }
                Thread.sleep(forTimeInterval: 0.6)
            }
            let old = look()?.n ?? 0, away = n % 4 == 0 ? 20.0 : 5.0
            if n % 2 == 0 { XCUIDevice.shared.press(.home) } else { try press("privacy"); _ = safari.wait(for: .runningForeground, timeout: 60) }
            Thread.sleep(forTimeInterval: away)
            app.activate()
            let t = Date(), l = try until("the game", within: 90) { $0.n != old && ($0.scene == "about" || $0.scene == "title") && $0.focus }
            if l.scene == "title" { gone += 1 }
            print("PROBE leave \(n) \(n % 2 == 0 ? "home" : "safari") for \(Int(away)) s: \(l.scene), slot \(l.slot), after \(String(format: "%.1f", Date().timeIntervalSince(t))) s")
            Thread.sleep(forTimeInterval: 1.5)
        }
        print("PROBE leave: the page was gone \(gone) of 16 times")
    }

    /// The one real text box in the game brings up the keyboard. When it goes away, the picture has to be where it was.
    func testTheKeyboardLeavesNothingBehind() throws {
        try start()
        Thread.sleep(forTimeInterval: 3)
        let before = try until("a picture") { $0.picture.count == 4 }
        try tapPicture(240, 216)
        Thread.sleep(forTimeInterval: 1.5)
        try press("load")
        try until("the saves") { $0.scene == "slots" }
        Thread.sleep(forTimeInterval: 0.5)
        try press("paste")
        let l = try until("the text box") { $0.box != nil && $0.t > listens }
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

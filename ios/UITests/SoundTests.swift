import XCTest
import AVFoundation

/// For measuring only.
@MainActor final class SoundTests: XCTestCase {
    private let app = XCUIApplication()
    private var player: AVAudioPlayer!, heard: [NSObjectProtocol] = []
    private let zero = Date()
    private func say(_ s: String) {
        let f = DateFormatter(); f.dateFormat = "HH:mm:ss.SSS"
        print("PROBE sound \(f.string(from: Date())) \(s)")
    }

    /// A quiet tone, as a file in memory
    private func tone() -> Data {
        let rate = 44100, n = rate * 10
        var d = Data("RIFF".utf8)
        func u32(_ v: Int) { withUnsafeBytes(of: UInt32(v).littleEndian) { d.append(contentsOf: $0) } }
        func u16(_ v: Int) { withUnsafeBytes(of: UInt16(v).littleEndian) { d.append(contentsOf: $0) } }
        u32(36 + n * 2); d.append(Data("WAVEfmt ".utf8)); u32(16); u16(1); u16(1); u32(rate); u32(rate * 2); u16(2); u16(16); d.append(Data("data".utf8)); u32(n * 2)
        for i in 0..<n { withUnsafeBytes(of: Int16(3000 * sin(Double(i) * 440 * 2 * .pi / Double(rate))).littleEndian) { d.append(contentsOf: $0) } }
        return d
    }

    private func now(_ what: String) {
        let s = AVAudioSession.sharedInstance()
        say("\(what): other app plays \(s.isOtherAudioPlaying), others should be silent \(s.secondaryAudioShouldBeSilencedHint), my music \(player.isPlaying) at \(String(format: "%.2f", player.currentTime))")
    }
    private func watch(_ what: String, _ seconds: Double, shots: [Double] = []) {
        let t = Date(); var left = shots
        while -t.timeIntervalSinceNow < seconds {
            now(String(format: "%@ +%.1f", what, -t.timeIntervalSinceNow))
            if let s = left.first, -t.timeIntervalSinceNow >= s { left.removeFirst(); shot("\(what)-\(Int(s))s") }
            Thread.sleep(forTimeInterval: 0.5)
        }
    }
    private var shots = 0
    private func shot(_ name: String) {
        shots += 1
        if let to = ProcessInfo.processInfo.environment["SHOTS"] { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: to).appendingPathComponent(String(format: "s%02d-%@.png", shots, name.replacingOccurrences(of: " ", with: "-")))) }
    }
    private func ears(_ what: String) {
        let p = app.descendants(matching: .any)["ears"]
        guard p.exists else { return say("no ears") }
        let t = p.label
        for part in t.split(separator: "|") { say("page \(what): \(part)") }
    }

    override func setUp() async throws {
        continueAfterFailure = true
        for n in [AVAudioSession.interruptionNotification, AVAudioSession.silenceSecondaryAudioHintNotification, AVAudioSession.routeChangeNotification, AVAudioSession.mediaServicesWereResetNotification] {
            heard.append(NotificationCenter.default.addObserver(forName: n, object: nil, queue: nil) { [weak self] note in
                let i = note.userInfo ?? [:]
                let type = i[AVAudioSessionInterruptionTypeKey] as? UInt, opt = i[AVAudioSessionInterruptionOptionKey] as? UInt, hint = i[AVAudioSessionSilenceSecondaryAudioHintTypeKey] as? UInt
                let f = DateFormatter(); f.dateFormat = "HH:mm:ss.SSS"
                print("PROBE sound \(f.string(from: Date())) NEWS for the other app: \(n.rawValue) type \(type.map(String.init) ?? "-") options \(opt.map(String.init) ?? "-") hint \(hint.map(String.init) ?? "-")")
                if n == AVAudioSession.interruptionNotification, type == 0 {
                    Task { @MainActor in
                        do { try AVAudioSession.sharedInstance().setActive(true); let ok = self?.player.play(); self?.say("the other app goes on: \(ok ?? false)") } catch { self?.say("the other app can't go on: \(error)") }
                    }
                }
            })
        }
    }

    private func round(_ how: String) throws {
        say("==== \(how)")
        let s = AVAudioSession.sharedInstance()
        do { try s.setCategory(.playback); try s.setActive(true) } catch { say("the other app's session: \(error)") }
        player = try AVAudioPlayer(data: tone()); player.numberOfLoops = -1
        say("the other app starts: \(player.play())")
        watch("before", 2)
        app.launchArguments = ["--fresh", "--ears", "--how=" + how]
        app.launch()
        watch("\(how) game", 9)
        ears("before")
        say("HOME"); XCUIDevice.shared.press(.home)
        watch("\(how) home", 24, shots: [1, 5, 12])
        say("BACK"); app.activate()
        watch("\(how) back", 5)
        ears("after home")
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        say("SAFARI"); safari.activate()
        watch("\(how) safari", 24, shots: [2, 5, 12])
        say("BACK"); app.activate()
        watch("\(how) back", 5)
        ears("after safari")
        app.terminate()
        Thread.sleep(forTimeInterval: 1)
        now("closed")
        player.stop()
        try? s.setActive(false, options: .notifyOthersOnDeactivation)
    }

    func testPlayback() throws { try round("plain") }
    func testTwice() throws { try round("twice") }
    func testQuiet() throws { try round("quiet") }
    func testAuto() throws { try round("auto") }
    func testClose() throws { try round("close") }
    func testNative() throws { try round("native") }
}

import UIKit

/// One tap of vibration. The game says how long it would last on an Android phone; here that picks one of four kinds.
final class Haptics {
    enum Kind { case selection, light, medium, heavy }

    static func kind(_ ms: Double) -> Kind { ms <= 8 ? .selection : ms <= 14 ? .light : ms <= 30 ? .medium : .heavy }

    private let selection = UISelectionFeedbackGenerator()
    private let light = UIImpactFeedbackGenerator(style: .light), medium = UIImpactFeedbackGenerator(style: .medium), heavy = UIImpactFeedbackGenerator(style: .heavy)

    /// Wakes the motor, so that the first tap comes in time
    func prepare() { selection.prepare(); light.prepare() }

    func buzz(_ ms: Double) {
        guard ms > 0 else { return }
        switch Self.kind(ms) {   // ready for the next one straight away: somebody walking presses a lot
        case .selection: selection.selectionChanged(); selection.prepare()
        case .light: light.impactOccurred(); light.prepare()
        case .medium: medium.impactOccurred(); medium.prepare()
        case .heavy: heavy.impactOccurred(); heavy.prepare()
        }
    }
}

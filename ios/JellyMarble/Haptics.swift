import CoreHaptics
import QuartzCore

/// What the hand feels. Every hit has its own weight and sharpness: glass on glass is a crisp tick, the back wall a dull knock,
/// falling back into the jelly a soft push that swells and dies. While you pull the marble, the jelly drags back.
final class Haptics {
    private var engine: CHHapticEngine?, drag: CHHapticAdvancedPatternPlayer?, dragging = false, lastSent = 0.0, lastLevel = Float(0)
    let works = CHHapticEngine.capabilitiesForHardware().supportsHaptics

    func start() {
        guard works else { return }
        if engine == nil {
            engine = try? CHHapticEngine(); engine?.playsHapticsOnly = true
            engine?.resetHandler = { [weak self] in DispatchQueue.main.async { self?.drag = nil; self?.dragging = false; try? self?.engine?.start() } }
            engine?.stoppedHandler = { [weak self] _ in DispatchQueue.main.async { self?.drag = nil; self?.dragging = false } }
        }
        try? engine?.start()
    }
    func stop() { drag = nil; dragging = false; engine?.stop() }

    private func event(_ type: CHHapticEvent.EventType, _ intensity: Double, _ sharpness: Double, at: Double = 0, length: Double = 0, attack: Double = 0, decay: Double = 0) -> CHHapticEvent {
        var p = [CHHapticEventParameter(parameterID: .hapticIntensity, value: Float(min(1, intensity))), CHHapticEventParameter(parameterID: .hapticSharpness, value: Float(min(1, sharpness)))]
        if type == .hapticContinuous { p += [CHHapticEventParameter(parameterID: .attackTime, value: Float(attack)), CHHapticEventParameter(parameterID: .decayTime, value: Float(decay)), CHHapticEventParameter(parameterID: .sustained, value: 0)] }
        return CHHapticEvent(eventType: type, parameters: p, relativeTime: at, duration: length)
    }

    func hit(_ kind: Hit, force f: Double) {
        guard works, let engine else { return }
        let i = 0.18 + 0.82 * pow(f, 0.8); var e: [CHHapticEvent] = []
        switch kind {
        case .stick: e = [event(.hapticTransient, i * 0.9, 0.85)]
        case .left, .right, .top, .bottom: // a tick of glass, then the wall gives
            e = [event(.hapticTransient, i, 0.45 + 0.35 * f)]; if f > 0.25 { e.append(event(.hapticContinuous, i * 0.55, 0.12, at: 0.012, length: 0.06 + 0.14 * f, decay: 0.05 + 0.12 * f)) }
        case .front: e = [event(.hapticTransient, i, 0.95)] // right under your finger
        case .back: e = [event(.hapticTransient, i * 0.7, 0.15)]
        case .leaves: e = [event(.hapticContinuous, 0.32, 0.1, length: 0.13, attack: 0.1, decay: 0.03), event(.hapticTransient, 0.5, 0.35, at: 0.13)]
        case .returns: e = [event(.hapticTransient, i * 0.8, 0.1), event(.hapticContinuous, i * 0.7, 0.05, at: 0.01, length: 0.12 + 0.2 * f, decay: 0.1 + 0.18 * f)]
        }
        guard let pattern = try? CHHapticPattern(events: e, parameters: []), let player = try? engine.makePlayer(with: pattern) else { return }
        try? player.start(atTime: CHHapticTimeImmediate)
    }

    /// level 0...1: how hard the marble is being pulled through the jelly
    func pull(_ level: Double, now: Double) {
        guard works, let engine else { return }; let x = Float(level < 0.04 ? 0 : min(0.45, 0.08 + level * 0.5))
        if x == 0 && !dragging { return }
        guard now - lastSent > 1.0 / 40, abs(x - lastLevel) > 0.015 || (x == 0 && lastLevel != 0) else { return }
        lastSent = now; lastLevel = x
        if drag == nil {
            let e = CHHapticEvent(eventType: .hapticContinuous, parameters: [CHHapticEventParameter(parameterID: .hapticIntensity, value: 1), CHHapticEventParameter(parameterID: .hapticSharpness, value: 0.08)], relativeTime: 0, duration: 20)
            if let p = try? CHHapticPattern(events: [e], parameters: []) { drag = try? engine.makeAdvancedPlayer(with: p); drag?.loopEnabled = true }
        }
        let c = CHHapticDynamicParameter(parameterID: .hapticIntensityControl, value: x, relativeTime: 0)
        if !dragging { dragging = true; try? drag?.sendParameters([c], atTime: CHHapticTimeImmediate); try? drag?.start(atTime: CHHapticTimeImmediate) }
        try? drag?.sendParameters([c], atTime: CHHapticTimeImmediate)
        if x == 0 { try? drag?.stop(atTime: CHHapticTimeImmediate); dragging = false; drag = nil }
    }
}

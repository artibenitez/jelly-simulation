import AVFoundation
import QuartzCore

/// Glass struck inside something thick. The same instrument as the web version, played finer: more partials that ring and
/// beat like real glass, a body under each wall hit, a small dark room around it, and only a few thousandths of a second between hit and sound.
final class Sound {
    private let engine = AVAudioEngine(), room = AVAudioUnitReverb(), limiter = AVAudioUnitEffect(audioComponentDescription: .init(componentType: kAudioUnitType_Effect, componentSubType: kAudioUnitSubType_PeakLimiter, componentManufacturer: kAudioUnitManufacturer_Apple, componentFlags: 0, componentFlagsMask: 0))
    private var players: [AVAudioPlayerNode] = [], next = 0
    private let format = AVAudioFormat(standardFormatWithSampleRate: 48000, channels: 2)!
    private let work = DispatchQueue(label: "sound", qos: .userInteractive)
    private(set) var struck = 0, loudest: Float = 0
    private var busy = 0.0, busyAt = 0.0, observers: [NSObjectProtocol] = [], wired = false

    init() {
        room.loadFactoryPreset(.smallRoom); room.wetDryMix = 9
        engine.attach(room); engine.attach(limiter)
        for _ in 0..<12 { let p = AVAudioPlayerNode(); engine.attach(p); engine.connect(p, to: engine.mainMixerNode, format: format); players.append(p) }
        // everything goes through one small room and a ceiling, so a crowd of hits cannot distort
        engine.disconnectNodeOutput(engine.mainMixerNode)
        engine.connect(engine.mainMixerNode, to: room, format: format); engine.connect(room, to: limiter, format: format)
        let n = NotificationCenter.default
        observers = [n.addObserver(forName: .AVAudioEngineConfigurationChange, object: engine, queue: .main) { [weak self] _ in self?.start() },
                     n.addObserver(forName: AVAudioSession.interruptionNotification, object: nil, queue: .main) { [weak self] m in
                         if (m.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt) == AVAudioSession.InterruptionType.ended.rawValue { self?.start() } }]
    }
    deinit { observers.forEach(NotificationCenter.default.removeObserver) }

    /// It is a toy: it mixes with your music, and stays quiet when the phone is set to silent
    func start() {
        work.async { [self] in
            let s = AVAudioSession.sharedInstance()
            try? s.setCategory(.ambient, options: .mixWithOthers); try? s.setPreferredSampleRate(48000); try? s.setPreferredIOBufferDuration(0.004); try? s.setActive(true)
            guard engine.outputNode.outputFormat(forBus: 0).sampleRate > 0 else { return } // nothing to play through yet; the next touch tries again
            if !wired { wired = true; engine.connect(limiter, to: engine.outputNode, format: format) }
            if !engine.isRunning { engine.prepare(); do { try engine.start() } catch { return } }
            for p in players where !p.isPlaying { p.play() }
        }
    }
    /// for the readout: is it running, at what rate, and what truly reached the way out
    var state: String {
        let r = engine.outputNode.outputFormat(forBus: 0), t = engine.outputNode.lastRenderTime?.sampleTime ?? -1
        return "sound \(engine.isRunning ? "on" : "off")  \(Int(r.sampleRate)) Hz x\(r.channelCount)  hits \(struck)  peak \(String(format: "%.2f", loudest))  clock \(t / 48000)"
    }
    func listen(_ on: Bool) {
        loudest = 0; engine.mainMixerNode.removeTap(onBus: 0); if !on { return }
        engine.mainMixerNode.installTap(onBus: 0, bufferSize: 1024, format: nil) { [weak self] b, _ in
            guard let c = b.floatChannelData else { return }; var m: Float = 0; for i in 0..<Int(b.frameLength) { m = max(m, abs(c[0][i])) }
            DispatchQueue.main.async { self?.loudest = max(self?.loudest ?? 0, m) }
        }
    }
    func stop() { work.async { [self] in engine.pause() } }

    func play(_ kind: Hit, force f: Double, pan: Double, deep: Double) {
        let now = CACurrentMediaTime()
        work.async { [self] in
            guard engine.isRunning else { return }
            // a hit close behind others steps back, so a marble caught between finger and wall does not rattle
            busy *= exp(-max(0, now - busyAt) / 0.06); busyAt = now; let level = f / (f + 0.6 * busy) * (1 - 0.2 * deep); busy += f
            guard let b = strike(kind, f, pan, deep, level) else { return }
            let p = players[next]; next = (next + 1) % players.count; struck += 1; p.scheduleBuffer(b, at: nil, options: .interrupts)
        }
    }

    private struct Tone { var f0, f1, length, volume: Double, at = 0.0, attack = 0.002, phase = Double.random(in: 0..<1) }
    private struct Air { var f0, f1, attack, length, volume: Double, q = 1.2 }

    private func strike(_ kind: Hit, _ f: Double, _ pan: Double, _ deep: Double, _ level: Double) -> AVAudioPCMBuffer? {
        var tones: [Tone] = [], air: [Air] = [], soft = 0.0
        switch kind {
        case .leaves: // the jelly pulls, stretches, lets go
            tones = [Tone(f0: 95, f1: 250, length: 0.26, volume: 0.13, attack: 0.11), Tone(f0: 520, f1: 310, length: 0.15, volume: 0.075, at: 0.13, attack: 0.006), Tone(f0: 760, f1: 420, length: 0.09, volume: 0.03, at: 0.135, attack: 0.004)]
            air = [Air(f0: 320, f1: 1100, attack: 0.12, length: 0.2, volume: 0.10)]
        case .returns: // the body goes in, then the hole closes behind it
            tones = [Tone(f0: 120 + f * 70, f1: 50, length: 0.16 + f * 0.30, volume: 0.05 + f * 0.46, attack: 0.005), Tone(f0: 290, f1: 520 - f * 110, length: 0.09 + f * 0.09, volume: 0.035 + f * 0.12, at: 0.035 + f * 0.03, attack: 0.012)]
            air = [Air(f0: 900, f1: 240, attack: 0.008, length: 0.07 + f * 0.09, volume: 0.02 + f * 0.09)]
        default:
            let wall = kind != .stick, back = kind == .back, v = (0.07 + f * 0.75) * (back ? 0.75 : 1), g = (wall ? 1050.0 : 1500.0) * Double.random(in: 0.992...1.008), s = back ? 1.2 : 1
            soft = back ? 0.8 : 0
            if wall { // the thud of the jelly behind the glass: a low tone and the octave that gives it a skin
                tones.append(Tone(f0: 140 + f * 150, f1: 56 + f * 22, length: (0.18 + f * 0.28) * s, volume: v)); tones.append(Tone(f0: 280 + f * 220, f1: 118 + f * 40, length: (0.07 + f * 0.09) * s, volume: v * 0.28))
            }
            // glass: partials that are not in tune with each other, each a close pair so that it shimmers, the high ones only when it is struck hard
            let partials: [(Double, Double, Double)] = [(1, 1, 0.26), (2.32, 0.6, 0.17), (4.25, 0.35, 0.10), (6.63, 0.2, 0.065), (9.38, 0.12, 0.045), (12.2, 0.07, 0.03)]
            for (i, (r, k, l)) in partials.enumerated() {
                let vol = v * k * (wall ? 0.2 : 0.34) * pow(f + 0.08, Double(i) * 0.55), len = l * (0.5 + f * 0.9)
                tones.append(Tone(f0: g * r, f1: g * r * 0.995, length: len, volume: vol * 0.62)); tones.append(Tone(f0: g * r * 1.0035, f1: g * r * 0.9985, length: len * 0.85, volume: vol * 0.42))
            }
            air = [Air(f0: 700 + f * 5200, f1: 500 + f * 2600, attack: 0.0004, length: 0.014 + f * 0.03, volume: (f * f * 0.6 + 0.008) * (back ? 0.4 : 1), q: 0.8)]
        }
        let rate = format.sampleRate, seconds = max(tones.map { $0.at + $0.length }.max() ?? 0, air.map(\.length).max() ?? 0) + 0.01, n = Int(seconds * rate)
        guard n > 0, let b = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(n)), let L = b.floatChannelData?[0], let R = b.floatChannelData?[1] else { return nil }
        b.frameLength = AVAudioFrameCount(n); var mono = [Float](repeating: 0, count: n)
        for t in tones {
            let a = Int(t.at * rate), m = min(n - a, Int(t.length * rate)); if m < 2 || t.volume < 0.0004 { continue }
            var phase = t.phase, freq = t.f0; let glide = pow(t.f1 / t.f0, 1 / (t.length * 0.6 * rate)), decay = pow(0.0001 / t.volume, 1 / (max(0.001, t.length - t.attack) * rate)), rise = max(1, Int(t.attack * rate)); var e = t.volume
            for i in 0..<m {
                var g = e; if i < rise { let x = Double(i) / Double(rise); g = t.volume * x * x * (3 - 2 * x) } else { e *= decay }
                mono[a + i] += Float(sin(phase * 2 * .pi) * g); phase += freq / rate; if phase > 1 { phase -= 1 }
                if t.f1 < t.f0 ? freq > t.f1 : freq < t.f1 { freq *= glide }
            }
        }
        for z in air { // noise through a band that slides
            var lo = 0.0, band = 0.0; let m = min(n, Int(z.length * rate)), rise = max(1, Int(z.attack * rate))
            for i in 0..<m {
                let x = Double(i) / Double(max(m, 1)), c = 2 * sin(.pi * min(z.f0 * pow(z.f1 / z.f0, x), 7500) / rate), hi = Double.random(in: -1...1) - lo - band / z.q
                band += c * hi; lo += c * band; var g = Double(i) / Double(rise); if i >= rise { let a = Double(rise) / Double(m); g = pow(0.002, (x - a) / max(0.001, 1 - a)) }
                mono[i] += Float(band / z.q * z.volume * g)
            }
        }
        // far away it is duller; the back wall is duller still
        let dull = min(0.92, soft * 0.8 + deep * 0.45), k = Float(1 - dull); var y: Float = 0; let l = Float(level * 0.85 * cos((pan + 1) * .pi / 4)), r = Float(level * 0.85 * sin((pan + 1) * .pi / 4))
        for i in 0..<n { y += k * (mono[i] - y); let tail = Float(min(1, Double(n - i) / 96)); L[i] = y * l * tail * 1.3; R[i] = y * r * tail * 1.3 }
        return b
    }
}

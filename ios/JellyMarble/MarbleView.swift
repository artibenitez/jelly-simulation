import SwiftUI
import UIKit

/// The glass: takes touches, keeps the clock of the screen (up to 120 pictures a second) and hands each picture to the renderer
struct MarbleView: UIViewRepresentable {
    var hue: Double
    @Environment(\.accessibilityReduceMotion) private var calm
    @Environment(\.scenePhase) private var phase
    func makeUIView(context: Context) -> TankView { TankView() }
    func updateUIView(_ v: TankView, context: Context) { v.hue = hue; v.world.calm = calm; v.awake = phase == .active }
}

final class TankView: UIView {
    override class var layerClass: AnyClass { CAMetalLayer.self }
    private var metal: CAMetalLayer { layer as! CAMetalLayer }
    let world = World(), sound = Sound(), haptics = Haptics()
    var hue = Tint.blue
    private var renderer: Renderer?, link: CADisplayLink?, last = 0.0, owed = 0.0, light: SIMD3<Float>, dark: SIMD3<Float>, ids: [ObjectIdentifier: Int] = [:], nextID = 1

    override init(frame: CGRect) {
        (light, dark) = Tint.shades(Tint.blue)
        super.init(frame: frame)
        backgroundColor = .black; isOpaque = true; isMultipleTouchEnabled = true; isExclusiveTouch = false
        metal.pixelFormat = .bgra8Unorm; metal.framebufferOnly = true; metal.maximumDrawableCount = 3; metal.isOpaque = true; metal.allowsNextDrawableTimeout = true
        do { let r = try Renderer(pixelFormat: .bgra8Unorm); renderer = r; metal.device = r.device } catch { showTrouble(error) }
        world.onHit = { [sound, haptics] kind, force, pan, deep in sound.play(kind, force: force, pan: pan, deep: deep); haptics.hit(kind, force: force) }
        isAccessibilityElement = true; accessibilityLabel = String(localized: "A glass marble floating in a box of jelly"); accessibilityTraits = .allowsDirectInteraction
        func action(_ n: String, _ f: @escaping (World) -> Void) -> UIAccessibilityCustomAction { UIAccessibilityCustomAction(name: n) { [weak self] _ in if let w = self?.world { f(w) }; return true } }
        accessibilityCustomActions = [action(String(localized: "Toss the marble")) { $0.nudgeMarble(Bool.random() ? 1.2 : -1.2, -2.2) }, action(String(localized: "Turn the box left")) { $0.nudgeBox(-2, 0) },
                                      action(String(localized: "Turn the box right")) { $0.nudgeBox(2, 0) }, action(String(localized: "Face the front")) { $0.home() }]
    }
    required init?(coder: NSCoder) { fatalError("made in code") }

    private func showTrouble(_ e: Error) {
        let l = UILabel(frame: bounds); l.autoresizingMask = [.flexibleWidth, .flexibleHeight]; l.numberOfLines = 0; l.textAlignment = .center; l.textColor = .white
        l.text = String(localized: "This device can’t draw the marble.") + "\n\(e)"; l.font = .preferredFont(forTextStyle: .body); addSubview(l)
    }

    var awake = false { didSet { if awake != oldValue { run() } } }
    override func didMoveToWindow() { super.didMoveToWindow(); run(); if window != nil { becomeFirstResponder() } }
    private func run() {
        link?.invalidate(); link = nil; world.letAllGo(); ids = [:]
        guard awake, let screen = window?.screen, renderer != nil else { haptics.stop(); sound.stop(); return }
        sound.start(); haptics.start(); last = 0
        let l = CADisplayLink(target: self, selector: #selector(tick(_:))), top = Float(screen.maximumFramesPerSecond)
        l.preferredFrameRateRange = CAFrameRateRange(minimum: min(60, top), maximum: top, preferred: top); l.add(to: .main, forMode: .common); link = l
    }
    override func layoutSubviews() { super.layoutSubviews(); world.resize(bounds.width, bounds.height) }

    @objc private func tick(_ l: CADisplayLink) {
        // the time this picture will be seen, so motion is even also when the screen changes its pace
        let now = l.targetTimestamp, dt = last == 0 ? 1.0 / 60 : min(0.034, max(0.001, now - last)); last = now
        world.advance(dt); haptics.pull(world.drag, now: now)
        let (a, b) = Tint.shades(hue), k = Float(1 - exp(-dt * 12)); light += (a - light) * k; dark += (b - dark) * k
        owed = min(1, owed + dt); let scale = window?.screen.nativeScale ?? 2
        let drew = renderer?.draw(world, to: metal, dt: owed, dpr: min(3, scale), frame: max(l.targetTimestamp - l.timestamp, 1.0 / 120), light: light, dark: dark) == true
        if drew { owed = 0 }; report(drew)
    }

    // MARK: the readout, for us only: F on a keyboard, or four fingers at once
    private var readout: UILabel?, since = 0.0, before = 0, longest = 0.0, shown = 0.0
    override var canBecomeFirstResponder: Bool { true }
    override var keyCommands: [UIKeyCommand]? { let k = UIKeyCommand(input: "f", modifierFlags: [], action: #selector(toggleReadout)); k.wantsPriorityOverSystemBehavior = true; return [k] }
    @objc private func toggleReadout() {
        if let r = readout { r.removeFromSuperview(); readout = nil; sound.listen(false); return }
        let l = UILabel(frame: CGRect(x: 40, y: 56, width: bounds.width - 80, height: 96)); l.numberOfLines = 0; l.font = .monospacedSystemFont(ofSize: 12, weight: .regular)
        l.textColor = UIColor(red: 0.62, green: 0.69, blue: 1, alpha: 1); addSubview(l); readout = l; since = CACurrentMediaTime(); before = renderer?.drawn ?? 0; longest = 0; sound.listen(true)
    }
    private func report(_ drew: Bool) {
        guard let l = readout, let r = renderer else { return }; let now = CACurrentMediaTime()
        if drew { if shown > 0 { longest = max(longest, now - shown) }; shown = now }
        guard now - since >= 1 else { return }
        let fps = Double(r.drawn - before) / (now - since), top = window?.screen.maximumFramesPerSecond ?? 0
        l.text = String(format: "%.0f frames/s of %d   longest gap %.1f ms\nchip %.1f ms   sharpness %.0f%%\nhaptics %@\n", fps, top, longest * 1000, r.chipMs, r.scale * 100, haptics.works ? "yes" : "none on this device") + sound.state
        since = now; before = r.drawn; longest = 0
    }

    // MARK: touches
    private func at(_ t: UITouch, _ precise: Bool = true) -> SIMD2<Double> { let q = precise ? t.preciseLocation(in: self) : t.location(in: self); return SIMD2(q.x, q.y) }
    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        sound.start(); haptics.start()
        for t in touches.sorted(by: { $0.timestamp < $1.timestamp }) {
            let id = nextID; nextID += 1; ids[ObjectIdentifier(t)] = id
            world.began(id, at(t), time: t.timestamp, pointer: t.type == .indirectPointer, turns: event?.buttonMask.contains(.secondary) ?? false)
        }
        if ids.count == 4 { toggleReadout() }
    }
    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        for t in touches { guard let id = ids[ObjectIdentifier(t)] else { continue }; for c in event?.coalescedTouches(for: t) ?? [t] { world.moved(id, at(c), time: c.timestamp) } }
    }
    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) { for t in touches { if let id = ids.removeValue(forKey: ObjectIdentifier(t)) { world.ended(id, at(t), time: t.timestamp) } } }
    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) { for t in touches { if let id = ids.removeValue(forKey: ObjectIdentifier(t)) { world.cancelled(id) } } }
}

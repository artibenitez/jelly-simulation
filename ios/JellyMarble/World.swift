import Foundation
import simd

/// Everything that moves: the marble, the hands on it, the four springy walls and the camera.
/// Carried over from the web version (src/20, 35, 40, 80, 90), with the same numbers, so both feel alike.
typealias V3 = SIMD3<Double>

/// What the marble struck. Walls: left, right, top, bottom, front glass, back.
enum Hit: Int { case left, right, top, bottom, front, back, stick, leaves, returns
    var isWall: Bool { rawValue < 4 }
    var isRoom: Bool { self != .stick }
}

struct HitInRoom { var at = V3(), n = V3(), f = 0.0, field = SIMD2<Double>(), fieldN = SIMD2<Double>(), count = 0.0, wall = false }
struct Ripple { var field = SIMD2<Double>(), at = V3(), age = 9.0, f = 0.0 }
struct Sight { var eye = V3(), right = V3(1, 0, 0), up = V3(0, 1, 0), fwd = V3(0, 0, 1), focal = 430.0, w = 0.0, h = 0.0 }

final class Finger {
    var p = SIMD2<Double>(), target = SIMD2<Double>(), seen: SIMD2<Double>?
    var uv = SIMD2<Double>(), velocity = SIMD2<Double>(), offset = SIMD2<Double>()
    var up = false, fresh = false, touching = false, born = 0.0
    var throwAt = SIMD2<Double>(), was = V3()
    var log: [(t: Double, p: SIMD2<Double>)] = []
    var past: [(dt: Double, d: SIMD2<Double>)] = []
}

private func clamp(_ x: Double, _ a: Double, _ b: Double) -> Double { min(b, max(a, x)) }
private func length2(_ a: SIMD2<Double>) -> Double { (a.x * a.x + a.y * a.y).squareRoot() }

final class World {
    static let margin = 20.0, back = 250.0, eye = 430.0, rest = 105.0, out = -135.0, fingerR = 24.0, samples = 64
    private let M = World.margin, BACK = World.back, REST = World.rest, OUT = World.out, F = World.fingerR, CZ = World.back / 2

    var W = 0.0, H = 0.0, R = 50.0, t = 0.0, calm = false
    // the marble
    var p = V3(0, 0, World.rest), v = V3(), squash = 0.0, squashV = 0.0, hitAngle = 0.0
    var spin = simd_quatd(ix: 0, iy: 0, iz: 0, r: 1)
    private var lift = 0.0, fz = 0.0, isIn = true, isOut = false, from = World.rest
    // walls, as 64 samples each: left, right, top, bottom
    var bulge = [[Double]](repeating: [Double](repeating: 0, count: World.samples), count: 4)
    private var bulgeV = [[Double]](repeating: [Double](repeating: 0, count: World.samples), count: 4)
    var ripples = [Ripple](repeating: Ripple(), count: 4)
    private var nextRipple = 0
    var hits: [HitInRoom] = []
    var fingers: [Int: Finger] = [:]
    private(set) var holder: Int?
    /// kind, force 0...1, left-right -1...1, depth 0...1
    var onHit: (Hit, Double, Double, Double) -> Void = { _, _, _, _ in }
    private var lastHit: [Hit: Double] = [:]
    var hint = 1.0, touched = false

    // MARK: size
    func resize(_ w: Double, _ h: Double) {
        guard w > 0, h > 0, w != W || h != H else { return }
        let ow = W, oh = H; W = w; H = h; R = clamp(min(w, h) * 0.118, 34, 68)
        if ow == 0 { p = V3(w / 2, h - M - R, REST) } else { p.x *= w / ow; p.y *= h / oh }
        cached = nil
    }

    // MARK: camera
    var yaw = 0.0, pitch = 0.0, yawV = 0.0, pitchV = 0.0
    private var goal: SIMD2<Double>?, mirror = 1.0
    private var cached: (Double, Double, Sight)?
    var view: Sight {
        if let c = cached, c.0 == yaw, c.1 == pitch { return c.2 }
        let a = cos(yaw), s = sin(yaw), e = cos(pitch), q0 = sin(pitch)
        let fwd = V3(s * e, q0, a * e), right = V3(a, 0, -s), up = V3(-q0 * s, e, -q0 * a)
        // turning, the eye steps back while the lens zooms in, so the view flattens instead of leering
        let hx = W / 2 - M, hy = H / 2 - M, X = min(W / 2 - 2, hx * 1.05), Y = min(H / 2 - 2, hy * 1.05)
        let k = s * s + q0 * q0, q = k / (k + 0.1), back = 5 * max(1, hx / 360, hy / 360)
        let D = (World.eye + CZ) * (1 + back * q), want = World.eye * (1 + back * q) * (1 + 0.65 * q)
        // the zoom stops where a corner would leave the screen, and eases into that
        var need: [Double] = []; need.reserveCapacity(16)
        for i in [-hx, hx] { for j in [-hy, hy] { for l in [-CZ, CZ] {
            let c = V3(i, j, l), z = D + simd_dot(c, fwd)
            need.append(log(want * abs(simd_dot(c, right)) / z / X + 1e-9)); need.append(log(want * abs(simd_dot(c, up)) / z / Y + 1e-9))
        } } }
        let slack = -log(max(hx / X, hy / Y)), T = slack / 5, E = slack * 0.4, top = need.max() ?? 0
        let n = top + T * log(need.reduce(0) { $0 + exp(($1 - top) / T) })
        var ease = 0.0; if n >= E { ease = -n } else if n > -E { let c = n + E; ease = -(c * c) / (4 * E) }
        let focal = want * exp(ease)
        let r = Sight(eye: V3(W / 2, H / 2, CZ) - fwd * D, right: right, up: up, fwd: fwd, focal: focal, w: W, h: H)
        cached = (yaw, pitch, r); return r
    }
    func project(_ x: V3) -> (p: SIMD2<Double>, s: Double) {
        let V = view, d = x - V.eye, s = V.focal / max(1, simd_dot(d, V.fwd))
        return (SIMD2(W / 2 + simd_dot(d, V.right) * s, H / 2 + simd_dot(d, V.up) * s), s)
    }
    /// the marble on the screen
    var seen: (p: SIMD2<Double>, r: Double) { let q = project(p); return (q.p, R * q.s) }
    /// where the marble lies in the unturned picture of the jelly
    var lie: (p: SIMD2<Double>, r: Double) { let s = World.eye / (World.eye + p.z); return (SIMD2(W / 2 + (p.x - W / 2) * s, H / 2 + (p.y - H / 2) * s), R * s) }

    private func onBox(_ q: SIMD2<Double>) -> Bool {
        let V = view, o = V.eye; var d = V.fwd * V.focal + V.right * (q.x - W / 2) + V.up * (q.y - H / 2)
        if d.z == 0 { d.z = 1e-9 }
        var a = -o.z / d.z, c = (BACK - o.z) / d.z; if a > c { swap(&a, &c) }; a = max(a, 0); if c < a { return false }
        let rim = min(R * 0.76, 60)
        func far(_ t: Double) -> Double {
            let x = abs(o.x + d.x * t - W / 2) - (W / 2 - M - rim), y = abs(o.y + d.y * t - H / 2) - (H / 2 - M - rim)
            return length2(SIMD2(max(x, 0), max(y, 0))) + min(max(x, y), 0) - rim
        }
        for _ in 0..<40 { let l = a + (c - a) / 3, r = c - (c - a) / 3; if far(l) < far(r) { c = r } else { a = l } }
        return far((a + c) / 2) <= 0
    }
    private func turn(_ d: SIMD2<Double>) { goal = nil; yaw += d.x; pitch += d.y }
    /// back to the front, the short way round
    func home() {
        func near(_ a: Double) -> Double { a - (a / (2 * .pi)).rounded() * 2 * .pi }
        yaw = near(yaw); pitch = near(pitch); yawV = 0; pitchV = 0; goal = SIMD2(0, 0)
    }
    /// a push to the box, for VoiceOver and the keyboard
    func nudgeBox(_ x: Double, _ y: Double) { goal = nil; yawV = clamp(yawV + x * 0.58 * (cos(pitch) < 0 ? -1 : 1), -3, 3); pitchV = clamp(pitchV + y * 0.58, -3, 3) }
    func nudgeMarble(_ x: Double, _ y: Double) { fz += push(x * 620, y * 620) }

    private func coast(_ h: Double) {
        if !turning.isEmpty { return }
        if let g = goal {
            let n = Int((h * 480).rounded(.up)), z = h / Double(max(n, 1))
            for _ in 0..<n { yawV += ((g.x - yaw) * 64 - yawV * 16) * z; pitchV += ((g.y - pitch) * 64 - pitchV * 16) * z; yaw += yawV * z; pitch += pitchV * z }
            if abs(yawV) + abs(pitchV) + abs(g.x - yaw) + abs(g.y - pitch) < 0.002 { yaw = g.x; pitch = g.y; goal = nil; yawV = 0; pitchV = 0 }
            return
        }
        if yawV == 0 && pitchV == 0 { return }
        let k = calm ? 14.0 : 3.4, q = exp(-k * h), g = (1 - q) / k
        turn(SIMD2(yawV * g, pitchV * g)); yawV *= q; pitchV *= q
        if abs(yawV) < 0.004 { yawV = 0 }; if abs(pitchV) < 0.004 { pitchV = 0 }
    }

    // MARK: hands
    private var turning: [Int: SIMD2<Double>] = [:]
    private var sweep: [(t: Double, d: SIMD2<Double>)] = []
    private var solo = false
    private static let grace = 0.045, moved = 12.0, young = 0.160

    private func onMarble(_ q: SIMD2<Double>) -> Bool { let m = seen; return length2(m.p - q) < max(30, m.r * 1.2) }
    private var free: [Int] { fingers.filter { $0.key != holder && !$0.value.up }.map(\.key) }

    private func hand(_ id: Int, born: Double, touch: Bool, near: Bool, log L: [(t: Double, p: SIMD2<Double>)]) {
        guard let z = L.last, let first = L.first else { return }
        let a = L.last { z.t - $0.t >= 0.016 } ?? z, V = view, d = p - V.eye, un = simd_dot(d, V.fwd) / V.focal
        let f = Finger(); f.p = a.p; f.target = z.p; f.born = born; f.fresh = touch; f.was = v; f.log = L
        f.offset = SIMD2(simd_dot(d, V.right) - (first.p.x - W / 2) * un, simd_dot(d, V.up) - (first.p.y - H / 2) * un)
        let l = length2(f.offset), m = max(30 / seen.r, 1.2) * R; if l > m { f.offset *= m / l }
        fingers[id] = f; if holder == nil && (near || onMarble(z.p)) { holder = id }
    }
    private func turner(_ id: Int, _ q: SIMD2<Double>) {
        fingers[id] = nil; if holder == id { holder = nil }
        if turning.isEmpty { mirror = cos(pitch) < 0 ? -1 : 1; sweep = []; yawV = 0; pitchV = 0; goal = nil }
        turning[id] = q
    }
    private func drop(_ id: Int) {
        if fingers.removeValue(forKey: id) != nil, holder == id { holder = nil }
        if turning.removeValue(forKey: id) != nil, turning.isEmpty { sweep = []; yawV = 0; pitchV = 0 }
    }
    func letAllGo() { fingers = [:]; turning = [:]; sweep = []; holder = nil; yawV = 0; pitchV = 0; downs = [:]; tap = nil }

    /// time in seconds. `turns`: the right mouse button, which always turns the box
    func began(_ id: Int, _ q: SIMD2<Double>, time: Double, pointer: Bool, turns: Bool) {
        touched = true; tapBegan(id, q, time, double: pointer)
        drop(id); let near = onMarble(q), log = [(t: time, p: q)]; yawV = 0; pitchV = 0 // a touch stops a coasting box, like a hand on a globe
        func asHand() { hand(id, born: t, touch: !pointer, near: near, log: log) }
        if turns { solo = true; turner(id, q); return }
        if near && holder == nil && free.isEmpty && (turning.isEmpty || solo) { asHand(); return }
        if !onBox(q) && free.isEmpty { if turning.isEmpty { solo = true }; turner(id, q); return }
        if pointer { asHand(); return }
        // a second finger: both turn. A grab only just begun and not moved was the first of the two
        var pair = free.map { ($0, fingers[$0]!.log.last!.p) }
        if let h = holder, let f = fingers[h], t - f.born < World.young, length2(f.target - f.log[0].p) < World.moved { pair.append((h, f.log.last!.p)); v = f.was }
        if !pair.isEmpty || !turning.isEmpty { solo = false; for (i, at) in pair { turner(i, at) }; turner(id, q) } else { asHand() }
    }
    func moved(_ id: Int, _ q: SIMD2<Double>, time: Double) {
        tapMoved(id, q)
        if let o = turning[id] {
            var d = (q - o) / Double(turning.count) / CZ; d.x *= mirror
            turning[id] = q; turn(d); sweep.append((time, d)); if sweep.count > 40 { sweep.removeFirst() }; return
        }
        guard let f = fingers[id], !f.up else { return }
        f.target = q; if length2(q - f.log[0].p) > World.moved { f.fresh = false }
        f.log.append((time, q)); if f.log.count > 12 { f.log.removeFirst() }
    }
    func ended(_ id: Int, _ q: SIMD2<Double>, time: Double) {
        let f = fingers[id]
        if turning.removeValue(forKey: id) != nil, turning.isEmpty {
            let S = sweep.filter { time - $0.t <= 0.09 }
            if let a = S.first, let z = S.last, S.count > 1, z.t - a.t > 0.012, time - z.t < 0.06 {
                let d = S.dropFirst().reduce(SIMD2<Double>()) { $0 + $1.d }, T = z.t - a.t
                yawV = clamp(d.x / T, -6, 6); pitchV = clamp(d.y / T, -6, 6)
            }
            sweep = []
        }
        if let f, !f.up {
            f.up = true; let z = f.log.last!, a = f.log.first { z.t - $0.t <= 0.09 } ?? z, d = z.t - a.t
            f.throwAt = time - z.t < 0.08 && d > 0.004 ? (z.p - a.p) / d : SIMD2()
        }
        tapEnded(id, time)
    }
    /// a touch taken away by the phone is not a throw: whatever it held is simply let go
    func cancelled(_ id: Int) { drop(id); downs[id] = nil; tap = nil; lastTap = -1e9 }

    // two quick taps with two fingers, or a double click: the box swings back to face you
    private var downs: [Int: SIMD2<Double>] = [:], tap: (t: Double, n: Int, ok: Bool)?, lastTap = -1e9
    private func tapBegan(_ id: Int, _ q: SIMD2<Double>, _ time: Double, double: Bool) {
        if downs.isEmpty { tap = (time, 0, true) }; downs[id] = q; tap?.n += double ? 2 : 1
    }
    private func tapMoved(_ id: Int, _ q: SIMD2<Double>) { if let d = downs[id], length2(q - d) > World.moved * 1.5 { tap?.ok = false } }
    private func tapEnded(_ id: Int, _ time: Double) {
        downs[id] = nil; guard downs.isEmpty, let o = tap else { return }; tap = nil
        guard o.ok, o.n == 2, time - o.t <= 0.3 else { lastTap = -1e9; return }
        if o.t - lastTap < 0.38 { lastTap = -1e9; home() } else { lastTap = time }
    }

    // MARK: hits
    private func hit(_ kind: Hit, _ speed: Double, _ nx: Double = 0, _ ny: Double = 0) {
        guard speed >= 45, t - (lastHit[kind] ?? -9) >= 0.045 else { return }; lastHit[kind] = t
        let f = pow(clamp((speed - 45) / 2600, 0, 1), 0.62), m = lie, at = SIMD2(m.p.x + nx * m.r, m.p.y + ny * m.r)
        if kind.isWall || kind == .stick { hitAngle = atan2(ny, nx) }; squashV -= f * (calm ? 2 : 8)
        if kind.isWall {
            let i = kind.rawValue, along = i < 2 ? (at.y - M) / (H - 2 * M) : (at.x - M) / (W - 2 * M), L = i < 2 ? H : W, N = World.samples
            for n in 1..<(N - 1) { let d = abs(Double(n) / Double(N - 1) - along) * L; if d < R * 2.4 { let c = cos(d / (R * 2.4) * 1.5708); bulgeV[i][n] += f * (calm ? 90 : 560) * c * c } }
        }
        // the same hit in the room itself: where, and which way the marble struck. Into the jelly pushes it inward; out of it draws the jelly after
        var h = HitInRoom(at: V3(p.x + nx * R, p.y + ny * R, p.z), n: V3(nx, ny, 0), f: f, field: at, fieldN: SIMD2(nx, ny), wall: kind.isRoom)
        switch kind {
        case .front: h.at.z = 0; h.n = V3(0, 0, -1)
        case .back: h.at.z = BACK; h.n = V3(0, 0, 1)
        case .leaves, .returns: h.at = p; h.at[gate.a] = glass(gate.a, gate.s); h.n = V3(); h.n[gate.a] = kind == .leaves ? gate.s : -gate.s
        case .stick: let V = view; h.n = V.right * nx + V.up * ny; h.at = p + h.n * R
        default: break
        }
        h.count = (f * (h.wall ? 46 : 18)).rounded(); hits.append(h)
        if h.wall { ripples[nextRipple % 4] = Ripple(field: at, at: h.at, age: 0, f: calm ? f * 0.3 : f); nextRipple += 1 }
        let sx = project(p).p.x - W / 2, across = sx * (World.eye + p.z) / World.eye, pan = clamp(across / W * 2, -1, 1) * 0.7
        onHit(kind, f, pan, clamp((p.z - REST) / max(1, BACK - R - REST), 0, 1))
    }

    // MARK: physics
    /// The marble comes out towards you, whichever side of the box you look through: that side is the gate. a: its axis, s: which way is in
    private var gate = (a: 2, s: 1.0), pad = [Double](repeating: 0, count: 6)
    private func glass(_ a: Int, _ s: Double) -> Double { s > 0 ? (a < 2 ? M : 0) : (a == 0 ? W - M : a == 1 ? H - M : BACK) }
    private var depth: Double { (p[gate.a] - glass(gate.a, gate.s)) * gate.s }
    var isInJelly: Bool { depth > -R * 0.3 }
    private func side(_ a: Int, _ s: Double) -> Int { a * 2 + (s > 0 ? 0 : 1) }
    /// how far the marble's middle may go at one side. Outside the gate there are no walls on the side you look from
    private func limit(_ a: Int, _ s: Double, _ held: Bool, _ w: V3) -> Double {
        let g = glass(a, s); if a == gate.a { return g + s * (s != gate.s || (isIn && !held) ? R : held ? OUT * 1.6 : -1e3) }
        let o = 2 * max(0, -depth) / max(0.3, w[gate.a] * gate.s) * w[a]
        return g + s * (R - max(0, o * s) - pad[side(a, s)])
    }
    /// the gate is the side that the line from the marble to your eye meets first. A marble already outside keeps its gate until you have turned well past it
    private func chooseGate(_ held: Bool, _ w: V3) {
        let now = w[gate.a] * gate.s; if held && depth < 0 && now > 0.35 { return }
        var a = -1, best = now > 0.35 ? max(depth, 0) / now * 0.87 : 1e9
        for i in 0..<3 {
            let k = abs(w[i]), z = w[i] > 0 ? 1.0 : -1.0; if k <= 0.35 || (i == gate.a && z == gate.s) { continue }
            let d = max(0, (p[i] - glass(i, z)) * z) / k; if d < best { best = d; a = i }
        }
        if a < 0 { return }; let s = w[a] > 0 ? 1.0 : -1.0
        gate = (a, s); for i in 0..<6 { pad[i] = 0 }
        if held { for i in 0..<3 { for k in [1.0, -1.0] where i != a || k != s { let room = max(0, (limit(i, k, held, w) - p[i]) * k); pad[side(i, k)] = room } } }
        from = max(0, depth); isIn = depth >= R - 1e-6
    }
    /// which way is down. Tipped a little, the box keeps its own floor; tipped far, the marble falls to whatever is lowest on the screen
    private func down(_ u: V3) -> V3 {
        let k = clamp((0.83 - u.y) / 0.38, 0, 1), s = k * k * (3 - 2 * k), g = V3(u.x * s, 1 - s + u.y * s, u.z * s), l = simd_length(g)
        return l > 0 ? g / l : V3(0, 1, 0)
    }
    @discardableResult private func push(_ a: Double, _ b: Double) -> Double {
        let V = view; v += V.right * a + V.up * b; return abs(V.right.z * a + V.up.z * b)
    }
    private func softly(_ x: Double) -> Double { 45 + (x - 45) * 0.327 } // the front glass answers with less force than a wall
    /// letting go is a throw: finger speed and then some, in the plane that faces you; let go standing still and it slams straight down into the jelly
    private func letGo(_ q: SIMD2<Double>) {
        let a = gate.a, i = gate.s, s = length2(q), g = s > 60 ? min(5000, s * 1.7 + 350) / s : 0
        let z = max(v[a] * i, 0) + 420 + min(900, s * 0.4); v = V3(); push(q.x * g, q.y * g)
        fz = abs(v.z); v[a] += z * i
        if depth < R && v[a] * i < 0 {
            if depth > 0 { let u = -v[a] * i; hit(Hit(rawValue: side(a, i))!, a == 2 && i > 0 ? softly(u) : u, a == 0 ? -i : 0, a == 1 ? -i : 0); v[a] *= -0.8 }
            else { v[a] = z * i; if a == 2 { fz = 0 } }
        }
        if g == 0 { let e = Double.random(in: 0..<6.28); if a != 0 { v.x = cos(e) * 260 }; if a != 1 { v.y = down(view.up).y < 0 ? 380 : -380 } }
    }

    private var rode: Sight?
    /// while the box turns, a held marble rides along so that it stays under its finger
    private func carry() {
        let V = view; defer { rode = V }
        guard let O = rode, holder != nil, O.w == W, O.h == H, O.eye != V.eye || O.right != V.right else { return }
        let mid = V3(W / 2, H / 2, CZ), d = p - O.eye, a = simd_dot(d, O.fwd)
        let k = a + simd_dot(mid - V.eye, V.fwd) - simd_dot(mid - O.eye, O.fwd), x = simd_dot(d, O.right) / a * k, y = simd_dot(d, O.up) / a * k
        p = V.eye + V.fwd * k + V.right * x + V.up * y
    }

    private var touch = 0, touching = 0
    private func face(_ i: Int, _ speed: Double, _ e: Double, _ nx: Double, _ ny: Double) -> Double {
        let bit = 1 << i, was = holder != nil && touch & bit != 0; touching |= bit; if was { return 0 }
        let kind = Hit(rawValue: i)!; hit(kind, kind == .front ? softly(speed) : speed, nx, ny); return speed * e
    }

    private func step(_ h: Double, _ k: Double) {
        let V = view, E = V.eye, r = V.right, u = V.up, w = V.fwd, G = down(u)
        func bu() -> Double { simd_dot(r, p - E) }
        func bv() -> Double { simd_dot(u, p - E) }
        // fingers touch the glass; they act on the plane through the marble that faces the viewer
        let un = simd_dot(w, p - E) / V.focal
        for f in fingers.values { let q = f.p + (f.target - f.p) * k; f.uv = SIMD2((q.x - W / 2) * un, (q.y - H / 2) * un) }
        let hand = holder.flatMap { fingers[$0] }, held = hand != nil
        touching = 0; for i in 0..<6 { pad[i] = max(0, pad[i] - 1200 * h) }; if held || isIn { chooseGate(held, w) }
        let ga = gate.a, gs = gate.s, was = depth, wi = max(0.3, w[ga] * gs), ez = held ? 0.35 : 0.8 + 0.13 * min(1, fz / 800), e = held ? 0.35 : 0.93
        if held {
            fz = 0; if lift == 0 { from = ga == 2 && gs > 0 ? REST : max(0, was) }
            lift = min(1, lift + h / 1.5); let c = lift * lift * (3 - 2 * lift), to = from + (OUT - from) * c * (0.4 + 0.6 * wi)
            let pull = (to - was) * 90 / wi - simd_dot(w, v) * 17; v += w * (pull * h)
        } else {
            lift = 0; if was < 0 { v[ga] += 2600 * h * gs }
            if was >= 0 || ga != 2 {
                let calmly = 1 / (1 + (v.x * v.x + v.y * v.y + fz * fz).squareRoot() / 260)
                let spring = (REST - p.z) * (1 + 1.6 * calmly) * G.y * G.y, damp = v.z * (0.35 + 2 * calmly); v.z += (spring - damp + 150 * G.z) * h
            }
        }
        // one side of the box. Where gravity presses it down it comes to rest instead of ticking, and rolling there is slower
        func wall(_ a: Int, _ s: Double) {
            let L = limit(a, s, held, w); if (p[a] - L) * s >= 0 { return }; p[a] = L
            let x = -v[a] * s, floor = -G[a] * s > 0.3; if a == ga && s == gs && !isIn { if x > 0 { v[a] = 0 }; return }
            if floor && x <= 55 { v[a] = 0; touching |= 1 << side(a, s) } else if x > 0 { v[a] = s * face(side(a, s), x, a == 2 ? ez : e, a == 0 ? -s : 0, a == 1 ? -s : 0) }
            if floor { for o in 0..<2 where o != a { v[o] *= exp(-(v[a] == 0 ? 1.4 : 0.1) * h) } }
        }
        // in or out through the gate. The glass is solid from inside once the marble is wholly in, unless a hand is lifting it out
        func through() {
            var d = depth
            if was < 0 && d >= 0 && !held { hit(.returns, v[ga] * gs) } else if !held && d < 0 && was >= 0 && !isIn { p[ga] = glass(ga, gs); v[ga] = abs(v[ga]) * 0.7 * gs; d = 0 }
            if held && d < 0 && !isOut { isOut = true; hit(.leaves, 190) } else if d > 12 { isOut = false }
            if held || d >= R { isIn = d >= R - 1e-6 }
        }
        v.z = clamp(v.z, -5200, 5200); p.z += v.z * h; if ga == 2 { through() }; wall(2, 1); wall(2, -1)
        if let f = hand {
            let gx = f.uv.x + f.offset.x - bu(), gy = f.uv.y + f.offset.y - bv(), sx = simd_dot(r, v), sy = simd_dot(u, v)
            push((gx * 1500 - sx * 56) * h, (gy * 1500 - sy * 56) * h)
        }
        else if was >= 0 { v.x += 150 * G.x * h; v.y += 150 * G.y * h } // heavier than the jelly: it sinks slowly and lies on the bottom
        // the hand also pulls: jelly between finger and marble drags it along
        if !held { for f in fingers.values {
            let d = length2(SIMD2(bu(), bv()) - f.uv), g = (R + F) * 2.3
            if d < g && d > R * 0.5 { let c = (1 - d / g) * (1 - d / g), sp = length2(f.velocity); if sp > 20 { let m = min(1, c * 26 * h); fz += push((f.velocity.x - simd_dot(r, v)) * m, (f.velocity.y - simd_dot(u, v)) * m) } }
        } }
        let sp = (v.x * v.x + v.y * v.y + fz * fz).squareRoot(), thickness = depth < 0 ? 0.12 : 0.16 + 34 / (sp + 70) + sp * 0.00005, dr = exp(-thickness * h)
        v.x *= dr; v.y *= dr; fz = min(5200, fz * dr); if sp > 5200 { v.x *= 5200 / sp; v.y *= 5200 / sp }
        p.x += v.x * h; p.y += v.y * h; if ga != 2 { through() }
        for (id, f) in fingers where id != holder && !f.fresh {
            var d = SIMD2(bu(), bv()) - f.uv, l = length2(d); let old = f.touching; f.touching = l < R + F; if !f.touching { continue }
            var m = R + F - l; if l < 0.01 { d = SIMD2(0, -1); l = 1; m = R + F }
            let n = d / l, vx = simd_dot(r, v) - f.velocity.x, vy = simd_dot(u, v) - f.velocity.y, rv = vx * n.x + vy * n.y, dir = r * n.x + u * n.y
            p += dir * m; if rv < 0 { fz += push(-1.72 * rv * n.x, -1.72 * rv * n.y); if !old { hit(.stick, -rv, -n.x, -n.y) } }
        }
        p.z = clamp(p.z, limit(2, 1, held, w), limit(2, -1, held, w)); for a in 0..<2 { wall(a, 1); wall(a, -1) }
        touch = touching
        squashV += (-squash * 1100 - squashV * 19) * h; squash = clamp(squash + squashV * h, -0.2, 0.13)
        // the marble turns as it travels
        let wx = -v.y / R * 0.42 + 0.10, wy = v.x / R * 0.42 + 0.16
        spin = (spin + (spin * simd_quatd(ix: wx, iy: wy, iz: 0, r: 0)) * (h / 2)).normalized
    }

    /// One picture's worth of time
    func advance(_ dt: Double) {
        guard W > 0 else { return }
        t += dt; for f in fingers.values where f.fresh && t - f.born >= World.grace { f.fresh = false }
        coast(dt); carry()
        var far = max((v.x * v.x + v.y * v.y).squareRoot(), abs(v.z)) * dt
        for f in fingers.values {
            f.p = f.seen ?? f.p; f.seen = f.target
            // a finger's speed is measured over at least one eightieth of a second, so a fast screen feels the same finger as a slow one
            f.past.append((dt, f.target - f.p)); var T = 0.0, d = SIMD2<Double>(), i = f.past.count
            while i > 0 && T < 0.0125 { i -= 1; T += f.past[i].dt; d += f.past[i].d }; f.past.removeFirst(i); f.velocity = d / T
            far = max(far, length2(f.target - f.p))
        }
        let n = Int(clamp((far / 10).rounded(.up), max(3, (dt * 360).rounded()), 120)); for i in 1...n { step(dt / Double(n), Double(i) / Double(n)) }
        let ws = max(1, Int((dt * 180).rounded())), z = dt / Double(ws), N = World.samples
        for w in 0..<4 { for _ in 0..<ws {
            for i in 1..<(N - 1) { let d = bulge[w][i], bend = bulge[w][i - 1] + bulge[w][i + 1] - 2 * d, vel = bulgeV[w][i]; bulgeV[w][i] = vel + (bend * 4200 - d * 380 - vel * 7) * z }
            for i in 1..<(N - 1) { bulge[w][i] = clamp(bulge[w][i] + bulgeV[w][i] * z, -22, 17) }
        } }
        for i in 0..<4 { ripples[i].age += dt }
        hint += ((touched ? 0 : 1) - hint) * (1 - exp(-dt * 4))
        for (id, f) in fingers where f.up && f.seen == f.target { fingers[id] = nil; if holder == id { holder = nil; letGo(f.throwAt) } }
    }
    /// how hard a held marble is being pulled through the jelly, 0...1: what the hand should feel
    var drag: Double { holder == nil || depth < 0 ? 0 : min(1, simd_length(v) / 1400) }
}

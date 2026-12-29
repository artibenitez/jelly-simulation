import Metal
import simd

/// The jelly as a true volume: a small 3D fluid on the graphics chip (src/65-fluid3d.js of the web version; the programs are in Shaders.metal).
/// Carry, sharpen, push, thicken, then pressure on three grids at once.
final class Fluid {
    struct Body { var p = V3(), v = V3(), r = 0.0 }
    private struct Level { var nx: Int32, ny: Int32, nz: Int32, of0: Int32, of1: Int32, col: Int32 = 0, p0: Int32 = 0, p1: Int32 = 0 }
    private let device: MTLDevice, linear: MTLSamplerState, make: (String) throws -> MTLComputePipelineState
    private let carry, push, thick, gather, free, middle, smooth, down, sizes, up: MTLComputePipelineState
    private(set) var dims = [32, 64, 20]
    private(set) var vol: MTLTexture!
    private var E: [MTLTexture] = [], A: MTLTexture!, B: MTLTexture!, P: MTLBuffer!, Rb: MTLBuffer!, Wb: MTLBuffer!
    private var levels: [[Int]] = [], offsets: [Int] = [], flip = 0
    private var wait = 0.0, late: [HitInRoom] = [], half = false

    init(device: MTLDevice, linear: MTLSamplerState, make: @escaping (String) throws -> MTLComputePipelineState) throws {
        self.device = device; self.linear = linear; self.make = make
        carry = try make("f_carry_main"); push = try make("f_push_main"); thick = try make("f_thick_main"); gather = try make("f_gather_main"); free = try make("f_free_main")
        middle = try make("f_middle_main"); smooth = try make("f_smooth_main"); down = try make("f_down_main"); sizes = try make("f_sizes_main"); up = try make("f_up_main")
        build()
    }

    private func build() {
        let d = MTLTextureDescriptor(); d.textureType = .type3D; d.pixelFormat = .rgba16Float; d.width = dims[0]; d.height = dims[1]; d.depth = dims[2]
        d.usage = [.shaderRead, .shaderWrite, .renderTarget]; d.storageMode = .private
        func texture(_ n: String) -> MTLTexture { let t = device.makeTexture(descriptor: d)!; t.label = n; return t }
        vol = texture("jelly"); E = [texture("stretch 0"), texture("stretch 1")]; A = texture("scratch A"); B = texture("scratch B")
        levels = (0..<3).map { l in dims.map { $0 >> l } }; offsets = [0]; for l in levels { offsets.append(offsets.last! + l[0] * l[1] * l[2]) }
        let n = offsets[3]
        P = device.makeBuffer(length: n * 4, options: .storageModeShared); Rb = device.makeBuffer(length: n * 4, options: .storageModeShared); Wb = device.makeBuffer(length: n * 16, options: .storageModeShared)
        for b in [P!, Rb!, Wb!] { memset(b.contents(), 0, b.length) }
        flip = 0; half = false; fresh = true
    }
    private var fresh = true

    /// After a change of size. The grid follows the shape of the box, always with about 40,000 cells
    func fit(_ b: [Double]) {
        guard b.allSatisfy({ $0 > 0 }) else { return }
        let c = cbrt(b[0] * b[1] * b[2] / 40960), d = b.map { max(8, Int(($0 / c / 4).rounded()) * 4) }, h = zip(b, dims).map { $0 / Double($1) }
        if h.max()! < 1.4 * h.min()! || d == dims { return }
        dims = d; build()
    }

    /// dt: the time since the last picture. Drawn more than about 90 times a second it steps every second time, and shows the middle in between: 60 steps a second are plenty
    func encode(_ cmd: MTLCommandBuffer, dt: Double, box: (lo: V3, size: V3), marble: Body, fingers: [Body], hits: [HitInRoom]) {
        if fresh { clear(cmd); fresh = false }
        wait += dt; late = Array((late + hits).prefix(4)); let twin = dt > 0 && dt < 0.0115
        if half { copy(cmd, B, vol); half = false; if twin { return } }
        let still = wait > 0.5, n = !still && wait > 0.034 ? 2 : 1, s = min(wait / Double(n), 1.0 / 30)
        for i in 0..<n { step(cmd, s, box, marble, fingers, i == 0 ? late : [], half: twin, still: still) }
        half = twin; late = []; wait = 0
    }
    private func clear(_ cmd: MTLCommandBuffer) {
        for t in [vol!, E[0], E[1], A!, B!] { for z in 0..<dims[2] {
            let r = MTLRenderPassDescriptor(); r.colorAttachments[0].texture = t; r.colorAttachments[0].depthPlane = z
            r.colorAttachments[0].loadAction = .clear; r.colorAttachments[0].clearColor = MTLClearColorMake(0, 0, 0, 0); r.colorAttachments[0].storeAction = .store
            cmd.makeRenderCommandEncoder(descriptor: r)?.endEncoding()
        } }
    }
    private func copy(_ cmd: MTLCommandBuffer, _ a: MTLTexture, _ b: MTLTexture) { let e = cmd.makeBlitCommandEncoder()!; e.copy(from: a, to: b); e.endEncoding() }

    private func step(_ cmd: MTLCommandBuffer, _ s: Double, _ box: (lo: V3, size: V3), _ m: Body, _ fingers: [Body], _ hits: [HitInRoom], half: Bool, still: Bool) {
        var u = [Float](repeating: 0, count: 96)
        func put(_ i: Int, _ x: V3) { u[i] = Float(x.x); u[i + 1] = Float(x.y); u[i + 2] = Float(x.z) }
        func tame(_ v: V3) -> V3 { v * min(1, 3000 / max(1, simd_length(v))) }
        let h = box.size.x / Double(dims[0]), big = s > 1.0 / 42
        var stiff = 0.0; for a in 0..<3 { let c = 11 * Double(dims[a]) / box.size[a]; stiff += c * c }
        put(0, box.lo); u[3] = Float(s); put(4, box.size); u[7] = Float(min(m.r * 0.76, 60)); put(8, m.p); u[11] = Float(m.r); put(12, tame(m.v))
        u[15] = Float(abs(m.p.z) < m.r ? (m.r * m.r - m.p.z * m.p.z).squareRoot() + 1.5 * h : 0)
        let k: [Double] = [14, min(300, (big ? 3 : 0.5) / (s * s * stiff)), 0.7, 0.5, 0.35, 1.05, 0.95, 3000, still ? 0 : 1, still ? 1 : 0, big ? 0.7 : 1]
        for (i, x) in k.enumerated() { u[16 + i] = Float(x) }
        for (i, f) in fingers.prefix(4).enumerated() { put(28 + i * 4, f.p); u[31 + i * 4] = Float(f.r); put(44 + i * 4, tame(f.v)) }
        for (i, o) in hits.prefix(4).enumerated() { put(60 + i * 4, o.at); u[63 + i * 4] = Float(min(1, o.f * (o.wall ? 1 : 0.35))); put(76 + i * 4, o.n) }
        for a in 0..<3 { u[92 + a] = Float(bitPattern: UInt32(dims[a])) }

        let e = cmd.makeComputeCommandEncoder()!; e.label = "fluid"
        let o = E[flip], n = E[flip ^ 1], group = MTLSize(width: 4, height: 4, depth: 4)
        e.setBytes(&u, length: u.count * 4, index: 0); e.setSamplerState(linear, index: 1)
        func run(_ p: MTLComputePipelineState, _ d: [Int], half: Bool = false) {
            e.setComputePipelineState(p); e.dispatchThreadgroups(MTLSize(width: ((half ? d[0] / 2 : d[0]) + 3) / 4, height: (d[1] + 3) / 4, depth: (d[2] + 3) / 4), threadsPerThreadgroup: group)
        }
        func bind(_ t: [Int: MTLTexture]) { for (i, x) in t { e.setTexture(x, index: i) } }
        bind([2: vol, 3: o, 4: A, 5: n]); run(carry, dims)
        bind([2: vol, 3: A, 4: n, 5: B]); run(push, dims)
        func thicken(_ x: MTLTexture, _ y: MTLTexture) { bind([1: x, 2: B, 3: y]); run(thick, dims) }
        thicken(B, A); thicken(A, o); for _ in 0..<(big ? 2 : 1) { thicken(o, A); thicken(A, o) }
        bind([1: o]); e.setBuffer(P, offset: 0, index: 2); e.setBuffer(Rb, offset: 0, index: 3); e.setBuffer(Wb, offset: 0, index: 4); run(gather, dims)

        e.setBuffer(P, offset: 0, index: 0); e.setBuffer(Rb, offset: 0, index: 1); e.setBuffer(Wb, offset: 0, index: 2)
        func grid(_ p: MTLComputePipelineState, _ l: Int, over: Int, col: Int = 0, half: Bool = false) {
            var x = Level(nx: Int32(levels[l][0]), ny: Int32(levels[l][1]), nz: Int32(levels[l][2]), of0: Int32(offsets[l]), of1: Int32(offsets[l + 1]), col: Int32(col))
            e.setBytes(&x, length: MemoryLayout<Level>.stride, index: 3); run(p, levels[over], half: half)
        }
        func sweep(_ l: Int, _ times: Int, _ first: Int = 0) { for _ in 0..<times { grid(smooth, l, over: l, col: first, half: true); grid(smooth, l, over: l, col: first ^ 1, half: true) } }
        grid(sizes, 0, over: 1); grid(sizes, 1, over: 2)
        sweep(0, 2); grid(down, 0, over: 1); sweep(1, 2); grid(down, 1, over: 2); sweep(2, 6)
        grid(up, 1, over: 1); sweep(1, 2, 1); grid(up, 0, over: 0); sweep(0, 2, 1)

        e.setBytes(&u, length: u.count * 4, index: 0); e.setBuffer(P, offset: 0, index: 2); bind([1: o, 3: half ? B : vol]); run(free, dims); e.endEncoding(); flip ^= 1
        if half {
            copy(cmd, vol, A); let m = cmd.makeComputeCommandEncoder()!
            m.setComputePipelineState(middle); m.setBytes(&u, length: u.count * 4, index: 0); m.setTexture(A, index: 1); m.setTexture(B, index: 2); m.setTexture(vol, index: 3)
            m.dispatchThreadgroups(MTLSize(width: (dims[0] + 3) / 4, height: (dims[1] + 3) / 4, depth: (dims[2] + 3) / 4), threadsPerThreadgroup: group); m.endEncoding()
        }
    }
}

import Metal
import QuartzCore
import simd

/// Draws the world: specks, the room and the marble, dither and afterglow, bloom, and the tube (src/70-webgpu.js of the web version)
final class Renderer {
    let device: MTLDevice
    private let queue: MTLCommandQueue, linear, nearest, tiled: MTLSamplerState
    private let motes: MTLComputePipelineState, scene, dots, grade, blurX, blurY, tube: MTLRenderPipelineState
    private let fluid: Fluid, specks: MTLBuffer, noise: MTLTexture
    private var tx: [String: MTLTexture] = [:], key = "", flip = 0
    private let gate = DispatchSemaphore(value: 3)
    private var u = [Float](repeating: 0, count: 436), spark = 0.0, inkAt = 0, inkDue = 0.0, lettered = false
    static let speckCount = 20000 + 4096, ink = 8000

    // how much of the picture's sharpness it can afford, from the chip's own clock
    private static let scales = [1, 0.84, 0.7, 0.59, 0.5]
    private var rung = 0, spent = 0.0, roomy = 0.0, settling = 0.5, patience = 4.0
    private let lock = NSLock(); private var measured: [Double] = []
    private(set) var chipMs = 0.0, drawn = 0
    var scale: Double { Renderer.scales[rung] }

    enum Trouble: Error { case noMetal, missing(String) }

    init(pixelFormat: MTLPixelFormat) throws {
        guard let device = MTLCreateSystemDefaultDevice(), let queue = device.makeCommandQueue(), let library = device.makeDefaultLibrary() else { throw Trouble.noMetal }
        self.device = device; self.queue = queue
        func sampler(_ f: MTLSamplerMinMagFilter, _ a: MTLSamplerAddressMode) -> MTLSamplerState { let d = MTLSamplerDescriptor(); d.minFilter = f; d.magFilter = f; d.sAddressMode = a; d.tAddressMode = a; d.rAddressMode = a; return device.makeSamplerState(descriptor: d)! }
        linear = sampler(.linear, .clampToEdge); nearest = sampler(.nearest, .clampToEdge); tiled = sampler(.linear, .repeat)
        // each program lives in a namespace of its own; it is found by the last part of its name
        let names = library.functionNames
        func function(_ n: String) throws -> MTLFunction { guard let full = names.first(where: { $0 == n || $0.hasSuffix("::" + n) }), let f = library.makeFunction(name: full) else { throw Trouble.missing(n) }; return f }
        func compute(_ n: String) throws -> MTLComputePipelineState { try device.makeComputePipelineState(function: function(n)) }
        func render(_ n: String, _ f: MTLPixelFormat, add: Bool = false) throws -> MTLRenderPipelineState {
            let d = MTLRenderPipelineDescriptor(); d.label = n; d.vertexFunction = try function(n + "_vs"); d.fragmentFunction = try function(n + "_fs"); let c = d.colorAttachments[0]!; c.pixelFormat = f
            if add { c.isBlendingEnabled = true; c.sourceRGBBlendFactor = .one; c.destinationRGBBlendFactor = .one; c.sourceAlphaBlendFactor = .one; c.destinationAlphaBlendFactor = .one }
            return try device.makeRenderPipelineState(descriptor: d)
        }
        motes = try compute("motes_main"); scene = try render("scene", .rgba16Float); dots = try render("dots", .rgba16Float, add: true); grade = try render("grade", .rgba16Float)
        blurX = try render("blurx", .rgba16Float); blurY = try render("blury", .rgba16Float); tube = try render("tube", pixelFormat)
        fluid = try Fluid(device: device, linear: linear, make: compute)
        specks = device.makeBuffer(length: Renderer.speckCount * 48, options: .storageModeShared)!; memset(specks.contents(), 0, specks.length)
        let d = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: .r16Float, width: 256, height: 256, mipmapped: false); noise = device.makeTexture(descriptor: d)!
        func halfFloat(_ n: Int) -> UInt16 { if n == 0 { return 0 }; let e = Int(log2(Double(n))) - 10; let part = Double(n) / 1024 / pow(2, Double(e)) - 1; return UInt16((e + 15) << 10 | Int((part * 1024).rounded())) }
        let v = (0..<65536).map { _ in halfFloat(Int.random(in: 0..<1024)) }
        noise.replace(region: MTLRegionMake2D(0, 0, 256, 256), mipmapLevel: 0, withBytes: v, bytesPerRow: 512)
    }

    struct Grid { var lw = 1, lh = 1, cell = 1, hw = 1, hh = 1, hs = 1.5 }
    /// A fine CRT grid, about one dot per point
    static func grid(_ w: Double, _ h: Double, _ dpr: Double) -> Grid {
        let z = min(1.6, max(1, (w * h).squareRoot() / 546)), cell = max(1, (z * dpr).rounded()), cs = cell / dpr, hs = max(1, (1.5 * z * dpr).rounded()) / dpr
        return Grid(lw: Int((w / cs).rounded(.up)), lh: Int((h / cs).rounded(.up)), cell: Int(cell), hw: Int((w / hs).rounded(.up)), hh: Int((h / hs).rounded(.up)), hs: hs)
    }

    private func allocate(_ g: Grid) {
        let k = "\(g.lw) \(g.lh) \(g.hw) \(g.hh)"
        func make(_ n: String, _ w: Int, _ h: Int, _ f: MTLPixelFormat = .rgba16Float) {
            let d = MTLTextureDescriptor.texture2DDescriptor(pixelFormat: f, width: max(1, w), height: max(1, h), mipmapped: false); d.usage = [.renderTarget, .shaderRead]
            d.storageMode = f == .rgba16Float ? .private : .shared; tx[n] = device.makeTexture(descriptor: d); tx[n]?.label = n
        }
        let aw = Int((Double(g.lw) * scale).rounded(.up)), ah = Int((Double(g.lh) * scale).rounded(.up))
        if k != key {
            key = k; make("g0", g.lw, g.lh); make("g1", g.lw, g.lh); let a = (g.lw + 1) / 2, b = (g.lh + 1) / 2, c = (g.lw + 7) / 8, d = (g.lh + 7) / 8
            make("b1", a, b); make("b2", a, b); make("c1", c, d); make("c2", c, d); make("k", g.hw, g.hh, .rgba8Unorm); lettered = true; blackened = false
        }
        if tx["a"]?.width != aw || tx["a"]?.height != ah { make("a", aw, ah) }
    }
    private var blackened = false

    /// HOLD PULL PUSH, in the dots of an old screen, until the first touch
    private func letter(_ g: Grid, _ alpha: Double) {
        guard alpha > 0.02 || lettered else { return }; lettered = alpha > 0.02
        var px = [UInt8](repeating: 0, count: g.hw * g.hh * 4)
        if lettered {
            let font: [Character: [Int]] = ["H": [5, 5, 7, 5, 5], "O": [2, 5, 5, 5, 2], "L": [4, 4, 4, 4, 7], "D": [6, 5, 5, 5, 6], "P": [6, 5, 6, 4, 4], "U": [5, 5, 5, 5, 7], "S": [3, 4, 2, 1, 6]]
            let z = max(2, min(g.hw, g.hh * 55 / 100) / 34), ink = UInt8(min(255, alpha * 255))
            for (i, word) in ["HOLD", "PULL", "PUSH"].enumerated() {
                var x = (g.hw - (word.count * 4 - 1) * z) / 2; let y = Int(Double(g.hh) * 0.30 + Double(i * z) * 7.5)
                for ch in word { for (j, r) in font[ch]!.enumerated() { for b in 0..<3 where r >> (2 - b) & 1 == 1 { for a in 0..<z { for c in 0..<z {
                    let X = x + b * z + a, Y = y + j * z + c; if X >= 0, X < g.hw, Y >= 0, Y < g.hh { px[(Y * g.hw + X) * 4 + 2] = ink }
                } } } }; x += 4 * z }
            }
        }
        tx["k"]!.replace(region: MTLRegionMake2D(0, 0, g.hw, g.hh), mipmapLevel: 0, withBytes: px, bytesPerRow: g.hw * 4)
    }

    /// false: the chip is still busy with the last pictures, so this one is left out
    @discardableResult func draw(_ w: World, to layer: CAMetalLayer, dt: Double, dpr: Double, frame: Double, light: SIMD3<Float>, dark: SIMD3<Float>) -> Bool {
        guard w.W > 0, gate.wait(timeout: .now()) == .success else { return false }
        pace(frame, dt)
        let g = Renderer.grid(w.W, w.H, dpr), size = CGSize(width: g.lw * g.cell, height: g.lh * g.cell); if layer.drawableSize != size { layer.drawableSize = size }
        allocate(g); letter(g, w.hint); fluid.fit([w.W - 40, w.H - 40, World.back])
        guard let cmd = queue.makeCommandBuffer() else { gate.signal(); return false }
        let hits = Array(w.hits.prefix(4)), d = min(dt, 0.034); fill(w, g, d, hits, light, dark); w.hits = []

        let V = w.view, un = simd_dot(w.p - V.eye, V.fwd) / V.focal
        var hands: [Fluid.Body] = []
        for f in w.fingers.values {
            let across: V3 = V.right * (f.target.x - w.W / 2), along: V3 = V.up * (f.target.y - w.H / 2), ray: V3 = V.fwd * V.focal + across + along
            let speed: V3 = V.right * f.velocity.x + V.up * f.velocity.y
            hands.append(Fluid.Body(p: V.eye + ray * un, v: speed * (un * 0.7), r: World.fingerR))
        }
        fluid.encode(cmd, dt: dt, box: (V3(20, 20, 0), V3(w.W - 40, w.H - 40, World.back)), marble: .init(p: w.p, v: w.v, r: w.R), fingers: hands, hits: hits)

        let ub = device.makeBuffer(bytes: u, length: u.count * 4, options: .storageModeShared)!
        if let e = cmd.makeComputeCommandEncoder() {
            e.label = "specks"; e.setComputePipelineState(motes); e.setBuffer(ub, offset: 0, index: 0); e.setSamplerState(linear, index: 1); e.setTexture(tx["b1"], index: 2); e.setBuffer(specks, offset: 0, index: 3); e.setTexture(fluid.vol, index: 4)
            e.dispatchThreadgroups(MTLSize(width: (Renderer.speckCount + 63) / 64, height: 1, depth: 1), threadsPerThreadgroup: MTLSize(width: 64, height: 1, depth: 1)); e.endEncoding()
        }
        func pass(_ target: MTLTexture, _ body: (MTLRenderCommandEncoder) -> Void) {
            let r = MTLRenderPassDescriptor(); r.colorAttachments[0].texture = target; r.colorAttachments[0].loadAction = .clear; r.colorAttachments[0].clearColor = MTLClearColorMake(0, 0, 0, 1); r.colorAttachments[0].storeAction = .store
            guard let e = cmd.makeRenderCommandEncoder(descriptor: r) else { return }; e.setVertexBuffer(ub, offset: 0, index: 0); e.setFragmentBuffer(ub, offset: 0, index: 0); e.setFragmentSamplerState(linear, index: 1); body(e); e.endEncoding()
        }
        func fullscreen(_ e: MTLRenderCommandEncoder, _ p: MTLRenderPipelineState, _ t: [Int: MTLTexture?]) { e.setRenderPipelineState(p); for (i, x) in t { e.setFragmentTexture(x, index: i) }; e.drawPrimitives(type: .triangle, vertexStart: 0, vertexCount: 3) }
        if !blackened { blackened = true; pass(tx["g0"]!) { _ in }; pass(tx["g1"]!) { _ in }; pass(tx["b1"]!) { _ in } }
        pass(tx["a"]!) { e in
            e.setFragmentSamplerState(tiled, index: 6); fullscreen(e, scene, [2: tx["k"], 3: tx["b1"], 4: fluid.vol, 5: noise])
            e.setRenderPipelineState(dots); e.setVertexBuffer(specks, offset: 0, index: 1); e.drawPrimitives(type: .triangleStrip, vertexStart: 0, vertexCount: 4, instanceCount: Renderer.speckCount)
        }
        flip ^= 1; let now = tx["g\(flip)"]!, old = tx["g\(flip ^ 1)"]!
        pass(now) { fullscreen($0, grade, [2: tx["a"], 3: old]) }
        for (to, by, p) in [("b1", now, blurX), ("b2", tx["b1"]!, blurY), ("c1", tx["b2"]!, blurX), ("c2", tx["c1"]!, blurY)] { pass(tx[to]!) { fullscreen($0, p, [2: by]) } }
        guard let drawable = layer.nextDrawable() else { cmd.addCompletedHandler { [gate] _ in gate.signal() }; cmd.commit(); return false }
        pass(drawable.texture) { e in e.setFragmentSamplerState(nearest, index: 6); fullscreen(e, tube, [2: now, 3: tx["b2"], 4: tx["c2"], 5: tx["k"]]) }
        cmd.present(drawable)
        cmd.addCompletedHandler { [weak self, gate] c in gate.signal(); guard let self else { return }; let ms = (c.gpuEndTime - c.gpuStartTime) * 1000; self.lock.lock(); self.measured.append(ms); self.lock.unlock() }
        cmd.commit(); drawn += 1; return true
    }

    /// One step softer as soon as the chip needs more than its share of a frame; sharper again only after a calm stretch with clear room
    private func pace(_ frame: Double, _ dt: Double) {
        lock.lock(); let m = measured; measured = []; lock.unlock()
        for x in m { spent = spent == 0 ? x : spent + (x - spent) * 0.08 }; chipMs = spent
        if settling > 0 { settling -= dt; return }
        let budget = frame * 1000 * 0.78
        if spent > budget && rung < Renderer.scales.count - 1 { rung += 1; settling = 0.5; if roomy < 1 { patience = min(120, patience * 2) }; roomy = 0; spent *= 0.8; return }
        roomy = spent < budget * 0.55 ? roomy + dt : 0; if roomy > patience && rung > 0 { rung -= 1; settling = 0.5; roomy = 0 }
    }

    private func fill(_ w: World, _ g: Grid, _ dt: Double, _ hits: [HitInRoom], _ light: SIMD3<Float>, _ dark: SIMD3<Float>) {
        for i in u.indices { u[i] = 0 }
        func put(_ i: Int, _ x: Double...) { for (j, y) in x.enumerated() { u[i + j] = Float(y) } }
        let q = w.spin, a = q.real, x = q.imag.x, y = q.imag.y, z = q.imag.z, m = w.lie, V = w.view
        put(0, w.W, w.H, w.t.truncatingRemainder(dividingBy: 900), dt); put(4, m.p.x, m.p.y, m.r, 0); put(8, w.hitAngle, w.squash, w.v.x, w.v.y)
        let xx = 2 * x * x, yy = 2 * y * y, zz = 2 * z * z, xy = 2 * x * y, xz = 2 * x * z, yz = 2 * y * z, ax = 2 * a * x, ay = 2 * a * y, az = 2 * a * z
        put(12, 1 - yy - zz, xy - az, xz + ay, 0); put(16, xy + az, 1 - xx - zz, yz - ax, 0); put(20, xz - ay, yz + ax, 1 - xx - yy, 0)
        put(24, 0.40, 0.52, 1, 0); put(28, 0.17, 0.20, 0.80, 1); put(32, Double(g.lw), Double(g.lh), Double(g.cell), exp(-dt * 20))
        let bulging = w.bulge.contains { side in side.contains { abs($0) > 0.12 } }
        put(36, w.holder == nil ? 0 : 1, w.calm ? 1 : 0, Double(hits.count), bulging ? 1 : 0)
        for (i, f) in w.fingers.prefix(4).enumerated() { put(396 + i * 4, f.value.target.x, f.value.target.y, f.key == w.holder ? 0 : World.fingerR, 0) }
        for (j, o) in w.ripples.enumerated() where o.age < 1.6 { put(72 + j * 4, o.field.x, o.field.y, o.age, o.f); put(412 + j * 4, o.at.x, o.at.y, o.at.z, 0) }
        for (j, h) in hits.enumerated() { put(88 + j * 8, h.field.x, h.field.y, h.f, h.count); put(92 + j * 8, h.fieldN.x, h.fieldN.y, spark, h.wall ? 1 : 0.35); spark = (spark + h.count).truncatingRemainder(dividingBy: 4096) }
        for n in 0..<World.samples { for k in 0..<4 { u[120 + n * 4 + k] = Float(w.bulge[k][n]) } }
        put(376, V.eye.x, V.eye.y, V.eye.z, V.focal); put(380, V.right.x, V.right.y, V.right.z); put(384, V.up.x, V.up.y, V.up.z); put(388, V.fwd.x, V.fwd.y, V.fwd.z, w.v.z); put(392, w.p.x, w.p.y, w.p.z, w.R)
        let go = simd_length(w.v)
        if go > 140 && w.isInJelly { let shed = min(go * 4, 7000) * min(1, (go - 140) / 300); inkDue += shed * (w.calm ? 0.4 : 1) * dt } else { inkDue = 0 }
        let drops = Int(inkDue); inkDue -= Double(drops); u[383] = Float(inkAt); u[387] = Float(drops); inkAt = (inkAt + drops) % Renderer.ink
        for i in 0..<3 { u[428 + i] = light[i]; u[432 + i] = dark[i] }
    }
}

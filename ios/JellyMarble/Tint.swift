import SwiftUI

/// The marble's own colour, as a place on the colour circle (OKLCH hue, degrees). Blue is where it was born and matches the room.
enum Tint {
    static let blue = 272.0
    static func shades(_ h: Double) -> (light: SIMD3<Float>, dark: SIMD3<Float>) {
        if abs(h - blue) < 0.5 { return (SIMD3(0.40, 0.52, 1), SIMD3(0.17, 0.20, 0.80)) }
        // yellows are drawn lighter, or they would look like olives
        let d = ((h - 100 + 540).truncatingRemainder(dividingBy: 360) - 180) / 55, y = exp(-d * d)
        return (oklch(0.68 + 0.18 * y, 0.21, h), oklch(0.44 + 0.12 * y, 0.20, h))
    }
    static func color(_ c: SIMD3<Float>) -> Color { Color(.sRGB, red: Double(c.x), green: Double(c.y), blue: Double(c.z)) }
    private static func oklch(_ L: Double, _ C: Double, _ h: Double) -> SIMD3<Float> {
        let a = cos(h * .pi / 180), b = sin(h * .pi / 180)
        func rgb(_ c: Double) -> SIMD3<Double> {
            let A = a * c, B = b * c, l0 = L + 0.3963377774 * A + 0.2158037573 * B, m0 = L - 0.1055613458 * A - 0.0638541728 * B, s0 = L - 0.0894841775 * A - 1.291485548 * B
            let l = l0 * l0 * l0, m = m0 * m0 * m0, s = s0 * s0 * s0
            let r: Double = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, g: Double = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, u: Double = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
            return SIMD3(r, g, u)
        }
        var lo = 0.0, hi = C; for _ in 0..<14 { let c = (lo + hi) / 2, x = rgb(c); if x.min() >= 0 && x.max() <= 1 { lo = c } else { hi = c } }
        let x = rgb(lo).clamped(lowerBound: SIMD3(repeating: 0), upperBound: SIMD3(repeating: 1))
        func gamma(_ v: Double) -> Float { Float(v <= 0.0031308 ? 12.92 * v : 1.055 * pow(v, 1 / 2.4) - 0.055) }
        return SIMD3(gamma(x.x), gamma(x.y), gamma(x.z))
    }
    static func name(_ h: Double) -> LocalizedStringKey {
        switch h { case ..<8: "Pink"; case ..<40: "Red"; case ..<65: "Orange"; case ..<88: "Amber"; case ..<112: "Yellow"; case ..<133: "Lime"; case ..<156: "Green"; case ..<180: "Mint"
        case ..<212: "Teal"; case ..<250: "Sky Blue"; case ..<278: "Blue"; case ..<300: "Violet"; case ..<320: "Purple"; case ..<350: "Magenta"; default: "Pink" }
    }
}

import SwiftUI

struct ContentView: View {
    @AppStorage("marble-hue") private var hue = Tint.blue
    @State private var choosing = false
    @Environment(\.accessibilityReduceMotion) private var calm

    var body: some View {
        GeometryReader { g in
            ZStack {
                MarbleView(hue: hue)
                    .padding(.top, max(0, g.safeAreaInsets.top - 14)).padding(.bottom, max(0, g.safeAreaInsets.bottom - 16))
                    .padding(.leading, max(0, g.safeAreaInsets.leading - 14)).padding(.trailing, max(0, g.safeAreaInsets.trailing - 14))
                if choosing {
                    Color.black.opacity(0.001).contentShape(.rect).onTapGesture { choosing = false }.accessibilityHidden(true)
                    ColorRing(hue: $hue).frame(width: min(272, min(g.size.width, g.size.height) * 0.78)).position(x: (g.size.width + g.safeAreaInsets.leading + g.safeAreaInsets.trailing) / 2, y: (g.size.height + g.safeAreaInsets.top) * 0.42)
                        .transition(calm ? .opacity : .scale(scale: 0.94).combined(with: .opacity))
                }
                Bead(hue: hue, open: choosing) { choosing.toggle() }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .bottomTrailing)
                    .padding(.trailing, g.safeAreaInsets.trailing + 6).padding(.bottom, max(6, g.safeAreaInsets.bottom - 10))
            }
            .ignoresSafeArea()
        }
        .animation(.smooth(duration: 0.24), value: choosing)
        .background(.black).preferredColorScheme(.dark).statusBarHidden().persistentSystemOverlays(.hidden).defersSystemGestures(on: .all)
    }
}

/// A small light in the corner, in the marble's colour. It opens the ring.
private struct Bead: View {
    var hue: Double, open: Bool, action: () -> Void
    var body: some View {
        let c = Tint.color(Tint.shades(hue).light)
        Button(action: action) {
            Circle().fill(c).frame(width: 14, height: 14).shadow(color: c, radius: 6).opacity(open ? 1 : 0.75).scaleEffect(open ? 1.25 : 1).frame(width: 44, height: 44).contentShape(.rect)
        }
        .buttonStyle(.plain).hoverEffect(.highlight).accessibilityLabel("Marble Color").accessibilityValue(Text(Tint.name(hue)))
    }
}

/// 72 ticks round the colour circle with a white needle: Paul's Light dial, bent into a ring. Blue sits at the top; the marble in the middle takes it back there.
struct ColorRing: View {
    @Binding var hue: Double
    private var turn: Double { (hue - Tint.blue + 360).truncatingRemainder(dividingBy: 360) }
    private static let ticks: [Color] = (0..<72).map { Tint.color(Tint.shades((Tint.blue + Double($0) * 5).truncatingRemainder(dividingBy: 360)).light) }

    private func pick(_ h: Double) { var x = (h.truncatingRemainder(dividingBy: 360) + 360).truncatingRemainder(dividingBy: 360); if abs(x - Tint.blue) < 3 { x = Tint.blue }; hue = x }
    var body: some View {
        GeometryReader { g in
            let r = g.size.width / 2, s = Tint.shades(hue), light = Tint.color(s.light), dark = Tint.color(s.dark)
            ZStack {
                Circle().fill(RadialGradient(colors: [.black.opacity(0.7), .clear], center: .center, startRadius: r * 0.7, endRadius: r * 1.05))
                Canvas { c, size in
                    let m = CGPoint(x: size.width / 2, y: size.height / 2)
                    func line(_ a: Double, _ from: Double, _ to: Double, _ w: Double, _ color: Color) {
                        let x = sin(a), y = -cos(a); var p = Path(); p.move(to: CGPoint(x: m.x + x * from * r, y: m.y + y * from * r)); p.addLine(to: CGPoint(x: m.x + x * to * r, y: m.y + y * to * r))
                        c.stroke(p, with: .color(color), style: StrokeStyle(lineWidth: w, lineCap: .round))
                    }
                    for i in 0..<72 { line(Double(i) * .pi / 36, 0.78, i % 6 == 0 ? 0.94 : 0.90, 3.2, ColorRing.ticks[i]) }
                    line(turn * .pi / 180, 0.68, 0.98, 9, .black); line(turn * .pi / 180, 0.68, 0.98, 4, .white)
                }
                .contentShape(.circle)
                .gesture(DragGesture(minimumDistance: 0).onChanged { v in let x = v.location.x - r, y = v.location.y - r; if x * x + y * y > r * r * 0.12 { pick(Tint.blue + atan2(x, -y) * 180 / .pi) } })
                .accessibilityElement().accessibilityLabel("Marble Color").accessibilityValue(Text(Tint.name(hue))).accessibilityAdjustableAction { pick(hue + ($0 == .increment ? 15 : -15)) }
                Button { pick(Tint.blue) } label: {
                    Circle().fill(RadialGradient(colors: [light, dark], center: UnitPoint(x: 0.4, y: 0.36), startRadius: 0, endRadius: r * 0.28))
                        .overlay(alignment: .topLeading) { Circle().fill(.white).frame(width: r * 0.05).offset(x: r * 0.08, y: r * 0.065) }
                        .frame(width: r * 0.28, height: r * 0.28).shadow(color: light, radius: 13).frame(width: max(44, r * 0.6), height: max(44, r * 0.6)).contentShape(.circle)
                }
                .buttonStyle(.plain).accessibilityLabel("Back to Blue")
            }
        }
        .aspectRatio(1, contentMode: .fit).sensoryFeedback(.selection, trigger: Int((turn / 5).rounded()))
    }
}

# Changelog

## Studio, not released: the hand (2026-12-29)
- Hold: the marble sticks to the finger, right where it was touched. Let go: it drops straight down. Tap: it bounces. Flick: up the screen throws it away from you, down brings it back.
- Gravity is the same everywhere in the box; nothing drifts, no random kicks. Touches match the marble's drawn surface.
- While you hold it, the hand slowly reaches to the hoop's distance. The hoop glows when a drop would go through. Rings of light on the floor show where the marble and the hoop are.
- The marble is no longer lifted out in front of the glass.

## 1.2.0 (2026-12-29): hoops
- The box is much deeper, the marble a little smaller, and the controls sit in a strip below the tank.
- Game mode, a switch in the lower left. A rigid glass hoop stands square to the back wall or any of the four sides. Clean through it, from either side, is two points; the count starts again when the page is loaded. In the game the marble has weight, and the harder it is flicked the farther in it flies.
- A score holds time for a moment, the glass breaks, the room dims, the points hang in the jelly as a hologram, and the next hoop pops in on another wall. Pops push the jelly.
- With the switch off there is only the jelly and the marble, in the same box.
- The colour dial and the switch look like real instruments.

## 1.1.1 (2026-12-29)
- The first hint is no longer oversized in wide windows.

## 1.1.0 (2026-12-29)
- Change the marble's colour: the bead in the corner opens a ring of ticks. The room stays blue; the marble, its glow and its wake take the colour. It is remembered.
- Turn the box all the way round, in both directions: drag with two fingers, or drag outside the tank, right-drag, or Shift and the arrow keys. One finger stays the hand, from any angle. Double tap with two fingers, or double click, to face the front again. The hand lifts the marble out towards you through whichever side you look, and a box tipped far over drops it to the lowest side.
- The jelly is a true 3D fluid with solid, rounded walls. It stretches and slowly comes back.
- The wake closes behind the marble in two bright lines, in three dimensions.
- No more sharp lines at the borders. Drifting specks have real depth.
- The front glass is solid from inside: a thrown marble bounces off it.
- New quiet sounds: leaving the jelly, falling back in, the back wall. Hard corner hits no longer distort.
- Runs lighter: fewer pixels in the big picture stage, the lettering is no longer copied to the chip once it has faded, no frame is dropped because a finished one was reported late, and on fast screens the jelly still steps 60 times a second.
- On slower phones it simplifies itself before it stutters. The WebGL fallback does not turn.

## 1.0.0 (2026-12-28)
- The marble rests at the bottom of the jelly. Hold it to lift it out, let go to throw it. It keeps bouncing.
- A finger elsewhere pushes, pulls and hits it like a hand.
- WebGPU fluid and particles, with a WebGL fallback. Dithered CRT picture in ultramarine.
- Synthesised glass sounds that follow how hard each hit is. Short vibrations on phones whose browser allows them.

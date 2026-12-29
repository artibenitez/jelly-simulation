# Changelog

## Prototype, not released: hoops (2026-12-29)
- Game mode, a switch in the lower left. A rigid glass hoop hangs in a deeper box, on the back wall or any of the four sides. Through it from above is two points; the count starts again when the page is loaded.
- A score holds time for a moment, the glass breaks, the room dims, the points hang in the jelly as a hologram, and the next hoop pops in on another wall. Pops push the jelly.
- With the switch off, the box, the marble and the jelly are as they were.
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

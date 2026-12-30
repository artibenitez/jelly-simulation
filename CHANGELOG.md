# Changelog

## 2.0.2 (2026-12-30)
- With the phone on its side the clock steps back during 3, 2, 1, so the figures no longer stand on it.

## 2.0.1 (2026-12-30)
- GRAB, SPIN and FLICK stand in the dark between the big figure and the marble, larger, and touch neither on any screen; where there is no room the figure is smaller.
- In the dark garden only the marble breathes. The crown and its lamp begin to ask once the light is there.
- After a quiet hold the marble you let go frightens only the koi right beside its way; a flick scatters them as before. Its flight is the same.
- In the dark the koi sleep each in a place of its own, no longer in a heap.

## 2.0.0, the garden (2026-12-30)
- One room, a garden and a game: the crown starts and ends the gauntlet on the spot, the jewel opens the color wheel over it. The marble is there in both. (A box that turned to show three sides was tried in the studio and taken out, with the words "Play 30 seconds"; the lamp and the crown on the switch breathe until a first round has been played.)
- The garden: fourteen koi, each with a boldness of its own. A slow finger or soft taps call them, a hard flick drives the near ones off, and so does the marble flying hard past them. A finger leaves no trace on the water and makes no sound. The marble answers a finger by the same rules as in the gauntlet: a tap anywhere brings it back; on its way back it frightens nobody. It opens almost dark, the koi asleep; the first touch brings the light, with a sound of its own.
- Light: sunbeams between lily pads, from one map of the surface. The pads are bodies: they float, drift, and tip under the marble, with a wet slap. They change no fair throw.
- The gauntlet has five koi, still noticing nothing. Behind the wheel a round stands still, and it goes on after it. GRAB, SPIN, FLICK come with 3, 2, 1.
- New words and buttons for VoiceOver. A new picture for messages (preview-2.jpg).

## 1.6.3, for Safari 26 (2026-12-29)
- Over the plain marble: kinder words, and the reason in small print.
- For Safari on iOS 26: no override constants, no names that start with an underscore; errors of the graphics chip are heard there too, and #check tells which line of which program was refused.
- The score screen: the ball beside the ring is gone.

## 1.6.2, never black (2026-12-29)
- No more black screen: a phone that is slow to start shows how far it is, one that refuses gets the plain marble and is told why, and `#check` at the end of the address shows every step (seen black on an iPhone 16).

## 1.6.1, a crown (2026-12-29)
- A crown on the game switch; the switch and the color jewel are a quarter larger.

## 1.6.0, harder, faster, louder (2026-12-29)
- A stronger arm, about twice the old one at full load; a full throw leaves a white hot thread. One exact law of drag and weight for every throw.
- A tap pulls the marble back to the glass in about a quarter of a second, by a real force through the fluid.
- The gauntlet: still hoops for ten seconds, then they set off, cross the room, and circle in depth. The marble bounces off a moving rim by the rim's own speed.
- 3, 2, 1 before the clock starts, and a song of our own, thirty seconds long: John's, with Ringo's build up, Paul's answer and a machine groove at the end.
- Spin shows on the marble alone, a spiral that turns the way it spins.
- Cleaned: leftovers of topspin and backspin, dead code, eleven retired tools.
- The end screen fits any window; the address stands at the bottom middle.

## 1.5.0, The Koi Gauntlet (2026-12-29)
- A new name, and a game: the switch starts thirty seconds to score as high as you can. SIMULATION INITIATED types itself on, the room dims behind it, and the clock counts down to the hundredth in big figures on the back wall, red and pulsing from five. A throw in the air at zero still counts. The page opens as the quiet toy.
- The end screen, made to be screenshot: score, best, Play again, Send to a friend (a text message, already written, with the score and the link; you pick the friend and send it). Nothing is collected; the best score stays on the device.
- Shooter hands: nothing touches the marble in flight. A still finger anywhere calls it back to the glass. Every flick throws, also from beside the marble, after circling it, and when the finger rests a moment before it lifts.
- The box is a fifth shallower. Hoops get smaller from halfway and drift in the last ten seconds; the glow that says a throw would score knows it. The next hoop comes sooner.
- The first visit: the name over the room, GRAB SPIN FLICK, and a switch whose lamp breathes beside "Play 30 seconds" until a round has been played.
- A koi swims under the score on the end screen. A picture for text messages (preview.jpg).
- A new hoop: eight glass blocks, turning slowly, that close into a whole ring when a throw would score.

## 1.4.1, real koi (2026-12-29)
- The koi have the carp's shape announced in 1.4.0; by a mistake that release still drew the old one.
- Eight coats after real varieties, painted scale by scale: large on the shoulder, small towards the tail, a pored side line, bare heads, red that is soft in front and sharp behind. Two of a kind differ.
- Calmer eyes: a quarter smaller, dark, with a quiet rim in place of the bright ring.

## 1.4.0, the window, the deep box and the koi (2026-12-29)
- A very deep box, four times its shorter side. Hoops float free and always face you, at any distance, in phrases from near to far. Throws are twice as strong. The hoop glows when letting go would score.
- Koi, as small holograms, on a shape made with Higgsfield's text to 3D (tools/koi.glb), with our own coats and swimming: four coats, some marked in the marble's colour. They swim about, in and out through the walls, and know nothing of the marble; where it goes through one, its picture goes plainly out of focus and comes back. New ones come in past the camera. They make no sound.
- Spin: circle the held marble. The force and the braking are those of a ball spinning in thick fluid (sources in the band's notes): a slow throw bends more, every curve runs out by itself, the glass takes some of the spin. No spin, no curve. A hoop scored with spin is worth 3 and sounds it.
- The switch shows a ring that faces you.
- Turning the box is gone: the view is a window. While the marble is held, no other finger or palm counts.
- The clock of the whole world runs 1.3 times as fast. Weight, thickness and paths are the same, only sooner. The score clears as the next hoop comes.
- The dirt, by Paul: small grid, contour lines, dust and crosses; fast throws leave ghosts, a full ring flares. (A worn, lit hall was tried and sent home: the room is dark and no real place.)
- The tube, by George, after John's reading: finer dots, a three-stripe mask, a beam that widens where it is bright, halation, colours that part a little in the corners, a little dust on the glass. The screen is flat.
- The flash of a score no longer drowns the ring.

## 1.3.0, hold, aim, throw (2026-12-29)
- The motion is rebuilt from six plain rules; they are written at the top of `src/40-physics.js` and tested by `tools/hands.mjs`.
- Hold: the finger is a magnet on the glass, and a ring of light round the marble fills with power. Let go: it flies along your line of sight to what you point at, straight on the screen. A flick turns the throw. Tap: a poke, it bounces away from the spot you touched.
- One thick fluid and one light weight, the same in every direction, everywhere in the box, with or without hoops. No random kicks. Slow hits do not bounce, as in real thick fluid.
- Touches match the marble's drawn surface.
- Hoops that face you are smaller, flat ones wider. Rings of light on the floor show where the marble and the hoop are.
- The arena fills the screen, whatever its shape. Its depth is always 1.81 times its shorter side, and width, height and depth zoom together.
- Smaller marble, slightly smaller hoops, more room.
- John: every hold beats a tap, each notch of the ring is one even step, fast throws feel the fluid more, walls give back less, a tap off the floor hops higher.
- Paul: hoops that face you shrink with depth, the charge ticks climb a scale, no wall loses its turn. Hoops lying flat come less often; the ones on the back wall hang nearer and below the eye, so that you see into them.
- George: whole squares on every wall, meeting in the corners, and a quiet line around the back wall.
- Ringo: the power ring opens around a finger, taps and flicks are the same on every screen, turning the phone while holding is safe, a hoop stays when the window changes shape, and the strip between the buttons turns the box.

## 1.2.0 (2026-12-29): hoops
- The box is much deeper, the marble a little smaller, and the controls sit in a strip below the tank.
- Game mode, a switch in the lower left. A rigid glass hoop stands square to the back wall or any of the four sides. Clean through it, from either side, is two points; the count starts again when the page is loaded. In the game the marble has weight, and the harder it is flicked the farther in it flies.
- A score holds time for a moment, the glass breaks, the room dims, the points hang in the fluid as a hologram, and the next hoop pops in on another wall. Pops push the fluid.
- With the switch off there is only the fluid and the marble, in the same box.
- The colour dial and the switch look like real instruments.

## 1.1.1 (2026-12-29)
- The first hint is no longer oversized in wide windows.

## 1.1.0 (2026-12-29)
- Change the marble's colour: the bead in the corner opens a ring of ticks. The room stays blue; the marble, its glow and its wake take the colour. It is remembered.
- Turn the box all the way round, in both directions: drag with two fingers, or drag outside the tank, right-drag, or Shift and the arrow keys. One finger stays the hand, from any angle. Double tap with two fingers, or double click, to face the front again. The hand lifts the marble out towards you through whichever side you look, and a box tipped far over drops it to the lowest side.
- The fluid is a true 3D fluid with solid, rounded walls. It stretches and slowly comes back.
- The wake closes behind the marble in two bright lines, in three dimensions.
- No more sharp lines at the borders. Drifting specks have real depth.
- The front glass is solid from inside: a thrown marble bounces off it.
- New quiet sounds: leaving the fluid, falling back in, the back wall. Hard corner hits no longer distort.
- Runs lighter: fewer pixels in the big picture stage, the lettering is no longer copied to the chip once it has faded, no frame is dropped because a finished one was reported late, and on fast screens the fluid still steps 60 times a second.
- On slower phones it simplifies itself before it stutters. The WebGL fallback does not turn.

## 1.0.0 (2026-12-28)
- The marble rests at the bottom of the fluid. Hold it to lift it out, let go to throw it. It keeps bouncing.
- A finger elsewhere pushes, pulls and hits it like a hand.
- WebGPU fluid and particles, with a WebGL fallback. Dithered CRT picture in ultramarine.
- Synthesised glass sounds that follow how hard each hit is. Short vibrations on phones whose browser allows them.

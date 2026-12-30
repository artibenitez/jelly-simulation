# The Koi Gauntlet

Thirty seconds. One glass marble. A dark tank of glowing fluid, hoops that float at any distance, and hologram koi that pay you no mind.

Flick to throw. Hold a finger still to call the marble back, circle it for spin, let go to throw it in a curve. A hoop is worth two points, three with spin. The switch in the lower left starts the clock; the jewel in the corner changes the color. When time is up, text your score to a friend.

Play: https://artibenitez.github.io/jelly-simulation/

## How it is made
- `src/` is the source, `build.py` joins it into `index.html`, the one file the site serves. No dependencies.
- It draws with WebGPU where the browser has it and falls back to WebGL. Add `#webgl` to the address to force the fallback.
- `tools/` plays the toy in a headless browser (Python, Playwright, Pillow) and saves pictures.

## How it changes
- `main` is always what people play. Work happens on a branch and is merged once it has been tried.
- Edit `src/`, run `python3 build.py`, commit both. Never edit `index.html` by hand.
- Every release gets a line in `CHANGELOG.md` and a version tag.

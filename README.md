# Jelly simulation

A glass marble in a tank of glowing jelly. Hold it to gather strength, aim, let go to throw. Tap it and it bounces away from your finger. The jewel in the corner changes the colour. The switch in the lower left adds hoops, two points each, three with spin: circle the marble while you hold it. Hologram koi swim through it all; their shape was made with Higgsfield's text to 3D, the rest of them is ours. Sound on.

Play: https://artibenitez.github.io/jelly-simulation/

## How it is made
- `src/` is the source, `build.py` joins it into `index.html`, the one file the site serves. No dependencies.
- It draws with WebGPU where the browser has it and falls back to WebGL. Add `#webgl` to the address to force the fallback.
- `tools/` plays the toy in a headless browser (Python, Playwright, Pillow) and saves pictures.

## How it changes
- `main` is always what people play. Work happens on a branch and is merged once it has been tried.
- Edit `src/`, run `python3 build.py`, commit both. Never edit `index.html` by hand.
- Every release gets a line in `CHANGELOG.md` and a version tag.

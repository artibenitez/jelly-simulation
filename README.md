# Jelly simulation

A glass marble in a tank of glowing jelly. Hold it to lift it out, throw it, push it around. Two fingers turn the box; the jewel in the corner changes the colour. The switch in the lower left adds hoops: flick harder to throw deeper, two points each. Sound on.

Play: https://artibenitez.github.io/jelly-simulation/

## How it is made
- `src/` is the source, `build.py` joins it into `index.html`, the one file the site serves. No dependencies.
- It draws with WebGPU where the browser has it and falls back to WebGL. Add `#webgl` to the address to force the fallback.
- `tools/` plays the toy in a headless browser (Python, Playwright, Pillow) and saves pictures.

## How it changes
- `main` is always what people play. Work happens on a branch and is merged once it has been tried.
- Edit `src/`, run `python3 build.py`, commit both. Never edit `index.html` by hand.
- Every release gets a line in `CHANGELOG.md` and a version tag.

# The Koi Gauntlet

A dark glass box with three sides. In front, a garden: hologram koi, nothing to do. The crown turns the box to the gauntlet: thirty seconds, one glass marble, hoops that float at any distance, and a few koi that pay you no mind. The jewel turns it to the color wheel.

Flick to throw. Hold a finger still to call the marble back, circle it for spin, let go to throw it in a curve. A hoop is worth two points, three with spin. The crown in the lower left starts a round and takes you back to the garden; Escape does too. The wheel can be opened in the middle of a round: everything stands until you are back. When time is up, text your score to a friend.

Play: https://artibenitez.github.io/koi-gauntlet/

## How it is made
- `src/` is the source, `build.py` joins it into `index.html`, the one file the site serves. No dependencies.
- It draws with WebGPU where the browser has it and falls back to WebGL, where there is one side only, with the marble and no game. Add `#webgl` to the address to force the fallback.
- `tools/` holds the checks and the makers. Run the checks before a release:
  - `node tools/hands.mjs`, `feel`, `court`, `gauntlet`, `koi`, `round`, `pace`, `rhythm`, `sure`: hands, physics, hoops, fish, the round, slow phones. `thirty.mjs` plays whole rounds as a beginner and as a practised player.
  - `python3 tools/share.py OUT`, `check.py`, `gpulife.py`, `boot.py`: the page itself, in a headless browser (Playwright, Pillow). `prof.py`, `fluid3d_test.py`: the graphics chip and the fluid.
  - `cheer.py`, `arm.py`, `sound.py`, `tune.py`: the sounds, rendered and measured.
  - Makers: `koimesh.py` packs `koi.glb` into the page, `preview.py` takes the picture for messages.

## How it changes
- `main` is always what people play. Work happens on a branch and is merged once it has been tried.
- Edit `src/`, run `python3 build.py`, commit both. Never edit `index.html` by hand.
- Every release gets a line in `CHANGELOG.md` and a version tag.

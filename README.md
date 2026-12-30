# The Koi Gauntlet

A dark glass box full of thick fluid, one glass marble, and hologram koi under lily pads. As a garden there is nothing to do: it opens almost dark, and the first touch brings the light. A finger resting on the water calls the curious koi, a hard flick drives them off; the marble can be thrown there too. The crown starts the gauntlet in the same room: thirty seconds, hoops that float at any distance, fewer koi, and they pay you no mind. The jewel opens the color wheel over it all.

Flick to throw. In the gauntlet, hold a finger still anywhere to call the marble back; in the garden, touch the marble itself. Circle it for spin, let go to throw it in a curve. A hoop is worth two points, three with spin. The crown in the lower left starts a round and ends it; Escape does too. The wheel can be opened in the middle of a round: everything stands until it closes. When time is up, text your score to a friend.

Play: https://artibenitez.github.io/koi-gauntlet/

## How it is made
- `src/` is the source, `build.py` joins it into `index.html`, the one file the site serves. No dependencies.
- It draws with WebGPU where the browser has it and falls back to WebGL, where there is only the marble: no koi, no game. Add `#webgl` to the address to force the fallback.
- `tools/` holds the checks and the makers. Run the checks before a release:
  - `node tools/hands.mjs`, `feel`, `court`, `gauntlet`, `koi`, `garden`, `stir`, `lily`, `round`, `pace`, `rhythm`, `sure`: hands, physics, hoops, fish, the round, slow phones. `thirty.mjs` plays whole rounds as a beginner and as a practised player.
  - `python3 tools/flow.py`: every button in every part of a round, and what a newcomer meets. `share.py OUT`, `check.py`, `gpulife.py`, `boot.py`: the page itself, in a headless browser (Playwright, Pillow). `prof.py`, `fluid3d_test.py`: the graphics chip and the fluid.
  - `cheer.py`, `arm.py`, `sound.py`, `tune.py`: the sounds, rendered and measured.
  - Makers: `koimesh.py` packs `koi.glb` into the page, `preview.py` takes the picture for messages.

## How it changes
- `main` is always what people play. Work happens on a branch and is merged once it has been tried.
- Edit `src/`, run `python3 build.py`, commit both. Never edit `index.html` by hand.
- Every release gets a line in `CHANGELOG.md` and a version tag.

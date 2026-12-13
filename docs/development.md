# Working on The Scratch

Run commands from the repository root with a recent Node.js release. Open the built HTML directly in a desktop browser.

## Source map

| File | What to change |
| --- | --- |
| [world.js](../src/world.js) | Room layouts, moving platforms, hints and how the final climb uses fall history |
| [physics.js](../src/physics.js) | The fixed 120 Hz simulation, jump buffer, dash, collision and cursor attacks |
| [main.js](../src/main.js) | Keyboard and pointer input, checkpoints, ghosts and game states |
| [draw.js](../src/draw.js) | Scene composition, menus, effects and HUD |
| [art.js](../src/art.js) | Pixel sprites and the contents of the windows |
| [scenery.js](../src/scenery.js) | The train, underwater hall and sunrise |
| [music.js](../src/music.js) | Web Audio instruments, reactive score, rain and sound effects |
| [frame.html](../src/frame.html) | Standalone document and canvas |

Press the backtick key during play to show collision lines, position, velocity and the tick counter. Rooms use top-left coordinates. A player’s position is the point between their feet. A platform is a one-way line whose height can change along its width.

## Checks before a commit

```sh
node tests/route.cjs
node tests/check.cjs
node build.cjs
```

The route driver feeds timed inputs into the same simulation the game uses. The checks exercise all eight rooms, the boss phases, the optional page, scratch replacement, dash refills and histories of up to 1,000 falls. When changing room geometry, review [the input routes](../tests/route.cjs) alongside the layout.

The build reads [assets/city.png](../assets/city.png) and embeds everything into the root HTML. Optional files named `rail.png`, `deep.png` and `dawn.png` in that folder override the procedural settings. The repository check rebuilds the game and compares it to the committed file.

## Browser checks

```sh
node build.cjs --preview
node tests/browser.cjs
```

Open the resulting `test.html` in a separate browser profile. It uses a dedicated test save. In a developer console, evaluate the contents of `tests/play.js` inside parentheses and invoke the returned function. Expect eleven room results, eleven best times and a deathless finish. The script temporarily disables saves.

For the persistence test, invoke [tests/persistence.js](../tests/persistence.js) the same way and await its result. It writes a test checkpoint. Reload, press Enter, then evaluate `[state.n, state.marks.length, data.run.history.length]`. Expect `[1, 1, 1]` because room numbers start at zero.

The game tries IndexedDB, then local storage. Restricted browser profiles may allow only session play. The persistence test requires IndexedDB. Ghost capture stops at three minutes per attempt.

# The Scratch

![The Scratch title screen, with a tiny red-scarfed creature standing on a crack above Mumbai at night](docs/images/title.png)

Mumbai, 2:43 AM. You're moving to a new computer. On a page you left off your sitemap, you find a little creature who's been living there for years.

**Get him home.** Jump between windows, ride a waveform and dodge the cursor as it tidies up your desktop.

## Play

Download [index.html](index.html) using **Download raw file** on GitHub. Open it in a desktop browser and press **Enter**. That's the whole game, including the music. You can play offline.

## Every attempt leaves a mark

Miss a jump after dashing and your last dash turns into a golden ledge. Land on it to get your dash back. You can keep three ledges in a room. When the oldest starts flickering, your next scratch will replace it.

![A failed dash in Keepsake leaves a golden ledge behind as the photo windows move](docs/images/keepsake.gif)

Watch the gold line above the middle of the screen. The photos move. The scratch stays on the glass.

There are eight rooms and a three-phase fight with your cursor. Every room has a route you can clear without falling. Finish a run to unlock room select and race your fastest clean attempts.

| Trove · Jump from the crest | TARDIS · Switch desktops midair |
| --- | --- |
| ![The player on a waveform aboard a midnight train](docs/images/trove.png) | ![An underwater desktop with solid and ghosted windows](docs/images/tardis.png) |

## Controls

| Key | Action |
| --- | --- |
| ← → or A D | Run |
| Space or W | Jump. Hold for height. |
| X or Shift | Dash. Aim with the arrow keys. |
| Z | Swap desktops in TARDIS |
| Hold V | Pass through your scratches and echoes |
| Hold C | Clear your scratches in this room |
| R | Retry and record a fall |
| Esc | Pause, see controls or resume |
| T while paused | Return to the title screen |
| G / M | Toggle the ghost / sound |

Your checkpoint, fall history and personal bests stay in your browser. Use the same browser profile and file location to resume with **Enter**. Press **N** on the title screen to start over. **L** opens room select after your first finish.

## Where it came from

I scratched my MacBook while trying to clean it. For days, every time I opened it, that was the first thing I saw. Eventually I wrote about how the little imperfections in the things we use make them feel like ours.

That left me with a question. What if a scratch was the one thing on the screen you could count on?

## Build and test

The game runs on Canvas 2D and Web Audio. The simulation runs at 120 ticks per second on a 640 × 360 canvas. The build uses Node.js built-ins, with no package installation.

```sh
node build.cjs
node tests/route.cjs
node tests/check.cjs
```

Edit the files in [src](src), then rebuild and include the updated `index.html` in your commit. See the [development guide](docs/development.md) for the room layouts, test driver and save checks.

Made by **NoobScience**. The Mumbai skyline was created with invideo. The other backdrops, sprites and soundtrack are drawn or synthesized in the browser.

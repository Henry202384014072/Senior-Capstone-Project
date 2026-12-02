# Neon Breakout

A small neon brick-breaker with **one or two balls**, **three covers**, **three difficulties**, **four block layouts** and **four color themes**. It is built from scratch with HTML, CSS and JavaScript: one file, no libraries, no image or audio assets, no build step, and it runs offline.

![Two balls in play](screenshot.png)

## My inspiration

My inspiration comes from the classic arcade brick-breakers — *Breakout* and *Arkanoid*. I like that the rules fit into one sentence: keep the ball in play and clear every brick. There is no long tutorial and no complicated menu; the fun comes from angle, timing and a little luck.

For this class 10 project I wanted to rebuild that simple loop for the browser, but with the kind of options an old arcade cabinet offered: pick your cabinet art (the cover), pick a difficulty, and pick the pattern of bricks you want to clear. I also wanted to show that a finished, playable game does not need a big engine or a build tool — just the web technologies we learned in class.

The "neon arcade" style is inspired by synthwave posters and old arcade cabinets. The single-file design comes from a practical goal: I wanted to be able to send the game to a friend as one file and have it work immediately, even without internet. The ball trails, particle effects and generated sound effects are small details that make it feel complete without adding any dependencies.

## How to play

| Action | Control |
| --- | --- |
| Move the paddle | Mouse, touch, `←` `→` or `A` / `D` |
| Choose one or two balls | `Balls` switch in the toolbar |
| Choose difficulty | `Easy` / `Normal` / `Hard` |
| Choose a cover | `Classic` / `Poster` / `Arcade` |
| Choose a block layout | `Wall` / `Pyramid` / `Heart` / `Diamond` |
| Launch the ball(s) | `Space` or click / tap the board |
| Pause and resume | `P` or `Esc` |
| Restart | `R` |
| Change the color theme | The four swatches in the toolbar |
| Sound on / off | `M` or the SFX button |

The toolbar is live. Changing the ball count or difficulty takes effect immediately; the cover and color theme change instantly; a new block layout is used from the next level if a run is already in progress.

Every brick is worth 10 points, and clearing a level adds a 250-point bonus. The balls get a little faster each level.

There are no spare lives. If **any active ball** falls below the paddle, the run ends immediately: press **PLAY AGAIN**, `Space` or `R` to start again from level 1. Your best score is saved in the browser.

## Covers

Three different title screens can be selected with the `Cover` switch:

- **Classic** — the centred neon title with the blurred wall of bricks behind it.
- **Poster** — a left-aligned title with a glowing ball and a thin orbit ring on the right.
- **Arcade** — a monospace title, scanlines and a stronger CRT-arcade feel.

Every cover uses the colors of the current theme, so there are twelve combinations.

![The three covers](covers.png)

From top to bottom: **Classic**, **Poster**, **Arcade**.

## Difficulty

| Difficulty | Paddle width | Base ball speed | Speed added per level |
| --- | --- | --- | --- |
| Easy | 170 px | 5.6 | +0.40 |
| Normal | 132 px | 6.3 | +0.55 |
| Hard | 104 px | 7.2 | +0.70 |

Difficulty changes the paddle size and the ball speed immediately, so it can be used as a handicap during a run as well as a choice before starting. The maximum ball speed also rises with difficulty.

## Block layouts

The bricks can be arranged in four patterns:

- **Wall** — the full 10 × 5 rectangle (50 bricks).
- **Pyramid** — rows of 2, 4, 6, 8 and 10 bricks (30 bricks).
- **Heart** — two top lobes, full middle rows and a narrow point (38 bricks).
- **Diamond** — rows of 4, 8, 10, 8 and 4 bricks (34 bricks).

Choosing a new layout in the menu rebuilds the board immediately. During a run, the current board is kept and the new layout starts on the next level.

![The four block layouts](shapes.png)

Top left to bottom right: **Wall**, **Pyramid**, **Heart**, **Diamond**.

## Color themes

Four palettes are included: **Neon**, **Sunset**, **Aurora** and **Candy**. Every theme changes the title screen, the page glow, the bricks, the paddle and the ball colors. Click a swatch in the toolbar to switch; the choice is remembered for next time.

![The four color themes](themes.png)

From top left to bottom right: **Neon**, **Sunset**, **Aurora**, **Candy**.

## Features

- One or two balls, switchable before or during a run
- Three covers, three difficulties and four block layouts
- Four switchable color themes stored in `localStorage`
- One mistake ends the run; restart from level 1 with **PLAY AGAIN** or `R`
- Canvas 2D rendering with a neon glow, ball trails and particle effects
- Angle-based paddle bounces and sub-stepped collision detection
- Endless levels with increasing ball speed
- Mouse, touch and keyboard controls
- Sound effects generated with the Web Audio API — no audio files
- High score saved in the browser
- Pause, restart, reduced-motion support and a responsive layout
- Completely offline, with no external requests

## Complete code

The complete, runnable source code is attached in this folder as [`index.html`](index.html). Everything is in that one file:

- the page structure, HUD, toolbar and overlays (HTML),
- the neon theme, cover designs and responsive layout (CSS),
- the game setup, option tables, layout patterns, physics, rendering, input handling and main loop (JavaScript).

There are no hidden files, generated bundles or third-party libraries — opening `index.html` in a text editor shows the whole project.

## Project files

```
.
├── index.html      # the complete game (HTML + CSS + JavaScript)
├── README.md       # this introduction
├── screenshot.png  # two balls in play
├── covers.png      # the three cover styles
├── shapes.png      # the four block layouts
└── themes.png      # the four color themes
```

## Run the game

Double-click `index.html`, or serve the folder locally:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/> in a browser.

## A few implementation notes

- The game draws to a fixed 900 × 600 canvas that scales with CSS, so the layout stays the same on different screens.
- The ball list, paddle size, ball speeds and brick pattern are all driven by the toolbar options; no restart is needed to change the ball count or difficulty.
- The ball moves in small sub-steps so it cannot pass through a brick at high speed.
- Brick collisions find the closest point on the brick and reflect the ball around the surface normal.
- The block layouts are stored as five rows of ten characters; only the `#` cells become bricks.
- Themes are a table of color values applied to CSS variables and to the canvas drawing, so switching a theme is instant.
- A small state machine handles the `menu`, `playing`, `paused` and `over` states.

Built by Henry, 2026.

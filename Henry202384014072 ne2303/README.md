# Neon Breakout

A small neon brick-breaker with **one or two balls**, **three covers**, **three difficulties**, **four block layouts** and **four color themes**. It is built from scratch with HTML, CSS and JavaScript: no libraries, no image or audio assets, no build step, and it runs offline.

The JavaScript is now split into small, focused classes under `src/` and wired together in `src/main.js`. The game is still opened by double-clicking `index.html`.

![Two balls in play](screenshot.png)

## My inspiration

My inspiration comes from the classic arcade brick-breakers — *Breakout* and *Arkanoid*. I like that the rules fit into one sentence: keep the ball in play and clear every brick. There is no long tutorial and no complicated menu; the fun comes from angle, timing and a little luck.

For this class 10 project I wanted to rebuild that simple loop for the browser, but with the kind of options an old arcade cabinet offered: pick your cabinet art (the cover), pick a difficulty, and pick the pattern of bricks you want to clear. I also wanted to show that a finished, playable game does not need a big engine or a build tool — just the web technologies we learned in class.

The "neon arcade" style is inspired by synthwave posters and old arcade cabinets. The no-build design comes from a practical goal: I wanted to be able to send the game to a friend as a folder and have it work immediately, even without internet. The code is modular, but it still has no dependencies and no bundler.

## Architecture and SOLID

The refactor separates the game into small classes with explicit responsibilities:

| Layer | Files | Responsibility |
| --- | --- | --- |
| Entry | `index.html`, `src/main.js` | Page shell and composition root |
| Core | `src/core/Namespace.js` | Shared namespace, utilities and storage keys |
| Configuration / strategies | `src/config/Themes.js`, `src/config/Difficulties.js`, `src/config/Layouts.js` | Themes, difficulties and block-layout strategies |
| Services | `src/services/StorageService.js`, `src/services/AudioService.js` | Persistence and sound abstractions with concrete implementations |
| Entities | `src/entities/Entities.js` | `Entity`, `Ball`, `Paddle`, `Brick`, `Particle` |
| Views | `src/ui/Hud.js`, `src/render/CanvasRenderer.js` | DOM chrome and canvas rendering |
| Game | `src/game/Game.js` | Rules, collisions, scoring and state transitions |

### How the SOLID principles are applied

| Principle | Application in this project |
| --- | --- |
| **S — Single Responsibility** | `Game` owns rules and state transitions; `CanvasRenderer` only draws; `Hud` only touches DOM; `StorageService` only persists; `AudioService` only produces sound; each layout strategy only supplies one brick pattern. |
| **O — Open/Closed** | A new block layout is a new `AbstractLayoutStrategy` subclass plus one registry entry. A new theme or difficulty is a configuration entry. `Game` does not need an if/else chain for these variations. |
| **L — Liskov Substitution** | `WallLayout`, `PyramidLayout`, `HeartLayout` and `DiamondLayout` all return a valid 5 × 10 pattern and can replace each other. `LocalStorageAdapter` and `MemoryStorage` obey the same `AbstractStorage` contract; `WebAudioService` and `SilentAudioService` obey the same audio contract. |
| **I — Interface Segregation** | The abstractions are small: storage has only `get`/`set`; audio has only `beep`/mute; layout has only `getPattern`. |
| **D — Dependency Inversion** | `Game` receives `AbstractStorage`, `AbstractAudioService`, registries, `CanvasRenderer` and `Hud` through its constructor. Only `main.js` chooses concrete implementations. |

```mermaid
classDiagram
    class Game
    class AbstractStorage {
        <<abstract>>
        +get(key, fallback)
        +set(key, value)
    }
    class LocalStorageAdapter
    class MemoryStorage
    class AbstractAudioService {
        <<abstract>>
        +beep(freq, duration, type, volume)
        +setMuted(muted)
        +isMuted()
    }
    class WebAudioService
    class SilentAudioService
    class AbstractLayoutStrategy {
        <<abstract>>
        +getPattern()
    }
    class WallLayout
    class PyramidLayout
    class HeartLayout
    class DiamondLayout
    class LayoutRegistry
    class ThemeRegistry
    class DifficultyRegistry
    class CanvasRenderer
    class Hud

    Game --> AbstractStorage
    Game --> AbstractAudioService
    Game --> LayoutRegistry
    Game --> ThemeRegistry
    Game --> DifficultyRegistry
    Game --> CanvasRenderer
    Game --> Hud
    AbstractStorage <|-- LocalStorageAdapter
    AbstractStorage <|-- MemoryStorage
    AbstractAudioService <|-- WebAudioService
    AbstractAudioService <|-- SilentAudioService
    AbstractLayoutStrategy <|-- WallLayout
    AbstractLayoutStrategy <|-- PyramidLayout
    AbstractLayoutStrategy <|-- HeartLayout
    AbstractLayoutStrategy <|-- DiamondLayout
    LayoutRegistry o--> AbstractLayoutStrategy
```

The project uses classic `<script>` tags rather than ES modules on purpose: classic scripts work from `file://`, so the game still opens by double-clicking `index.html` without a server or build step. ES modules would require a local HTTP server because of browser CORS rules.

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

Each layout is a `LayoutStrategy` in `src/config/Layouts.js`, so adding a fifth pattern does not require editing `Game`, the renderer, the HUD or any existing layout.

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
- Modular SOLID architecture with injected storage, audio and layout strategies

## Complete code

The complete, runnable source is in this folder. `index.html` contains the page structure and CSS; the JavaScript is split into `src/`:

- `src/core/Namespace.js` — shared namespace and small utilities
- `src/config/Themes.js` — theme data and `ThemeRegistry`
- `src/config/Difficulties.js` — difficulty data and `DifficultyRegistry`
- `src/config/Layouts.js` — `AbstractLayoutStrategy` plus four layout strategies
- `src/services/StorageService.js` — `AbstractStorage`, `LocalStorageAdapter`, `MemoryStorage`
- `src/services/AudioService.js` — `AbstractAudioService`, `WebAudioService`, `SilentAudioService`
- `src/entities/Entities.js` — `Entity`, `Ball`, `Paddle`, `Brick`, `Particle`
- `src/ui/Hud.js` — DOM chrome, buttons, overlay and toast
- `src/render/CanvasRenderer.js` — all canvas drawing
- `src/game/Game.js` — game rules, collisions, scoring and state transitions
- `src/main.js` — composition root that chooses concrete implementations

There are no hidden files, generated bundles or third-party libraries. Opening `index.html` in a text editor shows the page shell; `src/` contains the behaviour.

## Project files

```
.
├── index.html                  # page structure + CSS; loads the scripts in src/
├── README.md                   # this introduction and architecture notes
├── screenshot.png              # two balls in play
├── covers.png                  # the three cover styles
├── shapes.png                  # the four block layouts
├── themes.png                  # the four color themes
└── src/
    ├── core/Namespace.js
    ├── config/Themes.js
    ├── config/Difficulties.js
    ├── config/Layouts.js
    ├── services/StorageService.js
    ├── services/AudioService.js
    ├── entities/Entities.js
    ├── ui/Hud.js
    ├── render/CanvasRenderer.js
    ├── game/Game.js
    └── main.js
```

## Run the game

Double-click `index.html`, or serve the folder locally:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000/>.

## A few implementation notes

- The game still uses one 900 × 600 canvas that scales with CSS, so the layout stays the same on different screens.
- `Game` is the use-case orchestrator. It receives its storage, audio, registries and views through its constructor; `main.js` is the only place that creates concrete implementations.
- `CanvasRenderer` is the only class that touches the 2D context. `Hud` is the only class that updates the score, overlay, toast and toolbar buttons.
- A new block layout is a subclass of `AbstractLayoutStrategy` plus one entry in `LAYOUT_REGISTRY`. A new theme or difficulty is an entry in its registry. This keeps `Game` closed for modification.
- `LocalStorageAdapter` and `MemoryStorage` implement the same storage contract, and `WebAudioService` / `SilentAudioService` implement the same audio contract. The game does not know which implementation it has.
- The ball list, paddle size, ball speeds and brick pattern are driven by the toolbar options; no restart is needed to change the ball count or difficulty.
- The ball moves in small sub-steps so it cannot pass through a brick at high speed.
- Brick collisions find the closest point on the brick and reflect the ball around the surface normal.
- The block layouts are stored as five rows of ten characters; only the `#` cells become bricks.
- Themes are objects applied to CSS variables and to canvas drawing, so switching a theme is instant.
- A small state machine handles the `menu`, `playing`, `paused` and `over` states.

Built by Henry, 2026.

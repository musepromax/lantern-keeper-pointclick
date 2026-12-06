# The Lantern Keeper

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/musepromax/lantern-keeper-pointclick/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/musepromax/lantern-keeper-pointclick/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

A complete original point-and-click adventure, built for the
[make.fun "Make the best point and click game" competition](https://make.fun/c/best-point-and-click-game-20261206-2000).

## The game

Dusk settles over Stonebridge village, and tonight is the Lantern Festival —
but all three lanterns stand dark. You are the young Lantern Keeper. Walk the
mountain village square, take a flask of lamp oil from the oil stall, oil each
wick and strike your flint to light it. Grandmother Mei remembers everything
you do: trade her your paper crane and she will trust you with the brass key
to the shrine lantern. Light all three lanterns and the festival begins.

- **A painted scene**: the whole village square is drawn in code — dusk sky,
  mountains, string lanterns, the shrine, the oil stall, fireflies.
- **Puzzles from the story**: oil, spark, gift, key — each step follows from
  the last, never by combining everything with everything.
- **An NPC with a memory**: Grandmother Mei's dialogue changes after every
  step you take.
- **Feel**: the keeper walks to what you click before he acts, the cursor
  tells you what answers back, and every sound is synthesized with WebAudio.
- **Win state**: all three lanterns lit, fireworks over the square, and a
  "Play again" button.

## How to play

- Click a glowing spot to walk there and look, talk, or take.
- Click an item in your satchel, then click a lantern (or Grandmother Mei) to
  use it. Keys `1`–`4` select an item, `Esc` puts it away, `M` mutes.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no assets to download — `game/` is plain
HTML, CSS-free canvas JavaScript, and every sound is synthesized.

## Layout

- `game/index.html` — the page; loads only files under `game/`
- `game/src/config.js` — constants: hotspots, items, layout
- `game/src/state.js` — the game's memory (inventory, flags, dialogue)
- `game/src/art.js` — painting the village, the people, the flames
- `game/src/dialogue.js` — every line, including Mei's memory
- `game/src/puzzles.js` — oil, spark, gift, key, and the win check
- `game/src/input.js` — mouse, touch, keyboard, and the answering cursor
- `game/src/audio.js` — WebAudio synth sounds
- `game/src/render.js` — one frame: scene, dialogue bar, inventory strip
- `game/src/main.js` — the heartbeat: walk the keeper, draw every frame
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with `buildDossier`
- `serve.ts` — tiny static server for local play-testing
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged

## License

MIT — see `LICENSE`.

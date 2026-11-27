# Turkey Run — Thanksgiving Escape

[![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/FaaL71/turkey-run-game-01-faa/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/FaaL71/turkey-run-game-01-faa/reward.svg)](https://make.fun/c/turkey-run-game-01)

Thanksgiving is coming and **you are the main course**. Play a plucky turkey
fleeing the farm: outrun the farmer, dodge the oven and the falling carving
knives, gobble up corn and pumpkins, and reach the woods 1,500 metres away
before you end up as dinner.

An entry for the [make.fun "Make the best turkey escape game" bounty](https://make.fun/c/turkey-run-game-01) — a complete, original 2D canvas game with no libraries and no network requests.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server). No build step, no downloads — everything is drawn and synthesized
in code.

| Control | Action |
| --- | --- |
| ↑ / ↓ or W / S | Switch lanes |
| Space | Jump (over fences, hay bales and ovens) |
| Click | Jump |
| P or Esc | Pause |
| M | Mute |
| Enter | Start |
| R | Run again after the end screen |

## The run

- **Three lanes, four stages** — the Farmyard, the Cornfield, the Kitchen and
  the Woods Gate — each with its own palette and hazards, getting faster as
  you run.
- **The farmer chases you.** Every stumble brings him closer; corn pushes him
  back. If he catches up, you're caught.
- **Hazards** — fences and hay bales to jump, ovens to clear, and carving
  knives that drop from the sky with only their shadow as a warning.
- **Food** — corn (+10), pumpkins (+25) and rare golden feathers (+50).
- **Lives, score, distance and a farmer meter** on the HUD, with title,
  pause, caught and escaped screens, plus synthesized WebAudio sounds
  (gobbles, pickups, knife whistles, win/lose jingles) and a quiet plucked
  tune. Escape at 1,500 m for a +500 bonus.

## Layout

- `game/` — the playable game: `index.html` plus `src/` (`config.js`,
  `audio.js`, `input.js`, `art.js`, `world.js`, `game.js`, `shots.js`,
  `main.js`).
- `screenshots/` — four renders of the game itself: title, mid-run, danger
  and the escaped end screen.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — make.fun's dossier builder, unchanged.

## License

MIT — see [LICENSE](LICENSE).

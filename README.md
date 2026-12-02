[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Tidaksukasatir/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Tidaksukasatir/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Sunpatch Garden — a 2D canvas gardening game

Grow crops, mind the seasons, and beat the season goal. A 2D canvas game
written from scratch: 12 beds, 4 crops (carrot, tomato, pumpkin,
sunflower) with in-season growth bonuses and out-of-season slowdowns,
watering, wilt after 2 dry days, rain that auto-waters, a 4×10-day
season calendar with a goal bar, a seed shop, and selling your harvest.

## How to play

- Tools: watering can, harvest hand, 4 seed tools (keys 1–4, Q, E).
- Plant, water, and harvest. Space ends the day.
- Season goal: earn 120 coins before the season ends.

## How it is built

- `game/` — the game itself (`index.html` + 8 JS modules, 1,430 lines):
  `config.js` (crops/seasons/prices), `random.js` (seeded RNG),
  `world.js` (beds, growth, water, wilt, days, seasons, shop, sell),
  `render.js`, `input.js`, `audio.js` (synthesized WebAudio blips),
  `shots.js` (staged scenes), `main.js` (loop + `?shot=` mode).
- `main.ts` (Node 22, stdlib only) — the kit entrypoint: copies `game/`
  and `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — 4 real renders from headless Chromium (1280×800).

## Verification

- Rules smoke test (Node): plant → water 3 days → ripe → harvest →
  sell for 6 coins; unwatered tomato wilts after 2 dry days; buying
  with 1 coin fails. All pass.
- Browser play-through (headless Chromium): plant → water → end day →
  Day 2, no page errors.
- `main.ts` local run writes `out/game/`, `out/screenshots/` and
  `out/dossier.json` (753,857 bytes, under the 1.5 MiB cap).

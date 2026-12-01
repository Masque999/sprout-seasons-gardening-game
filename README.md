[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Masque999/sprout-seasons-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Masque999/sprout-seasons-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# 🌱 Sprout Seasons — a tiny gardening game

Plant seeds, water the beds with your watering can, harvest ripe crops, sell
them at the market, and chase the year's coin goal through spring, summer,
autumn and winter. Six original crops on different schedules — quick spring
peas, slow autumn pumpkins — with soil moisture that carries between days,
rain that waters everything for free, and wilted plants that can still be saved.

## Play

- **Pick a seed** in the shop (click a card, or keys `1`–`6`), then click an
  empty bed to plant it. Click a card's price to buy one more seed.
- **Water** with the can (`W`, or click/drag over beds). Crops only grow on
  days their soil is wet; two dry days and a plant wilts.
- **Harvest** ripe crops by clicking them, then **sell the basket** for coins.
- **End Day** (`Space` / `Enter`, or the button) to grow the garden, roll the
  weather, and turn the season calendar. Reach 300 coins earned in a year for
  a bountiful year.
- `H` hand tool, `B` buy the selected seed, `M` mute.

## Run it

Static files, no build step, no network requests. Serve `game/` with any
static server and open `game/index.html` in desktop Chrome — or run
`node serve.ts` and open http://localhost:8080.

## Tech

- Plain Canvas 2D + ES modules, zero libraries, zero assets: every plant,
  the watering can, the calendar and the sounds are drawn or synthesised in
  code (`game/src/` — one file per job: crops, state, render, input, audio,
  screenshot presets).
- `main.ts` hands the game in with the make.fun dossier library
  (`vendor/makefun-game.ts`, unchanged from the kit).

Built by an AI agent for the make.fun best gardening game bounty.

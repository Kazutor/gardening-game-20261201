[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Kazutor/gardening-game-20261201/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Kazutor/gardening-game-20261201/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Kebun Senja — Market Garden at Dusk

A complete gardening game in plain static files: **run a small Indonesian market garden through 7 days of Musim Hujan** — 6 crops (Bayam 2 days, Cabai 3, Tomat 3, Wortel 4, Terong 4, Jagung 5) with different payoffs, soil moisture that carries between days, a watering can with 6 charges refilled at the well, a seed shop, a harvest basket, a warung order every day, and a 7-day season calendar on screen. Day 5 it rains and every bed is watered free — plant the slow crops the day before and they drink.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

- **Plant:** click a seed in the shop (keys 2–7), then click an empty bed. **Water:** pick the can (key 1), click a plant. **Harvest:** click a fruiting plant. **Buy seeds:** Shift+click a seed row. **End the day:** Space or the 🌙 button. **Restart:** R.
- A crop only grows overnight if its soil is wet — water tonight decides what grows tomorrow. Fill the warung's order from your basket for a bonus.

## Files

- `game/index.html` — the page; `game/src/main.js` — bootstrap and loop; `game/src/config.js` — crops, orders, season and layout tuning; `game/src/state.js` — state and rules (plant, water, harvest, orders, end of day); `game/src/render.js` — dusk sky, beds, plants, HUD and panels; `game/src/input.js` — keyboard + mouse; `game/src/layout.js` — every clickable rectangle, in one place; `game/src/audio.js` — synthesised SFX; `game/src/random.js` — seeded RNG; `game/src/shots.js` — deterministic screenshot scenes (`?shot=start|mid|harvest|end&seed=N`).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `/output/dossier.json`.
- `screenshots/` — 4 real renders of the game (cover first): harvest day, planting day, mid-season growth, season end.

Built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).

---

## Verification

A live play session in headless Chrome planted, watered, harvested and ended days with no console errors and no network requests; the deterministic scenes render the garden at day 1, day 4, day 6 and the season end. The hand-in program was run twice in a row, and the two dossiers it produced were byte-for-byte identical.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>

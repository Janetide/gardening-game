# Sunpatch Garden

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Janetide/gardening-game/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Janetide/gardening-game/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

A complete, original gardening game that plays offline in a desktop browser.
Plant seeds, water them, harvest the ripe ones, and sell at day end. Each crop
grows on its own schedule; crops in season sell for double. Water and soil
carry between days — a watered bed grows overnight, then dries out. Earn 300
coins in 30 days to win.

## How to play

- Click a bed with the tool in hand. Tools: seed packet (`1`–`6` pick a crop),
  watering can (`Q`), harvest hand (`E`), shovel (`X`).
- Click a seed row in the shop to pick it, BUY to stock up.
- `N` ends the day: the basket sells, crops grow on watered beds, the soil dries.
- Rain waters every bed for free. Watch the season calendar — in-season crops
  pay double.

## Crops

| Crop | Days | Seed | Sells | Season |
|------|------|------|-------|--------|
| Lettuce | 2 | 3¢ | 6¢ | Spring |
| Radish | 2 | 4¢ | 9¢ | Spring |
| Carrot | 3 | 5¢ | 12¢ | Summer |
| Sunflower | 3 | 6¢ | 15¢ | Summer |
| Tomato | 4 | 8¢ | 20¢ | Autumn |
| Pumpkin | 5 | 12¢ | 32¢ | Autumn |

## Run it

Serve `game/` with any static server and open `index.html` in Chrome, or run
`node main.ts` to produce `/output` with the game, screenshots and dossier.
No build step, no network, no dependencies — hand-written Canvas + WebAudio.

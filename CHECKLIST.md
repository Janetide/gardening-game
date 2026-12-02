# CHECKLIST — best-gardening-game-20261201-2200 ("Sunpatch Garden")

Brief source: kit competition.yaml + RULES.txt (judge block, criteria in order).
Deadline: 2026-12-03 06:00 CST. Prize: top 50 share $100 (1st $20, 2nd $11, 3rd $7).

## Judge criteria (in priority order)
- [ ] C1 COMPLETE GAME IN SCREENSHOTS: beds with crops at several growth stages, a watering can in hand, a seed and harvest inventory, and the season's calendar on screen — all visible in the cover shot.
- [ ] C2 FUN & DEPTH: crops pay off on different schedules (2/3/4/5 days); water and soil carry between days (moisture persists overnight, decays gradually); real choice between what to plant now and what the season rewards (season bonus 2x for in-season crops).
- [ ] C3 FEEL & POLISH: plant/water/harvest answer at once (instant visual + sound + toast); a day ends cleanly (summary panel, auto-sell, moisture decay); growth visible between screenshots (different shot days show different stages).
- [ ] C4 LOOK & ORIGINALITY: own palette (warm soil, sage green, terracotta), plants recognisable at every stage (distinct shape+colour per crop per stage), tidy interface, beds are the hero (biggest area on screen).
- [ ] C5 STRUCTURE: source split into files with one clear job each, named for what they do (config/state/render/input/audio/random/shots/main).

## Deliverables / hard rules
- [ ] game/index.html opens in desktop Chrome, plays, no network at run time; every file it loads is under game/.
- [ ] main.ts at repo root, self-written (never copy kit starter main.ts); copies game/ + screenshots/ to /output, writes dossier.json via vendor/makefun-game.ts (unchanged copy).
- [ ] main.ts NEVER deletes /output itself — only clears the entries inside it (grader mounts /output, rmSync on it throws EPERM).
- [ ] 3–4 real screenshots under screenshots/, first by name is the cover; each <256 KiB, long side ≤1280, short side ≥480; real renders of the game's own code, never edited.
- [ ] LICENSE = MIT at repo root.
- [ ] README with the 3 LIVE badges, URLs carrying slug best-gardening-game-20261201-2200 and owner/repo Janetide/gardening-game.
- [ ] Deterministic: main.ts twice → byte-identical /output; shot states seeded.
- [ ] No process.env reads for program paths; hardcoded string literals only.
- [ ] No old build files read at any point; all code written fresh in this session.
- [ ] No commit/push/submit — build only, report back.

## Game design (original: "Sunpatch Garden")
- 12 beds (4x3). 6 crops: Lettuce 2d, Radish 2d, Carrot 3d, Sunflower 3d, Tomato 4d, Pumpkin 5d.
- Seasons: Spring / Summer / Autumn, 10 days each (30 days total). Each crop has a favoured season (2x sell price).
- Soil moisture: dry/moist; growth overnight needs moist; moisture decays one step per day; rain waters all beds free.
- Energy: 10 actions/day (plant/water/harvest/clear = 1 each). Day ends with a summary (sold, earned, grown).
- Goal: earn 300 coins in 30 days → win screen; else game-over screen. Both with restart.
- Tools: seed packet (1–6 pick crop), watering can (Q), harvest hand (E), shovel (X). Mouse click applies tool; N ends day.
- Sounds: WebAudio synth blips for plant/water/harvest/coin; no audio files.

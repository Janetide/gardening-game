# REVISION — Sunpatch Garden (best-gardening-game-20261201-2200)

## First pass (visual inspection of 4 screenshots)
Real defects found by looking at the renders:
1. Seed-shop "★ 2x Summer" label collided with the "have N" count on in-season rows.
2. Season calendar had three season lines drawn at the same y (overlapping garble) and the long legend line overflowed the panel.
3. Basket panel was too short: "Basket value" overlapped the 3rd basket item.
4. Moisture droplets sat on top of the "READY"/age labels at the top-right of beds.
5. Bottom tool-belt message ran past the right edge of the canvas.
6. Harvest shot was Day 19 (Summer) but its message claimed "Autumn!" — season and message disagreed.
7. The hand/can cursors covered bed name labels in two shots.
8. A favicon 404 showed in the console.

## Fixes applied
1. In-season marker shortened to "★2x"; shop header shortened.
2. Calendar legend replaced with one short line ("Spring 1–10 • Summer 11–20 • Autumn 21–30 — ★ pays double"); panel resized to fit (shop 252 / basket 132 / calendar 160, no overlap).
3. Basket panel height 108 → 132; items capped at 3 shown + "+N more".
4. Moisture droplets moved to the bottom-right corner of each bed.
5. Tool-belt message is now measured and truncated with "…" to fit 400px.
6. Harvest shot moved to Day 26 (Autumn), so Tomato/Pumpkin 2x pricing is real (basket 284¢: pumpkin 64¢, tomato 40¢).
7. Cursor positions moved onto the plant, below the bed label (cover 520,400; harvest 315,400; rain 511,544).
8. Added `<link rel="icon" href="data:,">`; console is clean.

## Playtest (test.mjs, headless Chromium, 13/13 PASS)
Plant → water → end day grows the crop one watered night and dries the soil;
actions refill; BUY spends coins; harvest moves a ripe crop to the basket and
the basket sells at day end (32¢ pumpkin, Spring, no bonus); day 30 ends the
game; R restarts. First run caught a real bug: after restart the input
handlers still referenced the old game object (and window.__game went stale).
Fixed by passing a getGame() getter to attachInput and re-reading hooks.view
on every mouse event; re-tested 13/13 PASS, no console/page errors.

## Determinism
- main.ts run twice with MAKEFUN_OUTPUT_DIR to two dirs: diff -r identical, dossier 680,452 bytes both times.
- Grader-like run: repo copy (755/644, as a git checkout), nobody user, cwd=/, root-owned 777 output dir: exit 0, dossier written; second run with a pre-seeded stale file: exit 0, stale file cleared. main.ts never deletes /output itself.
- No network references in game/ (grep clean); 4 screenshots 106–126 KiB, all <256 KiB.

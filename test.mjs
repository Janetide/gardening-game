// Sunpatch Garden — autoplay test. Plays the real game in headless Chromium:
// plant, water, end day (growth), buy seed, harvest a ripe crop, run to day 30.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = '/home/hatch/workspace/make-fun/gardening-game-build/game';
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome';
const PORT = 8133;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0];
  try {
    const data = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[path.slice(path.lastIndexOf('.'))] || 'application/octet-stream' });
    res.end(data);
  } catch { res.writeHead(404); res.end('not found'); }
});
await new Promise((r) => server.listen(PORT, r));
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push('PAGE: ' + String(e).slice(0, 150)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text().slice(0, 150)); });

await page.goto(`http://127.0.0.1:${PORT}/index.html?seed=7`, { waitUntil: 'networkidle' });
await page.waitForFunction(() => window.__game !== undefined, null, { timeout: 10000 });
const g = (expr) => page.evaluate(expr);
const check = (name, ok) => console.log((ok ? 'PASS' : 'FAIL') + ' ' + name);

// 1. start overlay dismisses on first click (on empty grass, no tool applied)
await page.mouse.click(640, 640);
check('start overlay dismissed', await g(`window.__view.showStart === false`));

// 2. plant a radish in bed 0 (seed tool, radish selected by default)
await page.mouse.click(120, 180); // bed 0 center-ish
check('planted radish bed 0', await g(`window.__game.beds[0].crop === 'radish' && window.__game.seeds.radish === 1`));
check('action spent', await g(`window.__game.actionsLeft === 9`));

// 3. water bed 0 with the can (Q then click)
await page.keyboard.press('q');
await page.mouse.click(120, 180);
check('bed 0 moist', await g(`window.__game.beds[0].moisture === 1`));

// 4. end day (N): crop grows one watered night, soil dries
await page.keyboard.press('n');
await page.waitForTimeout(200);
check('day advanced to 2', await g(`window.__game.day === 2`));
check('radish grew (age 1)', await g(`window.__game.beds[0].age === 1`));
check('soil dried', await g(`window.__game.beds[0].moisture === 0`));
check('actions refilled', await g(`window.__game.actionsLeft === 10`));

// 5. buy a pumpkin seed via shop BUY button (row 6, BUY at ~1211, 302)
await page.mouse.click(1211, 302);
check('bought pumpkin seed', await g(`window.__game.seeds.pumpkin === 1 && window.__game.coins === 18`));

// 6. force a ripe pumpkin in bed 5, harvest it with the hand (E then click)
await g(`window.__game.beds[5] = { crop: 'pumpkin', age: 5, moisture: 0 }`);
await page.keyboard.press('e');
await page.mouse.click(315, 358); // bed 5 center
check('harvested pumpkin to basket', await g(`window.__game.basket.pumpkin === 1 && window.__game.beds[5].crop === null`));

// 7. end day sells the basket (day 2, Spring: pumpkin not in season, 32c)
await page.keyboard.press('n');
await page.waitForTimeout(200);
check('basket sold for 32c', await g(`window.__game.coins === 50 && Object.keys(window.__game.basket).length === 0`));

// 8. run to the end of the season (day 30 -> over)
await g(`window.__game.day = 30; window.__game.earned = 120;`);
await page.keyboard.press('n');
await page.waitForTimeout(200);
check('game over after day 30', await g(`window.__game.over === true && window.__game.won === false`));

// 9. restart with R
await page.keyboard.press('r');
await page.waitForTimeout(200);
check('restart works', await g(`window.__game.day === 1 && window.__game.over === false && window.__game.coins === 30`));

console.log('console/page errors:', errors.length ? errors : 'none');
await browser.close();
server.close();
console.log('done');

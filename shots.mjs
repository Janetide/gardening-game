// Sunpatch Garden — screenshot runner. Serves game/ on localhost, renders
// each deterministic ?shot= state in headless Chromium, saves 1280x800 JPEGs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = '/home/hatch/workspace/make-fun/gardening-game-build/game';
const OUT = '/home/hatch/workspace/make-fun/gardening-game-build/screenshots';
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1187/chrome-linux/chrome';
const PORT = 8131;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0];
  try {
    const data = await readFile(join(ROOT, path));
    res.writeHead(200, { 'Content-Type': MIME[extname(path)] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('not found');
  }
});

await new Promise((resolve) => server.listen(PORT, resolve));
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (e) => console.log('PAGE ERROR:', String(e).slice(0, 200)));
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE ERROR:', m.text().slice(0, 200)); });

const shots = [
  ['1-cover.jpg', 'cover'],
  ['2-plant.jpg', 'plant'],
  ['3-harvest.jpg', 'harvest'],
  ['4-rain.jpg', 'rain'],
];
for (const [name, shot] of shots) {
  await page.goto(`http://127.0.0.1:${PORT}/index.html?shot=${shot}&seed=1`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__shotDone === true, null, { timeout: 10000 });
  await page.screenshot({ path: join(OUT, name), type: 'jpeg', quality: 82 });
  console.log('saved', name);
}
await browser.close();
server.close();
console.log('done');

// Sunpatch Garden — mouse and keyboard. Clicks land on beds, the seed shop
// and the tool belt; keys pick tools, seeds and end the day.
import { CROPS } from './config.js';
import { cropById, applyTool, buySeed, endDay, createGame, setMessage } from './state.js';
import { bedAt } from './render.js';

export function shopHit(x, y) {
  // Seed shop rows: x 828..1252, rows start y 132, each 34 tall.
  if (x < 828 || x > 1252 || y < 118 || y > 322) return null;
  const idx = Math.floor((y - 118) / 34);
  if (idx < 0 || idx >= CROPS.length) return null;
  const rowY = 132 + idx * 34;
  const buy = x >= 1180 && x <= 1242 && y >= rowY - 13 && y <= rowY + 13;
  return { crop: CROPS[idx], buy };
}

export function toolBeltHit(x, y) {
  if (y < 670 || y > 726) return null;
  const tools = ['seed', 'can', 'hand', 'shovel'];
  for (let i = 0; i < 4; i++) {
    const tx = 28 + i * 150;
    if (x >= tx && x < tx + 138) return tools[i];
  }
  return null;
}

export function attachInput(getGame, canvas, hooks) {
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    hooks.view.mouse = { x, y };
    hooks.view.hover = bedAt(getGame(), x, y);
  });
  canvas.addEventListener('mouseleave', () => { hooks.view.mouse = null; hooks.view.hover = -1; });
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    handleClick(getGame(), x, y, hooks);
  });
  window.addEventListener('keydown', (e) => {
    handleKey(getGame(), e.key, hooks);
  });
}

export function handleClick(game, x, y, hooks) {
  if (hooks.onFirstAction) hooks.onFirstAction();
  if (game.over) { hooks.restart(); return; }
  const tool = toolBeltHit(x, y);
  if (tool) {
    game.tool = tool;
    setMessage(game, tool === 'seed' ? `Seed packet in hand — ${cropById(game.selectedCrop).name} selected.`
      : tool === 'can' ? 'Watering can in hand — click a dry bed to water it.'
      : tool === 'hand' ? 'Harvest hand in hand — click a ripe crop to pick it.'
      : 'Shovel in hand — click a planted bed to clear it.', 'info');
    hooks.sound('click');
    return;
  }
  const shop = shopHit(x, y);
  if (shop) {
    if (shop.buy) {
      if (buySeed(game, shop.crop.id)) hooks.sound('coin');
    } else {
      game.selectedCrop = shop.crop.id;
      game.tool = 'seed';
      setMessage(game, `${shop.crop.name} selected — ${shop.crop.days} days to grow, sells for ${shop.crop.sell}¢${shop.crop.season === 'Spring' ? '' : ''}.`, 'info');
      hooks.sound('click');
    }
    return;
  }
  const bed = bedAt(game, x, y);
  if (bed >= 0) {
    const result = applyTool(game, bed);
    if (result === 'plant') hooks.sound('plant');
    else if (result === 'water') hooks.sound('water');
    else if (result === 'harvest') hooks.sound('harvest');
    else if (result === 'clear') hooks.sound('click');
    return;
  }
}

export function handleKey(game, key, hooks) {
  if (hooks.onFirstAction) hooks.onFirstAction();
  const k = key.toLowerCase();
  if (game.over) {
    if (k === 'r') hooks.restart();
    return;
  }
  const crop = CROPS.find((c) => c.key === k);
  if (crop) {
    game.selectedCrop = crop.id;
    game.tool = 'seed';
    hooks.sound('click');
    return;
  }
  if (k === 'q') { game.tool = 'can'; hooks.sound('click'); }
  else if (k === 'e') { game.tool = 'hand'; hooks.sound('click'); }
  else if (k === 'x') { game.tool = 'shovel'; hooks.sound('click'); }
  else if (k === 'n' || k === 'enter') {
    endDay(game);
    hooks.sound('day');
    hooks.showSummary();
  }
}

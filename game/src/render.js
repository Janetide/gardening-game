// Sunpatch Garden — every pixel the player sees, drawn on one canvas.
// Layout (1280x800): top bar, garden beds (hero, left), side panel (right),
// tool belt + message (bottom). All UI is canvas-drawn so screenshots are exact.
import { CROPS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, ACTIONS_PER_DAY, GRID_COLS, GRID_ROWS, seasonOf, sellPrice, stageOf } from './config.js';
import { cropById, bedReady, basketValue, readyCount, plantedCount, seasonCrops } from './state.js';

export const W = 1280;
export const H = 800;
const BED_W = 182, BED_H = 168, BED_GAP = 14;
const GRID_X = 28, GRID_Y = 92;

export function bedRect(col, row) {
  return {
    x: GRID_X + col * (BED_W + BED_GAP),
    y: GRID_Y + row * (BED_H + BED_GAP),
    w: BED_W, h: BED_H,
  };
}

export function bedAt(game, x, y) {
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const rect = bedRect(c, r);
      if (x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h) {
        return r * GRID_COLS + c;
      }
    }
  }
  return -1;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size * 0.42, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One plant, drawn for its crop and growth stage. Every crop looks different
// at every stage, so the beds read at a glance.
function drawPlant(ctx, crop, stage, cx, cy, s, time) {
  const pulse = 1 + 0.04 * Math.sin(time / 350 + cx);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);
  if (stage === 0) {
    ctx.fillStyle = '#5d3a1a';
    for (const [dx, dy] of [[-14, 6], [0, -2], [14, 6], [-6, 12], [8, 12]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 3.2 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 10 * s); ctx.lineTo(0, -6 * s); ctx.stroke();
    leaf(ctx, -6 * s, -8 * s, 16 * s, -0.7, '#6db35a');
    leaf(ctx, 6 * s, -8 * s, 16 * s, 0.7, '#7cc46a');
  } else if (stage === 2) {
    ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 16 * s); ctx.lineTo(0, -14 * s); ctx.stroke();
    leaf(ctx, -12 * s, -6 * s, 22 * s, -0.8, '#5da34e');
    leaf(ctx, 12 * s, -6 * s, 22 * s, 0.8, '#6db35a');
    leaf(ctx, 0, -16 * s, 18 * s, 0, '#7cc46a');
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(0, -18 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  } else {
    drawMature(ctx, crop, s, time);
  }
  ctx.restore();
}

function drawMature(ctx, crop, s, time) {
  if (crop.id === 'lettuce') {
    ctx.fillStyle = '#4e9a44';
    for (const a of [0, 1.2, 2.4, 3.6, 4.8]) {
      leaf(ctx, Math.cos(a) * 16 * s, Math.sin(a) * 10 * s - 4 * s, 22 * s, a, '#5da34e');
    }
    ctx.fillStyle = '#8ed081';
    ctx.beginPath(); ctx.arc(0, -4 * s, 20 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8e39a';
    ctx.beginPath(); ctx.arc(-6 * s, -10 * s, 11 * s, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'radish') {
    ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 3.5 * s;
    ctx.beginPath(); ctx.moveTo(0, -6 * s); ctx.lineTo(0, -30 * s); ctx.stroke();
    leaf(ctx, -10 * s, -26 * s, 20 * s, -0.7, '#5da34e');
    leaf(ctx, 10 * s, -26 * s, 20 * s, 0.7, '#6db35a');
    ctx.fillStyle = '#e05252';
    ctx.beginPath(); ctx.arc(0, 2 * s, 17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f28b8b';
    ctx.beginPath(); ctx.arc(-6 * s, -4 * s, 7 * s, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 3.5 * s;
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath(); ctx.moveTo(dx * s, -4 * s); ctx.lineTo(dx * s + 4 * s, -32 * s); ctx.stroke();
    }
    ctx.fillStyle = '#f08a2e';
    ctx.beginPath();
    ctx.moveTo(-14 * s, -4 * s); ctx.lineTo(14 * s, -4 * s);
    ctx.lineTo(4 * s, 16 * s); ctx.lineTo(-4 * s, 16 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c25e14';
    ctx.fillRect(-10 * s, 2 * s, 20 * s, 2.5 * s);
  } else if (crop.id === 'sunflower') {
    ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 5 * s;
    ctx.beginPath(); ctx.moveTo(0, 18 * s); ctx.lineTo(0, -34 * s); ctx.stroke();
    leaf(ctx, -12 * s, 2 * s, 20 * s, -0.8, '#5da34e');
    leaf(ctx, 12 * s, 2 * s, 20 * s, 0.8, '#6db35a');
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.fillStyle = '#f7c948';
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 20 * s, -38 * s + Math.sin(a) * 20 * s, 9 * s, 5 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath(); ctx.arc(0, -38 * s, 13 * s, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'tomato') {
    ctx.fillStyle = '#4e9a44';
    ctx.beginPath(); ctx.arc(-12 * s, -6 * s, 17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12 * s, -6 * s, 17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -18 * s, 18 * s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9382b';
    for (const [dx, dy] of [[-14, -8], [12, -14], [0, 2], [-2, -22]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 7.5 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'pumpkin') {
    ctx.strokeStyle = '#3f7d33'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(-24 * s, 10 * s); ctx.quadraticCurveTo(0, -6 * s, 24 * s, 8 * s); ctx.stroke();
    leaf(ctx, -14 * s, -2 * s, 18 * s, -0.6, '#5da34e');
    ctx.fillStyle = '#ef7d1a';
    ctx.beginPath(); ctx.ellipse(0, 6 * s, 26 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c25e14'; ctx.lineWidth = 2.5 * s;
    ctx.beginPath(); ctx.ellipse(0, 6 * s, 16 * s, 19 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 6 * s, 6 * s, 19 * s, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawBed(ctx, game, i, time, hover) {
  const col = i % GRID_COLS, row = Math.floor(i / GRID_COLS);
  const rect = bedRect(col, row);
  const bed = game.beds[i];
  const ready = bedReady(game, i);
  // soil
  ctx.fillStyle = bed.moisture === 1 ? '#5a3a20' : '#7a5230';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  ctx.fill();
  ctx.fillStyle = bed.moisture === 1 ? '#6b4526' : '#8a5f38';
  rr(ctx, rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, 10);
  ctx.fill();
  // furrows
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 3;
  for (let f = 1; f <= 3; f++) {
    const y = rect.y + (rect.h / 4) * f;
    ctx.beginPath(); ctx.moveTo(rect.x + 14, y); ctx.lineTo(rect.x + rect.w - 14, y); ctx.stroke();
  }
  // moisture drops (bottom-right, clear of the age/READY labels)
  if (bed.moisture === 1) {
    ctx.fillStyle = '#5db8e8';
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 18, rect.y + rect.h - 16, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(rect.x + rect.w - 30, rect.y + rect.h - 22, 4, 0, Math.PI * 2); ctx.fill();
  }
  if (bed.crop) {
    const crop = cropById(bed.crop);
    const stage = stageOf(crop, bed.age);
    drawPlant(ctx, crop, stage, rect.x + rect.w / 2, rect.y + rect.h / 2 + 14, 1.05, time);
    text(ctx, crop.name, rect.x + 14, rect.y + 22, 15, '#fff8ea');
    if (stage < 3) {
      text(ctx, `${bed.age}/${crop.days}d`, rect.x + rect.w - 14, rect.y + 22, 14, '#ffe9b8', 'right');
    } else {
      // ripe badge
      const bob = Math.sin(time / 300) * 2;
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath(); ctx.arc(rect.x + rect.w - 22, rect.y + 52 + bob, 13, 0, Math.PI * 2); ctx.fill();
      text(ctx, '!', rect.x + rect.w - 22, rect.y + 53 + bob, 20, '#7a4a12', 'center');
      text(ctx, 'READY', rect.x + rect.w - 14, rect.y + 22, 14, '#ffd23e', 'right');
    }
  } else {
    text(ctx, 'empty bed', rect.x + rect.w / 2, rect.y + rect.h / 2, 15, 'rgba(255,248,234,0.55)', 'center');
  }
  if (ready) {
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 3;
    rr(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 12);
    ctx.stroke();
  }
  if (hover === i) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    rr(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 12);
    ctx.stroke();
  }
}

function drawTopBar(ctx, game) {
  ctx.fillStyle = '#2e5d33';
  ctx.fillRect(0, 0, W, 64);
  text(ctx, '☀  Sunpatch Garden', 24, 33, 26, '#fff3d6');
  const season = seasonOf(game.day);
  text(ctx, `Day ${game.day} / ${TOTAL_DAYS}  •  ${season.name}`, 330, 33, 20, '#ffe9b8');
  // weather
  const wIcon = game.weather === 'rainy' ? '🌧 Rain' : game.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  text(ctx, wIcon, 560, 33, 18, '#fff3d6');
  // coins
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath(); ctx.arc(700, 32, 11, 0, Math.PI * 2); ctx.fill();
  text(ctx, '¢', 700, 33, 16, '#7a4a12', 'center');
  text(ctx, `${game.coins}`, 718, 33, 22, '#ffffff');
  // energy
  text(ctx, 'Energy', 800, 33, 16, '#cfe8c0');
  for (let e = 0; e < ACTIONS_PER_DAY; e++) {
    ctx.fillStyle = e < game.actionsLeft ? '#ffd23e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(862 + e * 16, 32, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  // goal progress
  text(ctx, `Goal ${game.earned}/${GOAL_COINS}¢`, 1040, 22, 15, '#cfe8c0');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, 1040, 32, 200, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffd23e';
  rr(ctx, 1040, 32, 200 * Math.min(1, game.earned / GOAL_COINS), 12, 6); ctx.fill();
}

function drawShop(ctx, game, view) {
  const x = 828, y = 92, w = 424;
  ctx.fillStyle = '#fff8ea';
  rr(ctx, x, y, w, 252, 12); ctx.fill();
  text(ctx, '🌱  Seed Shop — click a row to pick', x + 14, y + 22, 16, '#2e5d33');
  CROPS.forEach((crop, idx) => {
    const ry = y + 40 + idx * 34;
    const owned = game.seeds[crop.id] || 0;
    const inSeason = crop.season === seasonOf(game.day).name;
    if (game.selectedCrop === crop.id && game.tool === 'seed') {
      ctx.fillStyle = '#e8f3d8';
      rr(ctx, x + 8, ry - 14, w - 16, 30, 8); ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath(); ctx.arc(x + 24, ry, 9, 0, Math.PI * 2); ctx.fill();
    text(ctx, crop.name, x + 40, ry, 15, '#333');
    text(ctx, `${crop.days}d`, x + 150, ry, 14, '#777');
    text(ctx, `${crop.seedCost}¢`, x + 200, ry, 14, '#b8860b');
    if (inSeason) text(ctx, '★2x', x + 246, ry, 13, '#d9382b');
    text(ctx, `have ${owned}`, x + 340, ry, 14, '#555', 'right');
    // buy button
    ctx.fillStyle = '#2e7d32';
    rr(ctx, x + 352, ry - 13, 62, 26, 7); ctx.fill();
    text(ctx, 'BUY', x + 383, ry + 1, 13, '#fff', 'center');
  });
  // basket
  const by = y + 262;
  ctx.fillStyle = '#fff8ea';
  rr(ctx, x, by, w, 132, 12); ctx.fill();
  text(ctx, '🧺  Harvest Basket — sells at day end', x + 14, by + 22, 16, '#2e5d33');
  const items = Object.entries(game.basket);
  if (items.length === 0) {
    text(ctx, 'Empty — harvest ripe crops to fill it.', x + 14, by + 58, 14, '#888');
  } else {
    items.slice(0, 3).forEach(([id, count], idx) => {
      const crop = cropById(id);
      const price = sellPrice(crop, game.day);
      text(ctx, `${crop.name} ×${count}`, x + 14, by + 50 + idx * 24, 15, '#333');
      text(ctx, `${price}¢ each → ${price * count}¢`, x + w - 14, by + 50 + idx * 24, 14, '#b8860b', 'right');
    });
    if (items.length > 3) text(ctx, `+ ${items.length - 3} more kind(s)`, x + 14, by + 50 + 3 * 24, 14, '#888');
  }
  text(ctx, `Basket value: ${basketValue(game)}¢`, x + 14, by + 116, 14, '#555');
}

function drawCalendar(ctx, game) {
  const x = 828, y = 496, w = 424;
  ctx.fillStyle = '#fff8ea';
  rr(ctx, x, y, w, 160, 12); ctx.fill();
  text(ctx, '📅  Season Calendar — in-season crops pay double', x + 14, y + 22, 15, '#2e5d33');
  const cw = 36, ch = 26;
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonOf(d);
    const col = (d - 1) % 10, row = Math.floor((d - 1) / 10);
    const cx = x + 16 + col * (cw + 3), cy = y + 40 + row * (ch + 6);
    ctx.fillStyle = d === game.day ? '#ffd23e' : s.color;
    rr(ctx, cx, cy, cw, ch, 6); ctx.fill();
    if (d === game.day) { ctx.strokeStyle = '#7a4a12'; ctx.lineWidth = 2; rr(ctx, cx, cy, cw, ch, 6); ctx.stroke(); }
    text(ctx, `${d}`, cx + cw / 2, cy + ch / 2 + 1, 13, d === game.day ? '#7a4a12' : '#fff', 'center');
  }
  text(ctx, 'Spring 1–10  •  Summer 11–20  •  Autumn 21–30  —  ★ pays double', x + 16, y + 144, 13, '#555');
}

function drawToolBelt(ctx, game, view) {
  const y = 656;
  ctx.fillStyle = '#2e5d33';
  ctx.fillRect(0, y, W, H - y);
  const tools = [
    { id: 'seed', label: 'Seed packet', key: '1–6', icon: '🌱' },
    { id: 'can', label: 'Watering can', key: 'Q', icon: '🚿' },
    { id: 'hand', label: 'Harvest hand', key: 'E', icon: '✋' },
    { id: 'shovel', label: 'Shovel', key: 'X', icon: '⛏' },
  ];
  tools.forEach((t, idx) => {
    const tx = 28 + idx * 150;
    const active = game.tool === t.id;
    ctx.fillStyle = active ? '#ffd23e' : 'rgba(255,255,255,0.16)';
    rr(ctx, tx, y + 14, 138, 56, 10); ctx.fill();
    text(ctx, `${t.icon}  ${t.label}`, tx + 69, y + 32, 15, active ? '#7a4a12' : '#fff', 'center');
    text(ctx, `[${t.key}]${active ? '  — in hand' : ''}`, tx + 69, y + 54, 12, active ? '#7a4a12' : '#cfe8c0', 'center');
  });
  // selected crop chip
  const crop = cropById(game.selectedCrop);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, 640, y + 14, 180, 56, 10); ctx.fill();
  text(ctx, `Seed: ${crop.name} ${crop.days}d`, 730, y + 32, 15, '#fff', 'center');
  text(ctx, `${crop.seedCost}¢ / sell ${crop.sell}¢`, 730, y + 54, 12, '#cfe8c0', 'center');
  // message (truncated to fit the belt)
  const mk = game.messageKind === 'good' ? '#b8e986' : game.messageKind === 'bad' ? '#ffb3a7' : '#ffe9b8';
  let msg = game.message;
  ctx.font = 'bold 16px "Trebuchet MS", Verdana, sans-serif';
  while (msg.length > 4 && ctx.measureText(msg).width > 400) msg = msg.slice(0, -2);
  if (msg !== game.message) msg += '…';
  text(ctx, msg, 850, y + 32, 16, mk);
  text(ctx, `Planted ${plantedCount(game)}/12  •  Ripe ${readyCount(game)}  •  [N] End day`, 850, y + 58, 13, '#cfe8c0');
  // tool in hand near the mouse
  if (view.mouse) {
    drawHandTool(ctx, game, view.mouse.x, view.mouse.y);
  }
}

function drawHandTool(ctx, game, mx, my) {
  const icons = { seed: '🌱', can: '🚿', hand: '✋', shovel: '⛏' };
  ctx.save();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = 'rgba(255,248,234,0.95)';
  ctx.beginPath(); ctx.arc(mx, my, 22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2e5d33'; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = '22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(icons[game.tool] || '🌱', mx, my + 1);
  ctx.restore();
}

function drawOverlay(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20,40,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8ea';
  rr(ctx, W / 2 - 320, H / 2 - 150, 640, 300, 16); ctx.fill();
  text(ctx, title, W / 2, H / 2 - 100, 30, accent || '#2e5d33', 'center');
  lines.forEach((line, i) => text(ctx, line, W / 2, H / 2 - 48 + i * 34, 18, '#444', 'center'));
  text(ctx, 'Click or press Enter to continue', W / 2, H / 2 + 108, 15, '#888', 'center');
}

export function drawGame(ctx, game, view) {
  const time = view.time || 0;
  // background
  ctx.fillStyle = '#cfe8a8';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#b8d98a';
  for (let i = 0; i < 40; i++) {
    const gx = (i * 173) % W, gy = 90 + ((i * 97) % 540);
    ctx.beginPath(); ctx.arc(gx, gy, 3, 0, Math.PI * 2); ctx.fill();
  }
  drawTopBar(ctx, game);
  for (let i = 0; i < 12; i++) drawBed(ctx, game, i, time, view.hover);
  drawShop(ctx, game, view);
  drawCalendar(ctx, game);
  drawToolBelt(ctx, game, view);
  if (view.showStart) {
    drawOverlay(ctx, '☀ Sunpatch Garden', [
      'Plant seeds, water them, harvest the ripe ones.',
      'In-season crops sell for double — watch the calendar!',
      `Earn ${GOAL_COINS} coins in ${TOTAL_DAYS} days to win.`,
      'Click a bed to use the tool in hand.  [1–6] seeds  [Q] can  [E] hand  [N] end day',
    ], '#2e5d33');
  } else if (view.showSummary && game.daySummary) {
    const s = game.daySummary;
    const lines = [
      s.sold.length ? s.sold.map((x) => `${x.name} ×${x.count} — ${x.total}¢${x.bonus ? ' (season bonus!)' : ''}`).join('  •  ') : 'Nothing sold today.',
      `${s.grown} crop(s) grew overnight.  Weather tomorrow: ${s.weather}.`,
      `Coins: ${game.coins}¢  •  Earned so far: ${game.earned}/${GOAL_COINS}¢`,
    ];
    drawOverlay(ctx, `Day ${s.day} begins`, lines, '#2e5d33');
  } else if (game.over) {
    drawOverlay(ctx, game.won ? '🎉 Harvest Complete!' : '🍂 Season Over', [
      `You earned ${game.earned} coins (goal ${GOAL_COINS}).`,
      game.won ? 'Sunpatch Garden is blooming — you win!' : 'The garden did its best. Try a new season!',
      'Press R to play again.',
    ], game.won ? '#2e7d32' : '#b85a0e');
  }
}

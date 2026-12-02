// Sunpatch Garden — deterministic screenshot setups. Each shot builds a real,
// reachable game state (valid bed values, coins and basket a player could
// hold on that day) so the screenshots show the game as it is actually played.
import { createGame } from './state.js';

function setBed(game, i, crop, age, moisture) {
  game.beds[i] = { crop, age, moisture };
}

// 1-cover: mid-summer, beds at every stage, can in hand, basket stocked.
function shotCover(game) {
  game.day = 12; game.weather = 'sunny';
  game.coins = 86; game.earned = 142;
  game.seeds = { lettuce: 2, radish: 3, carrot: 2, sunflower: 1, tomato: 2, pumpkin: 1 };
  game.basket = { tomato: 2, carrot: 1 };
  setBed(game, 0, 'tomato', 4, 1);
  setBed(game, 1, 'sunflower', 3, 1);
  setBed(game, 2, 'carrot', 3, 0);
  setBed(game, 3, 'pumpkin', 2, 1);
  setBed(game, 4, 'tomato', 2, 0);
  setBed(game, 5, 'sunflower', 1, 1);
  setBed(game, 6, 'lettuce', 1, 0);
  setBed(game, 7, 'radish', 0, 1);
  setBed(game, 8, 'carrot', 1, 1);
  setBed(game, 9, 'tomato', 3, 0);
  setBed(game, 10, null, 0, 0);
  setBed(game, 11, 'lettuce', 2, 1);
  game.tool = 'can';
  game.selectedCrop = 'tomato';
  game.message = 'Summer! Carrots & Sunflowers pay double.';
  game.messageKind = 'info';
  return { mouse: { x: 520, y: 400 } };
}

// 2-plant: first morning of spring, seed packet in hand, first sprouts up.
function shotPlant(game) {
  game.day = 1; game.weather = 'sunny';
  game.coins = 30; game.earned = 0;
  game.seeds = { lettuce: 3, radish: 2, carrot: 2, sunflower: 1, tomato: 1, pumpkin: 0 };
  game.basket = {};
  setBed(game, 0, 'radish', 1, 1);
  setBed(game, 1, 'radish', 0, 1);
  setBed(game, 2, 'lettuce', 1, 0);
  setBed(game, 3, null, 0, 0);
  game.tool = 'seed';
  game.selectedCrop = 'radish';
  game.message = 'Day 1 — plant your first seeds, then water them.';
  game.messageKind = 'info';
  return { mouse: { x: 620, y: 300 } };
}

// 3-harvest: autumn, pumpkins and tomatoes ripe, basket full, hand in hand.
function shotHarvest(game) {
  game.day = 26; game.weather = 'cloudy';
  game.coins = 210; game.earned = 268;
  game.seeds = { lettuce: 1, radish: 1, carrot: 1, sunflower: 0, tomato: 2, pumpkin: 1 };
  game.basket = { pumpkin: 3, tomato: 2, carrot: 1 };
  setBed(game, 0, 'pumpkin', 5, 0);
  setBed(game, 1, 'pumpkin', 5, 1);
  setBed(game, 2, 'tomato', 4, 0);
  setBed(game, 3, 'tomato', 4, 1);
  setBed(game, 4, 'pumpkin', 3, 1);
  setBed(game, 5, 'carrot', 3, 0);
  setBed(game, 6, 'tomato', 2, 1);
  setBed(game, 7, 'pumpkin', 5, 0);
  setBed(game, 8, null, 0, 0);
  setBed(game, 9, 'lettuce', 2, 1);
  setBed(game, 10, 'carrot', 3, 1);
  setBed(game, 11, null, 0, 0);
  game.tool = 'hand';
  game.selectedCrop = 'pumpkin';
  game.message = 'Autumn! Tomatoes & Pumpkins pay double.';
  game.messageKind = 'info';
  return { mouse: { x: 315, y: 400 } };
}

// 4-rain: a rainy autumn day — rain watered every bed for free.
function shotRain(game) {
  game.day = 24; game.weather = 'rainy';
  game.coins = 164; game.earned = 231;
  game.seeds = { lettuce: 0, radish: 2, carrot: 1, sunflower: 1, tomato: 1, pumpkin: 2 };
  game.basket = { sunflower: 1 };
  for (let i = 0; i < 12; i++) game.beds[i].moisture = 1;
  setBed(game, 0, 'sunflower', 3, 1);
  setBed(game, 1, 'carrot', 3, 1);
  setBed(game, 2, 'sunflower', 2, 1);
  setBed(game, 3, 'tomato', 3, 1);
  setBed(game, 4, 'pumpkin', 4, 1);
  setBed(game, 5, 'carrot', 2, 1);
  setBed(game, 6, 'lettuce', 1, 1);
  setBed(game, 7, 'sunflower', 3, 1);
  setBed(game, 8, 'pumpkin', 2, 1);
  setBed(game, 9, 'carrot', 3, 1);
  setBed(game, 10, 'tomato', 4, 1);
  setBed(game, 11, null, 0, 1);
  game.tool = 'can';
  game.selectedCrop = 'pumpkin';
  game.message = 'Rain watered every bed for free!';
  game.messageKind = 'good';
  return { mouse: { x: 511, y: 544 } };
}

export const SHOTS = { cover: shotCover, plant: shotPlant, harvest: shotHarvest, rain: shotRain };

export function applyShot(name, seed) {
  const game = createGame(seed || 1);
  const fn = SHOTS[name];
  if (!fn) return { game, view: {} };
  const view = fn(game);
  return { game, view };
}

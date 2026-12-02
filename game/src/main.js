// Sunpatch Garden — boot and game loop.
// ?shot=<cover|plant|harvest|rain>&seed=N renders one deterministic frame
// for screenshots; otherwise the game runs live with a start overlay.
import { createGame, endDay } from './state.js';
import { drawGame, W, H } from './render.js';
import { attachInput } from './input.js';
import { playSound } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = parseInt(params.get('seed') || '1', 10);

let game;
let view = { mouse: null, hover: -1, time: 0, showStart: true, showSummary: false };
let started = false;

function sound(name) {
  if (started) playSound(name);
}

const hooks = {
  view,
  sound,
  onFirstAction() {
    if (!started) { started = true; view.showStart = false; }
    view.showSummary = false;
  },
  showSummary() { view.showSummary = true; },
  restart() {
    game = createGame(seed);
    window.__game = game;
    view = { mouse: null, hover: -1, time: 0, showStart: false, showSummary: false };
    hooks.view = view;
    started = true;
  },
};

if (shotName) {
  // Deterministic screenshot mode: one fixed frame, no animation loop.
  const shot = applyShot(shotName, seed);
  game = shot.game;
  view = { mouse: shot.view.mouse || null, hover: -1, time: 1200, showStart: false, showSummary: false };
  hooks.view = view;
  started = true;
  drawGame(ctx, game, view);
  document.title = `Sunpatch Garden — shot ${shotName}`;
  window.__shotDone = true;
  window.__game = game;
  window.__view = view;
} else {
  game = createGame(seed);
  window.__game = game;
  window.__view = view;
  attachInput(() => game, canvas, hooks);
  let last = 0;
  function frame(t) {
    view.time = t;
    drawGame(ctx, game, view);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

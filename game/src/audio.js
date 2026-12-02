// Sunpatch Garden — tiny WebAudio synth. No audio files, nothing fetched.
let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, when) {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain || 0.08, ac.currentTime + (when || 0));
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + (when || 0) + dur);
  osc.connect(g); g.connect(ac.destination);
  osc.start(ac.currentTime + (when || 0));
  osc.stop(ac.currentTime + (when || 0) + dur + 0.02);
}

export function playSound(name) {
  ensureAudio();
  if (name === 'plant') { tone(220, 0.12, 'triangle', 0.1); tone(330, 0.14, 'triangle', 0.08, 0.07); }
  else if (name === 'water') { tone(520, 0.1, 'sine', 0.07); tone(420, 0.12, 'sine', 0.06, 0.08); tone(340, 0.14, 'sine', 0.05, 0.16); }
  else if (name === 'harvest') { tone(523, 0.1, 'triangle', 0.1); tone(659, 0.1, 'triangle', 0.1, 0.08); tone(784, 0.18, 'triangle', 0.1, 0.16); }
  else if (name === 'coin') { tone(880, 0.08, 'square', 0.04); tone(1174, 0.16, 'square', 0.04, 0.07); }
  else if (name === 'day') { tone(392, 0.12, 'sine', 0.08); tone(523, 0.16, 'sine', 0.08, 0.1); }
  else if (name === 'click') { tone(600, 0.05, 'sine', 0.05); }
}

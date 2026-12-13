// sound.js — every sound is synthesized with WebAudio. No files, no network.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }

function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator(), g = c.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t0 = c.currentTime + delay;
  const len = Math.max(1, (c.sampleRate * dur) | 0);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
}

export const sfx = {
  cast: () => { noise(0.35, 0.05, 1600); tone(700, 0.3, 'sine', 0.03, 300); },
  splash: (big = false) => noise(big ? 0.5 : 0.25, big ? 0.16 : 0.08, big ? 600 : 1000),
  nibble: () => tone(520, 0.09, 'sine', 0.05, 380),
  bite: () => { tone(880, 0.14, 'triangle', 0.14); tone(1320, 0.2, 'triangle', 0.12, null, 0.09); noise(0.2, 0.1, 800); },
  hook: () => tone(300, 0.18, 'triangle', 0.12, 620),
  miss: () => tone(240, 0.3, 'sine', 0.08, 140),
  strain: () => tone(1200, 0.07, 'square', 0.025, 900),
  snap: () => { noise(0.12, 0.18, 2400); tone(900, 0.25, 'sawtooth', 0.06, 120); },
  jump: () => { noise(0.3, 0.1, 700); tone(400, 0.25, 'sine', 0.05, 800); },
  caught: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, null, i * 0.09)); noise(0.4, 0.08, 600, 0.05); },
  coin: () => { tone(1568, 0.1, 'square', 0.05); tone(2093, 0.18, 'square', 0.05, null, 0.07); },
  click: () => tone(660, 0.06, 'triangle', 0.05),
  denied: () => tone(180, 0.2, 'square', 0.05, 140),
};

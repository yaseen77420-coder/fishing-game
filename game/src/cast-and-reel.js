// cast-and-reel.js — the verbs: charge, cast, wait, read the bite, fight.
// A catch is earned by reading the fish, not by mashing: hold to reel,
// ease off when it runs, keep the tension needle in the green.

import { pickSpecies, rollWeight } from './species.js';
import { spotById, GEAR } from './spots-and-gear.js';
import { phaseOf, recordCatch, recordLost, say, CASTS_PER_DAY } from './lake-state.js';
import { sfx } from './sound.js';

export const SCENE_W = 880;
export const WATER_Y = 438;
export const HAND = { x: 268, y: 386 };          // angler's hands on the dock
export const rodTip = (bend = 0) => ({ x: 372 + bend * 46, y: 268 + bend * 88 });

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const ripples = [];   // {x,y,r,a} expanding rings on the water
export const splashes = [];  // {x,y,vx,vy,life} droplets
export function ripple(x, y = WATER_Y, big = false) { ripples.push({ x, y, r: big ? 10 : 5, a: big ? 0.85 : 0.55, big }); }
export function splash(x, y = WATER_Y, n = 16, power = 1) {
  for (let i = 0; i < n; i++) splashes.push({ x: x + (Math.random() - 0.5) * 26, y, vx: (Math.random() - 0.5) * 130 * power, vy: -(90 + Math.random() * 190) * power, life: 0.55 + Math.random() * 0.3 });
}
export function updateFx(dt) {
  for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.r += dt * (r.big ? 95 : 55); r.a -= dt * 0.55; if (r.a <= 0) ripples.splice(i, 1); }
  for (let i = splashes.length - 1; i >= 0; i--) { const p = splashes[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 620 * dt; p.life -= dt; if (p.life <= 0) splashes.splice(i, 1); }
}

export function beginCharge(s) {
  s.mode = 'charging';
  s.cast = { power: 0, dir: 1, aimX: s.aimX ?? spotById(s.spotId).x };
}

export function releaseCast(s) {
  const rod = GEAR.rod.tiers[s.owned.gear.rod];
  const spot = spotById(s.spotId);
  const landX = clamp(320 + s.cast.power * 500 * rod.power + (s.cast.aimX - spot.x) * 0.35, 350, 852);
  const accuracy = clamp(1 - Math.abs(landX - spot.x) / 230, 0.05, 1);
  const sp = pickSpecies(s.rng, s.spotId, phaseOf(s), s.baitId, s.owned.gear.lure);
  const wait = (3.4 + s.rng() * 3.6) * (1.25 - accuracy * 0.55);
  s.cast = {
    phase: 'fly', t: 0, from: rodTip(0.25), landX, accuracy, sp,
    bobber: { x: rodTip(0.25).x, y: rodTip(0.25).y },
    biteAt: wait, nibbles: [wait * 0.35, wait * 0.62, wait * 0.85].map((v) => v + s.rng() * 0.4),
    shadowX: landX + 190, dip: 0,
  };
  s.castIndex += 1;
  s.mode = 'flying';
  sfx.cast();
}

function endCast(s, text, lost = true) {
  if (lost) recordLost(s, text);
  say(s, text, 3);
  s.cast = null; s.fight = null;
  s.mode = s.castIndex >= CASTS_PER_DAY ? 'dayend' : 'aim';
  if (s.mode === 'dayend') sfx.coin();
}

export function hookAttempt(s) {
  if (s.mode === 'waiting') { sfx.miss(); splash(s.cast.bobber.x, WATER_Y, 8, 0.6); endCast(s, 'Too early — spooked it. Wait for the plunge!'); return; }
  if (s.mode !== 'bite') return;
  const sp = s.cast.sp;
  const kg = rollWeight(s.rng, sp, s.cast.accuracy);
  s.fight = {
    sp, kg, fishX: s.cast.landX, fishY: WATER_Y + 46, dist: clamp((s.cast.landX - 330) / 520, 0.25, 1),
    tension: 0.45, strain: 0, slackT: 0, stamina: sp.stamina, staminaMax: sp.stamina,
    state: 'rest', stateT: 1.1, jumpT: -1, dir: 1, reelSpin: 0,
  };
  s.cast = null;
  s.mode = 'fight';
  sfx.hook(); splash(s.fight.fishX, WATER_Y, 22, 1.1); ripple(s.fight.fishX, WATER_Y, true);
  say(s, `Hooked! Something ${kg > 2 ? 'heavy' : 'lively'} — ease off when it runs!`, 2.4);
}

function landFish(s) {
  const f = s.fight;
  const entry = recordCatch(s, f.sp, f.kg);
  s.fight = null; s.mode = 'caught';
  sfx.caught(); splash(330, WATER_Y, 30, 1.3); ripple(330, WATER_Y, true);
  say(s, `${entry.sp.name} landed!`, 2.5);
}

export function updateCast(s, dt, input) {
  const c = s.cast; if (!c) return;
  c.t += dt;
  if (s.mode === 'charging') {
    c.power += c.dir * dt * 0.85;
    if (c.power >= 1) { c.power = 1; c.dir = -1; }
    if (c.power <= 0) { c.power = 0; c.dir = 1; }
    return;
  }
  if (s.mode === 'flying') {
    const k = clamp(c.t / 0.85, 0, 1);
    c.bobber.x = c.from.x + (c.landX - c.from.x) * k;
    c.bobber.y = c.from.y + (WATER_Y - c.from.y) * k - Math.sin(k * Math.PI) * 150;
    if (k >= 1) {
      s.mode = 'waiting'; c.t = 0; c.bobber.y = WATER_Y;
      splash(c.landX, WATER_Y, 12, 0.7); ripple(c.landX, WATER_Y, true); sfx.splash();
      say(s, c.accuracy > 0.8 ? 'Perfect cast — right in the spot!' : c.accuracy > 0.5 ? 'Good cast. Watch the bobber…' : 'Off the spot. Still, something may wander by…', 2.2);
    }
    return;
  }
  if (s.mode === 'waiting' || s.mode === 'bite') {
    c.shadowX += (c.landX - c.shadowX) * dt * 0.55;      // the fish closes in
    c.dip = Math.max(0, c.dip - dt * 26);
    while (c.nibbles.length && c.t >= c.nibbles[0]) {
      c.nibbles.shift(); c.dip = 7; ripple(c.landX); sfx.nibble();
    }
    if (s.mode === 'waiting' && c.t >= c.biteAt) {
      s.mode = 'bite'; c.biteT = 0; c.dip = 22;
      ripple(c.landX, WATER_Y, true); splash(c.landX, WATER_Y, 14, 0.9); sfx.bite();
    } else if (s.mode === 'bite') {
      c.biteT += dt;
      const window = 0.95 * GEAR.rod.tiers[s.owned.gear.rod].control;
      if (c.biteT > window) { sfx.miss(); endCast(s, 'Too late — it spat the hook. Strike on the plunge!'); }
    }
  }
}

export function updateFight(s, dt, input) {
  const f = s.fight; if (!f) return;
  const line = GEAR.line.tiers[s.owned.gear.line];
  const rod = GEAR.rod.tiers[s.owned.gear.rod];
  f.stateT -= dt;
  if (f.stateT <= 0) {                                    // fish picks its next move
    const roll = s.rng();
    const tired = 1 - f.stamina / f.staminaMax;
    if (roll < 0.42 - tired * 0.18) { f.state = 'run'; f.stateT = 0.9 + s.rng() * 1.1; f.dir = s.rng() < 0.75 ? 1 : -1; }
    else if (roll < 0.58 && f.sp.fight > 0.6) { f.state = 'jump'; f.stateT = 0.85; f.jumpT = 0; sfx.jump(); splash(f.fishX, WATER_Y, 18, 1); }
    else { f.state = 'rest'; f.stateT = 1.0 + s.rng() * 1.3 + tired; }
  }
  if (f.state === 'jump') f.jumpT = clamp(f.jumpT + dt / 0.85, 0, 1);

  const surge = f.state === 'run' ? f.sp.fight * (0.55 + f.kg * 0.05) : f.state === 'jump' ? 0.4 : 0;
  if (input.held) {                                       // reeling in
    f.reelSpin += dt * 14;
    f.tension += dt * (0.85 + surge * 1.5) / rod.control;
    if (f.tension > 0.3 && f.tension < 0.92) {            // green zone: progress + wear it down
      f.dist -= dt * 0.16 * rod.power * (f.state === 'rest' ? 1.5 : 0.55);
      f.stamina -= dt * 0.16 * (0.6 + f.tension);
    }
  } else {
    f.tension -= dt * (f.state === 'run' ? 0.55 : 1.15);
    if (f.state === 'run') f.dist += dt * 0.07 * f.sp.fight;  // it takes line back
  }
  if (f.state === 'run' && f.dir > 0) f.tension += dt * surge * 0.55;
  f.tension = clamp(f.tension, 0, 1.35);

  const limit = 0.98 * line.strength;
  if (f.tension > limit) { f.strain += dt * (f.tension - limit + 0.35); if (Math.random() < 0.3) sfx.strain(); }
  else f.strain = Math.max(0, f.strain - dt * 0.7);
  if (f.strain > 0.55) { sfx.snap(); endCast(s, `Line snapped! The ${f.sp.name} was too much for ${line.name}.`); return; }

  if (f.tension < 0.1 && f.state === 'run') f.slackT += dt; else f.slackT = Math.max(0, f.slackT - dt * 2);
  if (f.slackT > 1.3) { sfx.miss(); endCast(s, `Hook slipped — keep some tension on a running fish.`); return; }

  f.dist = clamp(f.dist, 0, 1.05);
  f.fishX = 335 + f.dist * 500 + Math.sin(s.t * 2.1) * 9;
  const surface = f.state === 'jump' ? -Math.sin(f.jumpT * Math.PI) * 118 : Math.sin(s.t * 3.2) * 7;
  f.fishY = WATER_Y + 34 + surface + (f.state === 'run' ? 26 : 0);
  if (f.state === 'jump' && f.jumpT >= 1) { splash(f.fishX, WATER_Y, 20, 1.1); ripple(f.fishX, WATER_Y, true); f.state = 'rest'; f.stateT = 0.8; }

  if (f.stamina <= 0 || f.dist <= 0.02) landFish(s);
}

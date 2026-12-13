// lake-state.js — one day on the lake: clock, creel, ledger, coins, quota.
// The single source of truth the painters and the fight both read.

import { PHASES, catchValue } from './species.js';

export const CASTS_PER_DAY = 12;

// Small deterministic RNG (mulberry32) so ?seed= replays a day exactly.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 7) {
  return {
    seed, rng: makeRng(seed),
    day: 1, castIndex: 0, coins: 25, quota: 90,
    spotId: 'lily', baitId: 'worm',
    owned: { baits: ['worm'], gear: { rod: 0, line: 0, lure: 0 } },
    creel: [],          // {sp, kg, value} — fish in the basket, not yet sold
    log: [],            // {kind:'catch'|'lost'|'note', text, value} today's ledger
    lifetime: { caught: 0, earned: 0, bestKg: 0 },
    mode: 'aim',        // aim|charging|flying|waiting|bite|fight|caught|shop|dayend
    paused: false, muted: false, help: true,
    message: '', messageUntil: 0,
    fight: null, cast: null, lastCatch: null,
    t: 0,
  };
}

// Time of day follows the cast count: dawn at cast 0, dusk by the last casts.
export const phaseOf = (s) => Math.min(PHASES.length - 1, Math.floor((s.castIndex / CASTS_PER_DAY) * PHASES.length));
export const phaseName = (s) => PHASES[phaseOf(s)];
export const castsLeft = (s) => Math.max(0, CASTS_PER_DAY - s.castIndex);

export const creelWorth = (s) => s.creel.reduce((a, f) => a + f.value, 0);
export const dayWorth = (s) => s.log.filter((e) => e.kind === 'catch').reduce((a, e) => a + e.value, 0);

export function recordCatch(s, sp, kg) {
  const value = catchValue(sp, kg);
  const entry = { sp, kg, value };
  s.creel.push(entry);
  s.log.push({ kind: 'catch', text: `${sp.name} · ${kg.toFixed(2)} kg`, value });
  s.lifetime.caught += 1;
  s.lifetime.bestKg = Math.max(s.lifetime.bestKg, kg);
  s.lastCatch = entry;
  return entry;
}

export function recordLost(s, text) {
  s.log.push({ kind: 'lost', text, value: 0 });
}

// Sell the whole creel (shop / day end). Returns the coins gained.
export function sellCreel(s) {
  const gained = creelWorth(s);
  s.coins += gained;
  s.lifetime.earned += gained;
  s.creel = [];
  return gained;
}

export function nextDay(s) {
  s.day += 1;
  s.castIndex = 0;
  s.quota = Math.round(s.quota * 1.45 + 20);
  s.log = [];
  s.creel = [];
  s.fight = null; s.cast = null; s.lastCatch = null;
  s.mode = 'aim';
}

export function say(s, text, seconds = 2.6) {
  s.message = text;
  s.messageUntil = s.t + seconds;
}

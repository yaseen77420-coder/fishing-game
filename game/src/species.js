// species.js — the lake's fish: identity, looks, habits and worth.
// Pure data + pure math (no canvas, no DOM) so the logic tests can import it.

export const PHASES = ['Dawn', 'Morning', 'Noon', 'Golden hour', 'Dusk'];

// Each species: body plan for the painter, where/when/what it bites,
// weight range in kg, base coin value per kg, rarity 1..5, fight character.
export const SPECIES = [
  { id: 'sunperch', name: 'Sunperch', rarity: 1, spots: ['reed', 'lily'], phases: [0, 1, 2, 3], baits: ['worm'],
    kg: [0.2, 0.9], coinsPerKg: 14, fight: 0.35, stamina: 0.7,
    body: '#f2a541', belly: '#ffe3ae', fin: '#d96f2e', pattern: 'bars', shape: 'deep', tail: 'fan' },
  { id: 'reeddace', name: 'Reed Dace', rarity: 1, spots: ['reed'], phases: [0, 1, 2], baits: ['worm', 'fly'],
    kg: [0.1, 0.5], coinsPerKg: 18, fight: 0.3, stamina: 0.55,
    body: '#b8c9a3', belly: '#f4f6e8', fin: '#7d9b6a', pattern: 'stripe', shape: 'slim', tail: 'fork' },
  { id: 'lilycarp', name: 'Lily Carp', rarity: 2, spots: ['lily', 'reed'], phases: [1, 2, 3], baits: ['corn', 'dough'],
    kg: [0.8, 3.2], coinsPerKg: 16, fight: 0.55, stamina: 1.1,
    body: '#c98a4b', belly: '#f0d7ae', fin: '#9c5f2c', pattern: 'scales', shape: 'round', tail: 'fan', whiskers: true },
  { id: 'glassminnow', name: 'Glass Minnow', rarity: 2, spots: ['lily', 'deep'], phases: [0, 3, 4], baits: ['fly', 'spoon'],
    kg: [0.05, 0.3], coinsPerKg: 60, fight: 0.45, stamina: 0.5,
    body: '#cfe8ef', belly: '#ffffff', fin: '#8fc3d4', pattern: 'shine', shape: 'slim', tail: 'fork' },
  { id: 'pikemarrow', name: 'Pike Marrow', rarity: 3, spots: ['reed', 'deep'], phases: [0, 3, 4], baits: ['spoon', 'worm'],
    kg: [1.2, 5.5], coinsPerKg: 22, fight: 0.85, stamina: 1.25,
    body: '#5d7a4a', belly: '#e6e8c8', fin: '#41592f', pattern: 'spots', shape: 'long', tail: 'fork', jaw: true },
  { id: 'duskcat', name: 'Dusk Catfish', rarity: 3, spots: ['deep', 'lily'], phases: [3, 4], baits: ['dough', 'worm'],
    kg: [1.5, 6.5], coinsPerKg: 20, fight: 0.75, stamina: 1.5,
    body: '#5a5f7d', belly: '#c9cbe0', fin: '#3c4060', pattern: 'plain', shape: 'round', tail: 'fan', whiskers: true },
  { id: 'embertrout', name: 'Ember Trout', rarity: 4, spots: ['deep'], phases: [0, 4], baits: ['fly', 'spoon'],
    kg: [0.6, 2.8], coinsPerKg: 48, fight: 0.95, stamina: 1.15,
    body: '#7a8b99', belly: '#f6d9c0', fin: '#e2703a', pattern: 'embers', shape: 'slim', tail: 'fork' },
  { id: 'moonsturgeon', name: 'Moon Sturgeon', rarity: 5, spots: ['deep'], phases: [4], baits: ['dough', 'spoon'],
    kg: [4, 14], coinsPerKg: 42, fight: 1.15, stamina: 1.9,
    body: '#8d93a8', belly: '#e8eaf2', fin: '#5c6178', pattern: 'plates', shape: 'long', tail: 'shark' },
  { id: 'goldkoi', name: 'Ledger Koi', rarity: 5, spots: ['lily'], phases: [3], baits: ['corn', 'dough'],
    kg: [0.9, 3.6], coinsPerKg: 38, fight: 0.7, stamina: 1.3,
    body: '#f6f0e2', belly: '#ffffff', fin: '#e8b23a', pattern: 'koi', shape: 'round', tail: 'fan', whiskers: true },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);

// How strongly a species wants this exact cast. Spot, time of day and bait
// all matter; rarity and lure quality tilt the table toward better fish.
export function biteWeight(sp, spotId, phase, baitId, lureTier = 0) {
  let w = 10 / Math.pow(sp.rarity, 1.5);
  if (sp.spots.includes(spotId)) w *= 4; else w *= 0.06;
  if (sp.phases.includes(phase)) w *= 3; else w *= 0.16;
  if (sp.baits.includes(baitId)) w *= 3.2; else w *= 0.35;
  w *= 1 + lureTier * 0.45 * (sp.rarity - 1); // better lures tempt rarer fish
  return w;
}

export function oddsTable(spotId, phase, baitId, lureTier = 0) {
  const rows = SPECIES.map((sp) => ({ sp, w: biteWeight(sp, spotId, phase, baitId, lureTier) }));
  const total = rows.reduce((a, r) => a + r.w, 0);
  return rows.map((r) => ({ ...r, p: r.w / total })).sort((a, b) => b.p - a.p);
}

// Pick a species with a supplied rng() in [0,1). Deterministic under a seed.
export function pickSpecies(rng, spotId, phase, baitId, lureTier = 0) {
  const rows = oddsTable(spotId, phase, baitId, lureTier);
  let roll = rng();
  for (const r of rows) { if (roll < r.p) return r.sp; roll -= r.p; }
  return rows[rows.length - 1].sp;
}

// Weight skews small; a perfect cast (accuracy 0..1) nudges toward big fish.
export function rollWeight(rng, sp, accuracy = 0.5) {
  const [lo, hi] = sp.kg;
  const skew = Math.pow(rng(), 1.6 - accuracy * 0.7);
  return +(lo + (hi - lo) * skew).toFixed(2);
}

// Coin value: per-kg price, rarity premium, and a trophy bonus near max size.
export function catchValue(sp, kg) {
  const sizeFrac = (kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]);
  const trophy = sizeFrac > 0.8 ? 1.5 : sizeFrac > 0.6 ? 1.2 : 1;
  return Math.max(1, Math.round(kg * sp.coinsPerKg * (1 + (sp.rarity - 1) * 0.18) * trophy));
}

export const rarityStars = (sp) => '★'.repeat(sp.rarity) + '☆'.repeat(5 - sp.rarity);

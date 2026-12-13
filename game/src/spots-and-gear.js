// spots-and-gear.js — where you can cast, what you can tie on, and the shop.
// Pure data + small helpers; the panel and the fight read from here.

// x = where the bobber wants to land in the 880px-wide scene, depth in metres.
export const SPOTS = [
  { id: 'reed', key: '1', name: 'Reed Shallows', x: 440, depth: 1.2, blurb: 'Warm, weedy, forgiving.' },
  { id: 'lily', key: '2', name: 'Lily Cove', x: 612, depth: 2.4, blurb: 'Pads, shade, patient carp.' },
  { id: 'deep', key: '3', name: 'Deep Drop-off', x: 782, depth: 6.0, blurb: 'Cold dark water. Big shadows.' },
];

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', cost: 0, blurb: 'Honest. Everything nibbles.' },
  { id: 'corn', name: 'Sweet Corn', cost: 30, blurb: 'Carp and koi cannot resist.' },
  { id: 'fly', name: 'Dusk Fly', cost: 55, blurb: 'For fish that rise at low light.' },
  { id: 'dough', name: 'Ledger Dough', cost: 80, blurb: 'Heavy scent for bottom feeders.' },
  { id: 'spoon', name: 'Brass Spoon', cost: 120, blurb: 'Flash that angers predators.' },
];

// Three gear lines, three tiers each. Tier 0 is what you start with.
export const GEAR = {
  rod: {
    name: 'Rod', icon: '🎣',
    tiers: [
      { name: 'Hazel Stick', cost: 0, power: 1.0, control: 1.0, blurb: 'Bends like a promise.' },
      { name: 'Split-Cane Rod', cost: 90, power: 1.25, control: 1.35, blurb: 'Longer casts, surer hook-set.' },
      { name: 'Ledger Carbon', cost: 240, power: 1.55, control: 1.8, blurb: 'Feels a thought. Lands a legend.' },
    ],
  },
  line: {
    name: 'Line', icon: '🧵',
    tiers: [
      { name: 'Twine', cost: 0, strength: 1.0, blurb: 'Snaps if you panic.' },
      { name: 'Braided Silk', cost: 70, strength: 1.45, blurb: 'Forgives a hard surge.' },
      { name: 'Moonwire', cost: 200, strength: 2.1, blurb: 'Holds a sturgeon. Probably.' },
    ],
  },
  lure: {
    name: 'Lure Box', icon: '✨',
    tiers: [
      { name: 'Tin Box', cost: 0, blurb: 'Basic hooks, honest bait.' },
      { name: 'Painted Lures', cost: 110, blurb: 'Rarer fish come to look.' },
      { name: 'Gilded Lures', cost: 300, blurb: 'The lake shows off for these.' },
    ],
  },
};

export const spotById = (id) => SPOTS.find((s) => s.id === id);
export const baitById = (id) => BAITS.find((b) => b.id === id);

// Everything the shop can sell you right now, given what you own.
export function shopOffers(owned) {
  const offers = [];
  for (const [line, def] of Object.entries(GEAR)) {
    const tier = owned.gear[line];
    const next = def.tiers[tier + 1];
    if (next) offers.push({ kind: 'gear', line, tier: tier + 1, name: `${def.name}: ${next.name}`, cost: next.cost, blurb: next.blurb });
    else offers.push({ kind: 'gear', line, tier, name: `${def.name}: ${def.tiers[tier].name}`, cost: null, blurb: 'Best there is. Owned.' });
  }
  for (const bait of BAITS) {
    if (!owned.baits.includes(bait.id)) offers.push({ kind: 'bait', bait: bait.id, name: `Bait: ${bait.name}`, cost: bait.cost, blurb: bait.blurb });
  }
  return offers;
}

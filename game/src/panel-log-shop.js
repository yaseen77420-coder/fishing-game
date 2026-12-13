// panel-log-shop.js — the ledger panel that never leaves the screen:
// day, coins, creel count and worth, today's log, bait, gear and the shop.
// Every screenshot therefore shows a counted catch and what the day is worth.

import { oddsTable, rarityStars } from './species.js';
import { BAITS, GEAR, shopOffers, spotById } from './spots-and-gear.js';
import { phaseOf, phaseName, castsLeft, creelWorth, dayWorth, CASTS_PER_DAY } from './lake-state.js';

export const PANEL_X = 880;
const INK = '#2c2114', PAPER = '#fdf6e0', GOLD = '#b8860b', GREEN = '#3f6b3a';

function rr(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

export function baitChipRects(s) {
  return BAITS.map((b, i) => ({ bait: b, x: PANEL_X + 18 + (i % 3) * 122, y: 618 + Math.floor(i / 3) * 40, w: 116, h: 34 }));
}
export const panelButtons = () => [
  { id: 'shop', label: '🛒 Shop  [B]', x: PANEL_X + 18, y: 706, w: 176, h: 40 },
  { id: 'sell', label: 'Sell creel', x: PANEL_X + 206, y: 706, w: 176, h: 40 },
];

export function drawPanel(ctx, s) {
  // paper panel with a stitched edge
  ctx.fillStyle = PAPER; ctx.fillRect(PANEL_X, 0, 400, 800);
  ctx.fillStyle = '#e9dcbc'; ctx.fillRect(PANEL_X, 0, 10, 800);
  ctx.strokeStyle = 'rgba(138,106,58,0.55)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.moveTo(PANEL_X + 16, 8); ctx.lineTo(PANEL_X + 16, 792); ctx.stroke();
  ctx.setLineDash([]);
  const X = PANEL_X + 30;
  ctx.textAlign = 'left';
  ctx.fillStyle = INK; ctx.font = 'bold 31px Georgia, serif';
  ctx.fillText('🌅 Dusk Ledger Lake', X, 44);
  ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = '#7a6440';
  ctx.fillText('Every catch counted. Every day priced.', X, 68);

  ctx.font = 'bold 21px Georgia, serif'; ctx.fillStyle = INK;
  ctx.fillText(`Day ${s.day} · ${phaseName(s)}`, X, 104);
  ctx.textAlign = 'right';
  ctx.fillStyle = GOLD; ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`🪙 ${s.coins}`, 1262, 104);
  ctx.textAlign = 'left';
  ctx.font = '17px Georgia, serif'; ctx.fillStyle = '#5c4a2c';
  ctx.fillText(`Casts left today: ${castsLeft(s)} of ${CASTS_PER_DAY}   ·   Spot: ${spotById(s.spotId).name}`, X, 130);
  // quota bar (day worth vs quota)
  const dw = dayWorth(s);
  rr(ctx, X, 142, 352, 20, 10, '#e9dcbc');
  rr(ctx, X, 142, Math.max(20, Math.min(352, (dw / s.quota) * 352)), 20, 10, dw >= s.quota ? '#5da85f' : '#e0a83a');
  ctx.fillStyle = INK; ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`Quota ${s.quota} · ledger ${dw} coins`, X + 10, 157);

  // Creel: the counted catch, big and unmissable
  rr(ctx, X, 176, 352, 64, 14, '#2e4a3a');
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 25px Georgia, serif';
  ctx.fillText(`🧺 Creel: ${s.creel.length} fish`, X + 16, 206);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`worth ${creelWorth(s)} coins`, X + 16, 232);

  // Today's ledger
  ctx.fillStyle = INK; ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText("📖 Today's ledger", X, 272);
  ctx.strokeStyle = '#c9b586'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(X, 282); ctx.lineTo(X + 352, 282); ctx.stroke();
  let y = 308, running = 0;
  const entries = s.log.slice(-7);
  if (!entries.length) {
    ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#7a6440';
    ctx.fillText('Nothing yet — the lake is waiting.', X, y);
  }
  for (const e of entries) {
    if (e.kind === 'catch') running += e.value;
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = e.kind === 'catch' ? INK : '#a04a3a';
    ctx.fillText(e.kind === 'catch' ? '🐟' : '💨', X, y);
    ctx.fillText(e.text.length > 30 ? e.text.slice(0, 29) + '…' : e.text, X + 30, y);
    ctx.textAlign = 'right'; ctx.font = 'bold 17px Georgia, serif';
    ctx.fillStyle = e.kind === 'catch' ? GREEN : '#a04a3a';
    ctx.fillText(e.kind === 'catch' ? `+${e.value}` : '—', X + 352, y);
    ctx.textAlign = 'left';
    y += 26;
  }
  ctx.font = 'bold 19px Georgia, serif'; ctx.fillStyle = INK;
  ctx.fillText(`Day ${s.day} is worth ${dw} coins so far`, X, 496);

  // What bites here now
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText(`🎯 Biting at ${spotById(s.spotId).name} (${phaseName(s)}):`, X, 520);
  const top = oddsTable(s.spotId, phaseOf(s), s.baitId, s.owned.gear.lure).slice(0, 3);
  ctx.font = '17px Georgia, serif'; ctx.fillStyle = '#5c4a2c';
  top.forEach((r, i) => ctx.fillText(`${r.sp.name} ${rarityStars(r.sp)} · ${Math.round(r.p * 100)}%`, X + 8, 543 + i * 21));

  // Bait chips
  ctx.fillStyle = INK; ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Bait  [Q/E]:', X, 606);
  for (const chip of baitChipRects(s)) {
    const owned = s.owned.baits.includes(chip.bait.id);
    const active = s.baitId === chip.bait.id;
    rr(ctx, chip.x, chip.y, chip.w, chip.h, 10, active ? '#ffd94d' : owned ? '#fffdf4' : '#e6dcc2', active ? GOLD : '#c9b586');
    ctx.fillStyle = owned ? INK : '#8a7a5c'; ctx.font = 'bold 14.5px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(owned ? chip.bait.name : `🔒 ${chip.bait.name}`, chip.x + chip.w / 2, chip.y + 22);
    ctx.textAlign = 'left';
  }
  for (const b of panelButtons()) {
    rr(ctx, b.x, b.y, b.w, b.h, 12, b.id === 'shop' ? '#b8542e' : '#3f6b3a');
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(b.id === 'sell' ? `Sell creel (+${creelWorth(s)})` : b.label, b.x + b.w / 2, b.y + 27);
    ctx.textAlign = 'left';
  }
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#7a6440';
  const gearLine = Object.entries(GEAR).map(([k, d]) => `${d.icon} ${d.tiers[s.owned.gear[k]].name}`).join('  ·  ');
  ctx.fillText(gearLine, X, 772);
  ctx.fillText('1/2/3 spot · SPACE cast/strike/reel · H help', X, 790);
}

// ---- Shop / day-end card (scene stays visible on the right) -----------------

export function shopLayout(s) {
  const offers = shopOffers(s.owned);
  const rows = offers.map((o, i) => ({ ...o, x: 92, y: 238 + i * 58, w: 456, h: 50 }));
  return { rows, close: { x: 92, y: 238 + offers.length * 58 + 8, w: 456, h: 48 } };
}

export function drawShop(ctx, s, dayEnd = false) {
  ctx.fillStyle = 'rgba(10,16,24,0.42)'; ctx.fillRect(0, 0, 880, 800);
  const dw = dayWorth(s);
  rr(ctx, 64, 66, 512, 668, 22, PAPER, '#8a6a3a');
  ctx.textAlign = 'center'; ctx.fillStyle = INK;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(dayEnd ? `🌙 Day ${s.day} — the reckoning` : '🛒 The Tackle Shop', 320, 118);
  ctx.font = 'bold 23px Georgia, serif'; ctx.fillStyle = dayEnd && dw >= s.quota ? GREEN : GOLD;
  ctx.fillText(dayEnd
    ? `Day ${s.day} was worth ${dw} coins ${dw >= s.quota ? '— quota met! 🎉' : `(quota ${s.quota})`}`
    : `Creel ${s.creel.length} fish · worth ${creelWorth(s)} coins`, 320, 156);
  ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#5c4a2c';
  ctx.fillText(`You hold 🪙 ${s.coins} coins · selling the creel adds ${creelWorth(s)}`, 320, 186);
  ctx.fillText('Gear changes the cast: rod = reach & hook-set,', 320, 212);
  ctx.fillText('line = strain it survives, lures = rarer fish.', 320, 234 - 8);
  ctx.textAlign = 'left';
  const { rows, close } = shopLayout(s);
  for (const r of rows) {
    const afford = r.cost !== null && s.coins + creelWorth(s) >= r.cost;
    rr(ctx, r.x, r.y, r.w, r.h, 12, r.cost === null ? '#e9dcbc' : afford ? '#fffdf4' : '#efe6cf', '#c9b586');
    ctx.fillStyle = INK; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(r.name, r.x + 16, r.y + 24);
    ctx.font = '15.5px Georgia, serif'; ctx.fillStyle = '#7a6440';
    ctx.fillText(r.blurb, r.x + 16, r.y + 44);
    ctx.textAlign = 'right'; ctx.font = 'bold 20px Georgia, serif';
    ctx.fillStyle = r.cost === null ? GREEN : afford ? GOLD : '#a04a3a';
    ctx.fillText(r.cost === null ? 'OWNED' : `🪙 ${r.cost}`, r.x + r.w - 16, r.y + 32);
    ctx.textAlign = 'left';
  }
  ctx.font = 'italic 16.5px Georgia, serif'; ctx.fillStyle = '#7a6440'; ctx.textAlign = 'center';
  ctx.fillText(`Ledger lifetime: ${s.lifetime.caught} fish caught · best ${s.lifetime.bestKg.toFixed(2)} kg · ${s.lifetime.earned} coins earned`, 320, close.y + close.h + 34);
  ctx.textAlign = 'left';
  rr(ctx, close.x, close.y, close.w, close.h, 14, '#b8542e');
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(dayEnd ? `Sell all (+${creelWorth(s)}) & start Day ${s.day + 1}  [SPACE]` : 'Back to the dock  [B / ESC]', close.x + close.w / 2, close.y + 32);
  ctx.textAlign = 'left';
}

export function drawHelp(ctx, s) {
  ctx.fillStyle = 'rgba(10,16,24,0.55)'; ctx.fillRect(0, 0, 880, 800);
  rr(ctx, 120, 92, 640, 596, 22, PAPER, '#8a6a3a');
  ctx.textAlign = 'center'; ctx.fillStyle = INK;
  ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText('🌅 Dusk Ledger Lake', 440, 152);
  ctx.font = 'italic 19px Georgia, serif'; ctx.fillStyle = '#7a6440';
  ctx.fillText('Fish the day from dawn to dusk. Fill the ledger. Beat the quota.', 440, 184);
  ctx.textAlign = 'left'; ctx.font = '20px Georgia, serif'; ctx.fillStyle = INK;
  const lines = [
    '1 / 2 / 3 or click a buoy — choose Reed Shallows, Lily Cove, Deep Drop-off',
    'Q / E or click a chip — change bait (spot + time + bait decide what bites)',
    'HOLD SPACE / mouse — charge the cast, RELEASE to throw at the spot',
    'Watch the bobber: nibbles tease, the plunge + “!” is the real bite',
    'SPACE / CLICK on the plunge — strike! Too early or late and it is gone',
    'HOLD to reel, RELEASE when it runs — keep tension in the green',
    'Mashing snaps the line; going slack on a run slips the hook',
    'B — tackle shop: sell the creel, buy rod, line, lures and bait',
    '12 casts a day, dawn → dusk. Beat the coin quota, then sleep.',
    'P pause · M mute · R restart day · H this help',
  ];
  lines.forEach((l, i) => ctx.fillText(l, 162, 234 + i * 36));
  ctx.textAlign = 'center'; ctx.font = 'bold 22px Georgia, serif'; ctx.fillStyle = '#b8542e';
  ctx.fillText('SPACE / CLICK — first cast of the day', 440, 640);
  ctx.textAlign = 'left';
}

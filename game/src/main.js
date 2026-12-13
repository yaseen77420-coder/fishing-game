// main.js — wires input, the frame loop and the shop till together,
// and stages the four deterministic ?shot= scenes for screenshots.

import { speciesById } from './species.js';
import { SPOTS, BAITS, spotById } from './spots-and-gear.js';
import { newGame, phaseOf, creelWorth, sellCreel, nextDay, say, recordCatch, recordLost, CASTS_PER_DAY } from './lake-state.js';
import { beginCharge, releaseCast, hookAttempt, updateCast, updateFight, updateFx, ripple, splash, WATER_Y } from './cast-and-reel.js';
import { drawScene } from './draw-sky-water.js';
import { drawAnglerAndLine, drawMeters, drawBanner, drawCatchCard } from './draw-angler-line.js';
import { drawPanel, drawShop, drawHelp, baitChipRects, panelButtons, shopLayout } from './panel-log-shop.js';
import { sfx, setMuted } from './sound.js';

const canvas = document.getElementById('lake');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get('seed') || '7', 10) || 7;
const shot = params.get('shot');
const s = newGame(seed);
s.aimX = spotById(s.spotId).x;
const input = { held: false };
let overlay = null; // staged shop/day-end card over a live scene (screenshots)

function setSpot(id) {
  if (s.mode !== 'aim') return;
  s.spotId = id; s.aimX = spotById(id).x; sfx.click();
  say(s, `${spotById(id).name} — ${spotById(id).blurb}`, 2);
}
function cycleBait(dir) {
  const owned = BAITS.filter((b) => s.owned.baits.includes(b.id));
  const i = owned.findIndex((b) => b.id === s.baitId);
  s.baitId = owned[(i + dir + owned.length) % owned.length].id;
  sfx.click(); say(s, `Bait: ${owned.find((b) => b.id === s.baitId).name}`, 1.6);
}
function buy(row) {
  if (row.cost === null) return;
  if (s.coins < row.cost && s.coins + creelWorth(s) >= row.cost) {
    const gained = sellCreel(s); say(s, `Sold the creel for ${gained} coins first.`, 2.4);
  }
  if (s.coins < row.cost) { sfx.denied(); say(s, 'Not enough coins — sell fish or catch more.', 2.4); return; }
  s.coins -= row.cost;
  if (row.kind === 'gear') s.owned.gear[row.line] = row.tier;
  else { s.owned.baits.push(row.bait); s.baitId = row.bait; }
  sfx.coin(); say(s, `Bought ${row.name}!`, 2.4);
}
function closeShopOrDay() {
  if (s.mode === 'dayend') {
    const gained = sellCreel(s);
    nextDay(s); s.aimX = spotById(s.spotId).x;
    say(s, `Sold for ${gained}. Day ${s.day} dawns — quota ${s.quota} coins.`, 3.4);
  } else if (s.mode === 'shop') s.mode = 'aim';
  sfx.click();
}

function press(x, y) {
  if (s.help) { s.help = false; sfx.click(); return; }
  if (s.paused) return;
  // Panel + shop clicks first — they sit above the scene.
  if (s.mode === 'shop' || s.mode === 'dayend') {
    const { rows, close } = shopLayout(s);
    for (const r of rows) if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) { buy(r); return; }
    if (x >= close.x && x <= close.x + close.w && y >= close.y && y <= close.y + close.h) closeShopOrDay();
    return;
  }
  for (const chip of baitChipRects(s)) {
    if (x >= chip.x && x <= chip.x + chip.w && y >= chip.y && y <= chip.y + chip.h) {
      if (s.owned.baits.includes(chip.bait.id)) { s.baitId = chip.bait.id; sfx.click(); }
      else say(s, `${chip.bait.name} is in the shop [B] — ${chip.bait.cost} coins.`, 2.4);
      return;
    }
  }
  for (const b of panelButtons()) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      if (b.id === 'shop' && (s.mode === 'aim' || s.mode === 'caught')) { s.mode = 'shop'; sfx.click(); }
      if (b.id === 'sell' && s.creel.length) { const g = sellCreel(s); sfx.coin(); say(s, `Creel sold for ${g} coins.`, 2.4); }
      return;
    }
  }
  if (s.mode === 'aim') {
    for (const spot of SPOTS) if (Math.hypot(x - spot.x, y - (WATER_Y - 26)) < 34) { setSpot(spot.id); return; }
    if (x < 880) { beginCharge(s); input.held = true; }
  } else if (s.mode === 'waiting' || s.mode === 'bite') hookAttempt(s);
  else if (s.mode === 'fight') input.held = true;
  else if (s.mode === 'caught') { s.mode = s.castIndex >= CASTS_PER_DAY ? 'dayend' : 'aim'; sfx.click(); }
}
function release() {
  if (s.mode === 'charging') releaseCast(s);
  input.held = false;
}

addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); input.held = true; press(-1, -1); if (s.mode === 'aim') { beginCharge(s); } }
  else if (k === '1' || k === '2' || k === '3') setSpot(SPOTS[+k - 1].id);
  else if (k === 'q') cycleBait(-1);
  else if (k === 'e') cycleBait(1);
  else if (k === 'a') s.aimX = Math.max(360, (s.aimX || 612) - 26);
  else if (k === 'd') s.aimX = Math.min(850, (s.aimX || 612) + 26);
  else if (k === 'b') { if (s.mode === 'aim' || s.mode === 'caught') s.mode = 'shop'; else if (s.mode === 'shop') s.mode = 'aim'; }
  else if (k === 'escape' && s.mode === 'shop') s.mode = 'aim';
  else if (k === 'p') s.paused = !s.paused;
  else if (k === 'm') { s.muted = !s.muted; setMuted(s.muted); say(s, s.muted ? 'Sound off' : 'Sound on', 1.4); }
  else if (k === 'h') s.help = !s.help;
  else if (k === 'r' && s.mode === 'aim') { s.castIndex = 0; s.log = []; s.creel = []; say(s, `Day ${s.day} restarted at dawn.`, 2.4); }
});
addEventListener('keyup', (e) => { if (e.key === ' ') release(); });
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * 1280, y: ((e.clientY - r.top) / r.height) * 800 };
}
canvas.addEventListener('mousedown', (e) => { const p = canvasPos(e); press(p.x, p.y); });
addEventListener('mouseup', release);
canvas.addEventListener('mousemove', (e) => { const p = canvasPos(e); if (p.x < 880 && s.mode === 'aim') s.aimX = Math.max(360, Math.min(850, p.x)); });

// ---- Deterministic screenshot staging ---------------------------------------
function stageShot(kind) {
  s.help = false; s.day = 3; s.coins = 164; s.quota = 160;
  s.owned = { baits: ['worm', 'corn', 'fly'], gear: { rod: 1, line: 1, lure: 1 } };
  s.baitId = 'corn'; s.spotId = 'lily'; s.aimX = 612; s.t = 14.2;
  recordCatch(s, speciesById('sunperch'), 0.62);
  recordCatch(s, speciesById('lilycarp'), 1.84);
  recordLost(s, 'Line snapped! The Pike Marrow was too much for Twine.');
  recordCatch(s, speciesById('reeddace'), 0.41);
  recordCatch(s, speciesById('lilycarp'), 2.37);
  if (kind === 'cover') {
    s.castIndex = 8; // golden hour
    s.mode = 'fight';
    s.fight = { sp: speciesById('goldkoi'), kg: 2.64, fishX: 668, fishY: WATER_Y - 64, dist: 0.66,
      tension: 0.62, strain: 0, slackT: 0, stamina: 0.72, staminaMax: 1.3, state: 'jump', stateT: 0.4, jumpT: 0.42, dir: 1, reelSpin: 2.1 };
    say(s, 'A Ledger Koi! Keep the needle in the green…', 999);
  } else if (kind === 'bite') {
    s.castIndex = 2; // morning
    s.mode = 'bite';
    s.cast = { phase: 'wait', t: 4, landX: 612, accuracy: 0.92, sp: speciesById('lilycarp'),
      bobber: { x: 612, y: WATER_Y }, dip: 22, shadowX: 604, nibbles: [], biteAt: 4, biteT: 0.1 };
    say(s, 'Perfect cast — right in the spot!', 999);
  } else if (kind === 'catch') {
    s.castIndex = 8;
    const entry = recordCatch(s, speciesById('goldkoi'), 2.64);
    s.lastCatch = entry; s.mode = 'caught';
    say(s, 'Ledger Koi landed!', 999);
  } else if (kind === 'shop') {
    s.castIndex = 12; // dusk, day over
    recordCatch(s, speciesById('duskcat'), 3.18);
    s.mode = 'fight'; overlay = 'dayend';
    s.fight = { sp: speciesById('embertrout'), kg: 1.92, fishX: 726, fishY: WATER_Y - 52, dist: 0.78,
      tension: 0.58, strain: 0, slackT: 0, stamina: 0.5, staminaMax: 1.15, state: 'jump', stateT: 0.4, jumpT: 0.5, dir: 1, reelSpin: 1.2 };
  }
  ripple(612); ripple(668, WATER_Y, true); splash(668, WATER_Y, 18, 1);
}
if (shot) stageShot(shot);

// ---- Frame loop --------------------------------------------------------------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!s.paused) {
    s.t += dt;
    updateFx(dt);
    if (!shot && !s.help) {
      if (s.mode === 'charging' || s.mode === 'flying' || s.mode === 'waiting' || s.mode === 'bite') updateCast(s, dt, input);
      if (s.mode === 'fight') updateFight(s, dt, input);
    }
    if (shot && Math.random() < 0.06) ripple(560 + Math.random() * 220);
  }
  drawScene(ctx, s, phaseOf(s));
  drawAnglerAndLine(ctx, s);
  drawMeters(ctx, s);
  drawBanner(ctx, s);
  drawPanel(ctx, s);
  if (s.mode === 'caught') drawCatchCard(ctx, s);
  if (s.mode === 'shop' || s.mode === 'dayend' || overlay) drawShop(ctx, s, s.mode === 'dayend' || overlay === 'dayend');
  if (s.help) drawHelp(ctx, s);
  if (s.paused) {
    ctx.fillStyle = 'rgba(10,16,24,0.5)'; ctx.fillRect(0, 0, 880, 800);
    ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('⏸ Paused — P to resume', 440, 400); ctx.textAlign = 'left';
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

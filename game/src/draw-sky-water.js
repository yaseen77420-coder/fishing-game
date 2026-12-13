// draw-sky-water.js — the mood: sky that travels dawn→dusk, layered hills,
// pines, and water with depth, wave-light, reeds and lily pads.

import { SCENE_W, WATER_Y, ripples, splashes } from './cast-and-reel.js';
import { SPOTS } from './spots-and-gear.js';

// One palette per time of day: sky top/horizon, sun, hills, water, glow.
export const SKIES = [
  { top: '#7d9fc4', hor: '#f6c99b', sun: '#ffd9a0', sunY: 300, hill1: '#5d7d8c', hill2: '#3f5f63', pine: '#2c4a42', water1: '#4d8296', water2: '#1d4256', glow: 'rgba(255,205,150,' },
  { top: '#6fb3dd', hor: '#cfe9f2', sun: '#fff3c4', sunY: 150, hill1: '#6d9a8c', hill2: '#47755f', pine: '#2e5a44', water1: '#4f9db4', water2: '#1f5468', glow: 'rgba(255,246,200,' },
  { top: '#4f9fd8', hor: '#bfe6f4', sun: '#fffbe0', sunY: 92, hill1: '#77a88e', hill2: '#4c8266', pine: '#2f6046', water1: '#45a3bc', water2: '#1c5a70', glow: 'rgba(255,252,220,' },
  { top: '#7a7fb8', hor: '#f7b267', sun: '#ffb347', sunY: 318, hill1: '#5f6a8a', hill2: '#3f4a63', pine: '#26334d', water1: '#56779b', water2: '#22354f', glow: 'rgba(255,170,90,' },
  { top: '#2e3468', hor: '#c96f4a', sun: '#f4ead2', sunY: 120, hill1: '#3c4066', hill2: '#282c4a', pine: '#181c36', water1: '#3a4a74', water2: '#141c36', glow: 'rgba(244,234,210,' },
];

function pine(ctx, x, y, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x - 2, y - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), yy = y - h * (0.14 + i * 0.26);
    ctx.beginPath(); ctx.moveTo(x - w / 2, yy); ctx.lineTo(x + w / 2, yy); ctx.lineTo(x, yy - h * 0.42); ctx.closePath(); ctx.fill();
  }
}

export function drawScene(ctx, s, phase) {
  const sky = SKIES[phase];
  const t = s.t;
  // Sky
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, sky.top); g.addColorStop(1, sky.hor);
  ctx.fillStyle = g; ctx.fillRect(0, 0, SCENE_W, WATER_Y);
  // Stars at dusk
  if (phase === 4) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i < 70; i++) {
      const x = ((i * 173) % SCENE_W), y = ((i * 97) % 240) + 12;
      ctx.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(t * 1.3 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Sun / moon with halo
  const sunX = 150 + phase * 165;
  const halo = ctx.createRadialGradient(sunX, sky.sunY, 8, sunX, sky.sunY, 150);
  halo.addColorStop(0, sky.glow + '0.55)'); halo.addColorStop(1, sky.glow + '0)');
  ctx.fillStyle = halo; ctx.fillRect(sunX - 160, sky.sunY - 160, 320, 320);
  ctx.fillStyle = sky.sun;
  ctx.beginPath(); ctx.arc(sunX, sky.sunY, phase === 4 ? 26 : 34, 0, 7); ctx.fill();
  if (phase === 4) { ctx.fillStyle = sky.top; ctx.beginPath(); ctx.arc(sunX + 13, sky.sunY - 8, 22, 0, 7); ctx.fill(); }
  // Clouds
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 230 + t * (4 + i)) % (SCENE_W + 240)) - 120, cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 15, 0, 0, 7); ctx.ellipse(cx + 38, cy + 5, 44, 12, 0, 0, 7); ctx.ellipse(cx - 42, cy + 6, 40, 11, 0, 0, 7);
    ctx.fill();
  }
  // Hills + pine shore
  ctx.fillStyle = sky.hill1;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= SCENE_W; x += 40) ctx.lineTo(x, WATER_Y - 96 - Math.sin(x * 0.008 + 1.4) * 44 - Math.sin(x * 0.021) * 14);
  ctx.lineTo(SCENE_W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = sky.hill2;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= SCENE_W; x += 40) ctx.lineTo(x, WATER_Y - 42 - Math.sin(x * 0.011 + 4) * 26);
  ctx.lineTo(SCENE_W, WATER_Y); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = 8 + i * 35 + ((i * 53) % 17);
    pine(ctx, x, WATER_Y - 26 - Math.sin(x * 0.011 + 4) * 26, 44 + ((i * 37) % 40), sky.pine);
  }
  // Water body with depth gradient
  const wg = ctx.createLinearGradient(0, WATER_Y, 0, 800);
  wg.addColorStop(0, sky.water1); wg.addColorStop(1, sky.water2);
  ctx.fillStyle = wg; ctx.fillRect(0, WATER_Y, SCENE_W, 800 - WATER_Y);
  // Sun glitter path
  ctx.fillStyle = sky.glow + '0.35)';
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 7.4;
    const w = 16 + i * 2.6 + Math.sin(t * 2.4 + i * 1.7) * 12;
    ctx.globalAlpha = Math.max(0, 0.5 - i * 0.011);
    ctx.fillRect(sunX - w / 2 + Math.sin(t * 1.6 + i * 2.3) * 9, y, w, 2.6);
  }
  ctx.globalAlpha = 1;
  // Wave lines
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
  for (let r = 0; r < 9; r++) {
    const y = WATER_Y + 22 + r * 38;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 26) {
      const yy = y + Math.sin(x * 0.03 + t * 1.8 + r * 1.9) * 3;
      x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
    }
    ctx.globalAlpha = 0.5 - r * 0.045; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Surface line
  ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(0, WATER_Y - 1.5, SCENE_W, 3);

  drawReedsAndLilies(ctx, t, phase);
  drawSpotMarkers(ctx, s, t);
  drawDock(ctx, phase);
  // Ripples + splash droplets
  for (const r of ripples) {
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, r.a)})`; ctx.lineWidth = r.big ? 3.4 : 2.2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.26, 0, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.62, r.r * 0.16, 0, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,250,255,0.92)';
  for (const p of splashes) { ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill(); }
}

function drawReedsAndLilies(ctx, t, phase) {
  // Reed bed at the shallows (left of Lily Cove)
  ctx.strokeStyle = phase >= 3 ? '#2e4a3a' : '#3f7a4d'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 372 + i * 6.4 + ((i * 29) % 9);
    const h = 62 + ((i * 41) % 48);
    const sway = Math.sin(t * 1.4 + i * 0.8) * 5;
    ctx.beginPath(); ctx.moveTo(x, WATER_Y + 16);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y - h * 0.6, x + sway, WATER_Y - h); ctx.stroke();
    if (i % 4 === 0) { ctx.fillStyle = '#6b4a2a'; ctx.fillRect(x + sway - 3, WATER_Y - h - 12, 6, 20); }
  }
  // Lily pads with two blooms in the cove
  for (let i = 0; i < 9; i++) {
    const x = 545 + ((i * 67) % 150), y = WATER_Y + 26 + ((i * 43) % 74);
    const r = 17 + ((i * 31) % 14);
    ctx.fillStyle = i % 2 ? '#3e7d4e' : '#4c9159';
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.42, 0, 0.35, Math.PI * 2 - 0.35); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    if (i === 2 || i === 6) {
      ctx.fillStyle = '#f6b8d0';
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2 + t * 0.1;
        ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 7, y - 6 + Math.sin(a) * 3, 7, 4.4, a, 0, 7); ctx.fill();
      }
      ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(x, y - 6, 4, 0, 7); ctx.fill();
    }
  }
}

function drawSpotMarkers(ctx, s, t) {
  ctx.textAlign = 'center';
  for (const spot of SPOTS) {
    const active = s.spotId === spot.id;
    const bob = Math.sin(t * 2 + spot.x) * 3;
    // small wooden sign-buoy
    ctx.fillStyle = active ? '#ffd94d' : 'rgba(240,235,220,0.85)';
    ctx.strokeStyle = 'rgba(40,30,18,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(spot.x, WATER_Y - 26 + bob, active ? 15 : 12, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2c2114'; ctx.font = `bold ${active ? 17 : 14}px Georgia, serif`;
    ctx.fillText(spot.key, spot.x, WATER_Y - 20 + bob);
    if (active) {
      ctx.strokeStyle = 'rgba(255,217,77,0.75)'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(spot.x, WATER_Y + 4, 52 + Math.sin(t * 2.6) * 7, 12, 0, 0, 7); ctx.stroke();
    }
    if (active && (s.mode === 'aim' || s.mode === 'charging')) {
      ctx.fillStyle = 'rgba(20,26,34,0.72)';
      const label = `${spot.name} · ${spot.depth.toFixed(1)} m`;
      ctx.font = 'bold 16px Georgia, serif';
      const w = ctx.measureText(label).width + 22;
      ctx.beginPath(); ctx.roundRect(spot.x - w / 2, WATER_Y - 78 + bob, w, 28, 8); ctx.fill();
      ctx.fillStyle = '#ffe9b0'; ctx.fillText(label, spot.x, WATER_Y - 58 + bob);
    }
  }
  ctx.textAlign = 'left';
}

function drawDock(ctx, phase) {
  const dark = phase >= 3;
  // posts
  ctx.fillStyle = dark ? '#3a2c20' : '#5a4230';
  for (const x of [52, 150, 248, 318]) ctx.fillRect(x, 468, 15, 150);
  // planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? (dark ? '#5c4632' : '#8a6a4a') : (dark ? '#6b5138' : '#9c7a55');
    ctx.fillRect(18 + i * 38, 452, 35, 18);
  }
  ctx.fillStyle = dark ? '#4a3828' : '#75573c'; ctx.fillRect(14, 468, 348, 9);
  // lantern post + glow (lit from golden hour)
  ctx.fillStyle = '#3a2c20'; ctx.fillRect(44, 356, 7, 98);
  ctx.fillRect(44, 356, 30, 6);
  if (phase >= 3) {
    const lg = ctx.createRadialGradient(76, 386, 4, 76, 386, 95);
    lg.addColorStop(0, 'rgba(255,190,90,0.75)'); lg.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = lg; ctx.fillRect(-20, 290, 195, 195);
  }
  ctx.fillStyle = phase >= 3 ? '#ffd98a' : '#d8cfb8';
  ctx.beginPath(); ctx.roundRect(66, 368, 20, 30, 5); ctx.fill();
  ctx.strokeStyle = '#2c2114'; ctx.lineWidth = 2.4; ctx.stroke();
  // creel basket on the dock
  ctx.fillStyle = dark ? '#7a5c34' : '#a87f45';
  ctx.beginPath(); ctx.moveTo(118, 452); ctx.lineTo(128, 416); ctx.lineTo(176, 416); ctx.lineTo(186, 452); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,48,20,0.65)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(124 - i * 2, 426 + i * 9); ctx.lineTo(180 + i * 2, 426 + i * 9); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(152, 416, 24, Math.PI, 0); ctx.stroke();
}

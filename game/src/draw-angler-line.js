// draw-angler-line.js — the angler, a rod that bends under load, a line whose
// sag or strain you can read at a glance, plus meters, banners and the card.

import { WATER_Y, HAND, rodTip } from './cast-and-reel.js';
import { drawFish, drawShadow } from './draw-fish.js';
import { rarityStars } from './species.js';
import { creelWorth } from './lake-state.js';

export function bendOf(s) {
  if (s.mode === 'charging') return 0.15 + s.cast.power * 0.55;
  if (s.mode === 'fight') return 0.25 + s.fight.tension * 0.75;
  if (s.mode === 'bite') return 0.55;
  if (s.mode === 'waiting' || s.mode === 'flying') return 0.18;
  return 0.06 + Math.sin(s.t * 1.2) * 0.02;
}

// Where the line ends right now, or null when nothing is cast.
export function lineEnd(s) {
  if (s.mode === 'fight') return { x: s.fight.fishX - 30, y: s.fight.fishY - 4 };
  if (s.cast && (s.mode === 'flying' || s.mode === 'waiting' || s.mode === 'bite'))
    return { x: s.cast.bobber.x, y: s.cast.bobber.y + (s.cast.dip || 0) };
  return null;
}

export function drawAnglerAndLine(ctx, s) {
  const bend = bendOf(s);
  const tip = rodTip(bend);
  const end = lineEnd(s);

  // Underwater shadow closing on the bobber, then the hooked fish itself.
  if ((s.mode === 'waiting' || s.mode === 'bite') && s.cast) {
    drawShadow(ctx, s.cast.sp, 1.4, s.cast.shadowX, WATER_Y + 52, s.cast.shadowX > s.cast.landX, s.t);
    drawShadow(ctx, s.cast.sp, 0.7, s.cast.shadowX + 120, WATER_Y + 96, true, s.t + 2);
  }
  if (s.mode === 'fight') {
    const f = s.fight;
    const angle = f.state === 'jump' ? Math.cos(f.jumpT * Math.PI) * -0.85 : Math.sin(s.t * 4) * 0.14;
    drawFish(ctx, f.sp, f.kg, f.fishX, f.fishY, f.state === 'run' && f.dir > 0, angle);
  }

  // Line: slack = deep sag, taut = near-straight and pale with strain.
  if (end) {
    const tension = s.mode === 'fight' ? s.fight.tension : s.mode === 'bite' ? 0.7 : 0.22;
    const sag = Math.max(4, 120 * (1 - Math.min(1, tension)));
    const midX = (tip.x + end.x) / 2, midY = Math.max(tip.y, end.y) + sag;
    ctx.strokeStyle = tension > 0.92 ? 'rgba(255,120,90,0.95)' : 'rgba(245,248,250,0.9)';
    ctx.lineWidth = tension > 0.92 ? 2.6 : 1.9;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY, end.x, end.y); ctx.stroke();
  }

  // Bobber
  if (s.cast && (s.mode === 'flying' || s.mode === 'waiting' || s.mode === 'bite')) {
    const b = s.cast.bobber, dip = s.cast.dip || 0;
    ctx.save(); ctx.translate(b.x, b.y + dip + Math.sin(s.t * 2.6) * 2);
    ctx.fillStyle = '#e23b3b'; ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f7f3e8'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = 'rgba(30,25,18,0.6)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, 7); ctx.stroke();
    ctx.fillStyle = '#2c2114'; ctx.fillRect(-1.6, -24, 3.2, 14);
    ctx.fillStyle = '#ffd94d'; ctx.beginPath(); ctx.arc(0, -26, 4.4, 0, 7); ctx.fill();
    ctx.restore();
    if (s.mode === 'bite') {
      const pop = 1 + Math.sin(s.t * 18) * 0.12;
      ctx.save(); ctx.translate(b.x + 34, WATER_Y - 74); ctx.scale(pop, pop);
      ctx.fillStyle = '#e23b3b'; ctx.beginPath(); ctx.arc(0, 0, 27, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 40px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('!', 0, 15); ctx.restore(); ctx.textAlign = 'left';
      ctx.fillStyle = '#fff'; ctx.font = 'bold 25px Georgia, serif'; ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 6;
      ctx.fillText('STRIKE!  SPACE / CLICK', b.x, WATER_Y - 122);
      ctx.shadowBlur = 0; ctx.textAlign = 'left';
    }
  }

  drawAngler(ctx, s, tip);
  // Rod over the hands, bending toward the fish.
  ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(HAND.x - 26, HAND.y + 14);
  ctx.quadraticCurveTo(HAND.x + 62, HAND.y - 96 + bend * 30, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = '#7a5636'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(HAND.x + 8, HAND.y - 22);
  ctx.quadraticCurveTo(HAND.x + 70, HAND.y - 100 + bend * 32, tip.x, tip.y); ctx.stroke();
  // Reel
  ctx.fillStyle = '#2c3440'; ctx.beginPath(); ctx.arc(HAND.x + 4, HAND.y + 16, 12, 0, 7); ctx.fill();
  ctx.strokeStyle = '#c8b280'; ctx.lineWidth = 2.6;
  const spin = s.mode === 'fight' ? s.fight.reelSpin : 0;
  ctx.beginPath(); ctx.moveTo(HAND.x + 4, HAND.y + 16);
  ctx.lineTo(HAND.x + 4 + Math.cos(spin) * 11, HAND.y + 16 + Math.sin(spin) * 11); ctx.stroke();
}

function drawAngler(ctx, s, tip) {
  const x = 252, feet = 452, lean = bendOf(s) * 9;
  ctx.save(); ctx.translate(x, feet);
  ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(2, 3, 40, 7, 0, 0, 7); ctx.fill();
  // legs + boots
  ctx.strokeStyle = '#3d4a5c'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -52); ctx.lineTo(-13, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -52); ctx.lineTo(17, -4); ctx.stroke();
  ctx.fillStyle = '#2c2114'; ctx.fillRect(-24, -9, 22, 9); ctx.fillRect(9, -9, 22, 9);
  // coat body leaning into the fight
  ctx.fillStyle = '#b8542e';
  ctx.beginPath();
  ctx.moveTo(-19, -50); ctx.quadraticCurveTo(-22 + lean, -104, -6 + lean, -122);
  ctx.lineTo(17 + lean, -120); ctx.quadraticCurveTo(24, -84, 19, -50);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9c4525'; ctx.fillRect(-19, -58, 38, 9);           // belt
  ctx.fillStyle = '#e8d9b0'; ctx.fillRect(-3 + lean * 0.6, -118, 7, 58); // shirt stripe
  // arms to the rod grip
  ctx.strokeStyle = '#b8542e'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(10 + lean, -110); ctx.lineTo(HAND.x - x + 2, HAND.y - feet + 2); ctx.stroke();
  ctx.strokeStyle = '#a34a28';
  ctx.beginPath(); ctx.moveTo(4 + lean, -102); ctx.lineTo(HAND.x - x - 14, HAND.y - feet + 12); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(HAND.x - x + 2, HAND.y - feet + 2, 7.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(HAND.x - x - 14, HAND.y - feet + 12, 7, 0, 7); ctx.fill();
  // head, beard, wide hat
  ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(6 + lean, -136, 16, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.beginPath(); ctx.arc(11 + lean, -126, 12, 0.15, Math.PI - 0.4); ctx.fill();
  ctx.fillStyle = '#17202a'; ctx.beginPath(); ctx.arc(15 + lean, -140, 2.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a5c34';
  ctx.beginPath(); ctx.ellipse(5 + lean, -149, 30, 7, -0.06, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(5 + lean, -150, 16, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#b8542e'; ctx.fillRect(-11 + lean, -154, 32, 6);
  ctx.restore();
}

// ---- Meters, banners, cards -------------------------------------------------

function meter(ctx, x, y, w, frac, label, zones) {
  ctx.fillStyle = 'rgba(16,24,32,0.78)';
  ctx.beginPath(); ctx.roundRect(x - 12, y - 34, w + 24, 62, 12); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 17px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - 12);
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y, w, 16, 8); ctx.fill();
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.roundRect(x + a * w, y, (b - a) * w, 16, 8); ctx.fill();
  }
  const nx = x + Math.min(1.08, frac) * w;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#17202a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(nx, y - 5); ctx.lineTo(nx - 7, y - 15); ctx.lineTo(nx + 7, y - 15); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(nx - 2, y - 4, 4, 24);
  ctx.textAlign = 'left';
}

export function drawMeters(ctx, s) {
  if (s.mode === 'charging') {
    meter(ctx, 300, 726, 380, s.cast.power, 'CAST POWER — release to throw!', [[0.55, 0.85, 'rgba(90,200,120,0.55)'], [0.85, 1, 'rgba(230,90,70,0.5)']]);
  }
  if (s.mode === 'fight') {
    const f = s.fight;
    const label = f.state === 'run' ? 'IT RUNS!  Ease off…' : f.state === 'jump' ? 'IT JUMPS!  Keep tension…' : 'HOLD to reel — keep the needle green';
    meter(ctx, 270, 716, 420, f.tension / 1.15, label, [[0.3, 0.8, 'rgba(90,200,120,0.6)'], [0.85, 1, 'rgba(230,60,50,0.65)']]);
    // stamina pips + species tag
    ctx.fillStyle = 'rgba(16,24,32,0.78)';
    ctx.beginPath(); ctx.roundRect(270 - 12, 648, 444, 40, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(`${f.sp.name} · ${f.kg.toFixed(2)} kg`, 274, 675);
    const pips = 8, lit = Math.ceil((f.stamina / f.staminaMax) * pips);
    for (let i = 0; i < pips; i++) {
      ctx.fillStyle = i < lit ? '#ffd94d' : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(560 + i * 19, 668, 7, 0, 7); ctx.fill();
    }
    if (f.strain > 0.12) {
      ctx.fillStyle = '#ff6b57'; ctx.font = 'bold 21px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('⚠ LINE STRAINING — RELEASE!', 480, 622); ctx.textAlign = 'left';
    }
  }
}

export function drawBanner(ctx, s) {
  if (!s.message || s.t > s.messageUntil) return;
  ctx.font = 'bold 23px Georgia, serif'; ctx.textAlign = 'center';
  const w = Math.min(820, ctx.measureText(s.message).width + 44);
  ctx.fillStyle = 'rgba(16,24,32,0.82)';
  ctx.beginPath(); ctx.roundRect(440 - w / 2, 26, w, 46, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#fff6dd'; ctx.fillText(s.message, 440, 57);
  ctx.textAlign = 'left';
}

export function drawCatchCard(ctx, s) {
  const c = s.lastCatch; if (!c) return;
  const x = 190, y = 138, w = 500, h = 372;
  ctx.fillStyle = 'rgba(10,16,24,0.45)'; ctx.fillRect(0, 0, 880, 800);
  ctx.fillStyle = '#fdf6e0'; ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#8a6a3a'; ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('— ENTERED IN THE LEDGER —', x + w / 2, y + 40);
  // water band with the fish in it
  const g = ctx.createLinearGradient(0, y + 58, 0, y + 196);
  g.addColorStop(0, '#5d9db4'); g.addColorStop(1, '#27586e');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x + 28, y + 58, w - 56, 138, 14); ctx.fill();
  drawFish(ctx, c.sp, c.kg, x + w / 2, y + 127, false, Math.sin(s.t * 2.2) * 0.05);
  ctx.fillStyle = '#2c2114'; ctx.font = 'bold 38px Georgia, serif';
  ctx.fillText(c.sp.name, x + w / 2, y + 242);
  ctx.font = 'bold 24px Georgia, serif'; ctx.fillStyle = '#b8860b';
  ctx.fillText(rarityStars(c.sp), x + w / 2, y + 272);
  ctx.fillStyle = '#2c2114'; ctx.font = '23px Georgia, serif';
  ctx.fillText(`${c.kg.toFixed(2)} kg  ·  worth ${c.value} coins`, x + w / 2, y + 304);
  ctx.fillStyle = '#2e4a3a';
  ctx.beginPath(); ctx.roundRect(x + 70, y + h - 58, w - 140, 40, 12); ctx.fill();
  ctx.font = 'bold 20px Georgia, serif'; ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`🧺 Creel now ${s.creel.length} fish · worth ${creelWorth(s)} coins`, x + w / 2, y + h - 32);
  ctx.fillStyle = '#fff6dd'; ctx.font = 'bold 19px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6;
  ctx.fillText('SPACE / CLICK to cast again', x + w / 2, y + h + 36);
  ctx.shadowBlur = 0;
  ctx.textAlign = 'left';
}

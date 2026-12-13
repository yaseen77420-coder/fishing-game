// draw-fish.js — paints each species so it reads as itself: deep perch,
// long pike, whiskered catfish, plated sturgeon, patched koi…

const SHAPES = { // length/height ratio and nose pointiness per body plan
  deep: { ratio: 1.7, nose: 0.55 }, slim: { ratio: 2.9, nose: 0.8 },
  round: { ratio: 2.1, nose: 0.62 }, long: { ratio: 3.6, nose: 0.95 },
};

export const fishLength = (sp, kg) => 44 + Math.cbrt(kg) * 46;

// Draw a fish centred at (x,y), facing left when flip=false. angle in radians.
export function drawFish(ctx, sp, kg, x, y, flip = false, angle = 0, alpha = 1) {
  const L = fishLength(sp, kg);
  const H = L / SHAPES[sp.shape].ratio;
  const nose = SHAPES[sp.shape].nose;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(angle); ctx.scale(flip ? -1 : 1, 1);
  ctx.globalAlpha = alpha;

  // Tail fin (behind body)
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  if (sp.tail === 'shark') {           // sturgeon: big upper lobe
    ctx.moveTo(L * 0.42, 0); ctx.lineTo(L * 0.72, -H * 0.85); ctx.lineTo(L * 0.66, H * 0.1); ctx.lineTo(L * 0.58, H * 0.55);
  } else if (sp.tail === 'fork') {
    ctx.moveTo(L * 0.4, 0); ctx.lineTo(L * 0.68, -H * 0.62); ctx.lineTo(L * 0.56, 0); ctx.lineTo(L * 0.68, H * 0.62);
  } else {                              // fan
    ctx.moveTo(L * 0.4, 0); ctx.quadraticCurveTo(L * 0.74, -H * 0.7, L * 0.7, 0);
    ctx.quadraticCurveTo(L * 0.74, H * 0.7, L * 0.4, 0);
  }
  ctx.closePath(); ctx.fill();

  // Dorsal fin
  ctx.beginPath();
  ctx.moveTo(-L * 0.18, -H * 0.42);
  ctx.quadraticCurveTo(L * 0.05, -H * 0.95, L * 0.34, -H * 0.36);
  ctx.quadraticCurveTo(L * 0.05, -H * 0.5, -L * 0.18, -H * 0.42);
  ctx.fill();

  // Body
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-L / 2, 0);
  ctx.quadraticCurveTo(-L * nose * 0.42, -H * 0.58, L * 0.08, -H * 0.5);
  ctx.quadraticCurveTo(L * 0.44, -H * 0.34, L * 0.48, 0);
  ctx.quadraticCurveTo(L * 0.44, H * 0.34, L * 0.08, H * 0.5);
  ctx.quadraticCurveTo(-L * nose * 0.42, H * 0.58, -L / 2, 0);
  ctx.closePath(); ctx.fill();

  // Patterns, clipped to the body
  ctx.save(); ctx.clip();
  if (sp.pattern === 'bars') {
    ctx.fillStyle = 'rgba(120,52,16,0.5)';
    for (let i = 0; i < 5; i++) ctx.fillRect(-L * 0.3 + i * L * 0.17, -H / 2, L * 0.07, H);
  } else if (sp.pattern === 'stripe') {
    ctx.fillStyle = 'rgba(70,110,60,0.65)'; ctx.fillRect(-L / 2, -H * 0.09, L, H * 0.18);
  } else if (sp.pattern === 'scales' || sp.pattern === 'plates') {
    ctx.strokeStyle = sp.pattern === 'plates' ? 'rgba(240,242,250,0.75)' : 'rgba(120,70,25,0.45)';
    ctx.lineWidth = sp.pattern === 'plates' ? 3 : 1.6;
    for (let r = -1; r <= 1; r++) for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(-L * 0.32 + i * L * 0.15 + (r % 2) * 6, r * H * 0.3, H * 0.2, 0.3, Math.PI - 0.3); ctx.stroke();
    }
  } else if (sp.pattern === 'spots' || sp.pattern === 'embers') {
    ctx.fillStyle = sp.pattern === 'embers' ? 'rgba(255,110,50,0.9)' : 'rgba(232,238,190,0.8)';
    const pts = [[-0.3, -0.2], [-0.12, 0.12], [0.02, -0.28], [0.16, 0.05], [0.3, -0.15], [-0.2, 0.3], [0.24, 0.3], [0.38, 0.02]];
    for (const [px, py] of pts) { ctx.beginPath(); ctx.arc(px * L, py * H, H * 0.09, 0, 7); ctx.fill(); }
  } else if (sp.pattern === 'koi') {
    ctx.fillStyle = '#e2703a';
    for (const [px, py, r] of [[-0.28, -0.15, 0.3], [0.05, 0.18, 0.36], [0.32, -0.2, 0.26]]) {
      ctx.beginPath(); ctx.ellipse(px * L, py * H, r * H, r * H * 0.7, 0.4, 0, 7); ctx.fill();
    }
    ctx.fillStyle = '#e8b23a';
    ctx.beginPath(); ctx.ellipse(-0.05 * L, -0.3 * H, H * 0.22, H * 0.14, -0.3, 0, 7); ctx.fill();
  } else if (sp.pattern === 'shine') {
    ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fillRect(-L / 2, -H * 0.32, L, H * 0.16);
    ctx.fillStyle = 'rgba(90,170,200,0.6)'; ctx.fillRect(-L / 2, H * 0.05, L, H * 0.12);
  }
  ctx.restore();

  // Pectoral fin, gill curve, eye, mouth
  ctx.fillStyle = sp.fin;
  ctx.beginPath(); ctx.ellipse(-L * 0.14, H * 0.24, L * 0.13, H * 0.16, 0.7, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(-L * 0.26, 0, H * 0.42, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-L * 0.37, -H * 0.14, Math.max(3, H * 0.11), 0, 7); ctx.fill();
  ctx.fillStyle = '#17202a'; ctx.beginPath(); ctx.arc(-L * 0.385, -H * 0.14, Math.max(1.8, H * 0.06), 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (sp.jaw) { ctx.moveTo(-L / 2, H * 0.05); ctx.lineTo(-L * 0.3, H * 0.12); }   // pike grin
  else ctx.arc(-L * 0.46, H * 0.08, H * 0.12, 0.4, 2.2);
  ctx.stroke();
  if (sp.whiskers) {
    ctx.strokeStyle = sp.fin; ctx.lineWidth = 2.4;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(-L * 0.47, H * 0.1);
      ctx.quadraticCurveTo(-L * 0.62, H * (0.1 + 0.22 * s), -L * 0.72, H * (0.16 + 0.3 * s)); ctx.stroke();
    }
  }
  ctx.restore();
}

// Dark silhouette gliding under the surface before the bite.
export function drawShadow(ctx, sp, kg, x, y, flip, t) {
  const L = fishLength(sp, kg) * 1.05;
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.7 + x * 0.01) * 4);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.fillStyle = 'rgba(10,34,44,0.42)';
  ctx.beginPath(); ctx.ellipse(0, 0, L / 2, L / 6.4, 0, 0, 7); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L * 0.42, 0); ctx.lineTo(L * 0.68, -L * 0.14); ctx.lineTo(L * 0.68, L * 0.14);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

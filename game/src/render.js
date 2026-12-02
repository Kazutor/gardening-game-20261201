// Kebun Senja — rendering: everything the player sees, drawn on one
// canvas. Dusk sky, the 7-day season calendar, the seed shop, the beds
// with their crops at four growth stages, the harvest basket, the warung
// order, and the watering can that follows the cursor. All art is drawn
// in code; the game loads no images.
import {
  CANVAS_W, CANVAS_H, CROPS, cropById, SEASON_DAYS, RAIN_DAY,
  CAN_MAX, SEED_PANEL, BASKET_PANEL, END_DAY_BUTTON, MESSAGE_BAR,
} from './config.js';
import { state } from './state.js';
import { inRect } from './input.js';
import { plotRect, seedRowRect, canButtonRect, wellButtonRect } from './layout.js';

let ctx = null;

export function attachRenderer(canvas) {
  ctx = canvas.getContext('2d');
}

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// One plant, rooted at (x, y), drawn at scale s: stage 0 is three seeds
// in the soil, 1 a sprout, 2 a young plant, 3 the fruiting plant with
// its crop's own fruit shape — chilli pods, corn cobs, carrot roots,
// aubergine ovals, tomato and spinach rounds. A crop is recognisable at
// every stage by its leaf and fruit colours.
export function drawPlant(x, y, s, crop, stage) {
  const c = crop;
  ctx.save();
  ctx.translate(x, y);
  if (stage === 0) {
    ctx.fillStyle = '#5b4636';
    for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -4, 4, 0, 7); ctx.fill(); }
  } else if (stage === 1) {
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16 * s); ctx.stroke();
    ctx.fillStyle = c.leaf;
    ctx.beginPath(); ctx.ellipse(-8, -14 * s, 9, 5, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8, -14 * s, 9, 5, 0.5, 0, 7); ctx.fill();
  } else if (stage === 2) {
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30 * s); ctx.stroke();
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, rot] of [[-14, -22, -0.7], [14, -24, 0.7], [-6, -32, -0.2], [8, -30, 0.3]]) {
      ctx.beginPath(); ctx.ellipse(dx * s, dy * s, 12 * s, 6 * s, rot, 0, 7); ctx.fill();
    }
  } else {
    ctx.strokeStyle = c.leaf; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -38 * s); ctx.stroke();
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, rot] of [[-18, -28, -0.7], [18, -30, 0.7], [-8, -40, -0.2], [10, -38, 0.3], [0, -20, 0]]) {
      ctx.beginPath(); ctx.ellipse(dx * s, dy * s, 13 * s, 7 * s, rot, 0, 7); ctx.fill();
    }
    ctx.fillStyle = c.fruit;
    if (c.id === 'cabai') {
      for (const [dx, dy] of [[-12, -26], [10, -30], [0, -18]]) {
        ctx.beginPath(); ctx.ellipse(dx * s, dy * s, 4 * s, 9 * s, 0.4, 0, 7); ctx.fill();
      }
    } else if (c.id === 'jagung') {
      ctx.beginPath(); ctx.ellipse(0, -30 * s, 8 * s, 14 * s, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6 * s, -40 * s); ctx.lineTo(6 * s, -20 * s); ctx.stroke();
    } else if (c.id === 'wortel') {
      ctx.beginPath();
      ctx.moveTo(-7 * s, -26 * s); ctx.lineTo(7 * s, -26 * s); ctx.lineTo(0, -6 * s);
      ctx.closePath(); ctx.fill();
    } else if (c.id === 'terong') {
      for (const [dx, dy] of [[-10, -28], [10, -32]]) {
        ctx.beginPath(); ctx.ellipse(dx * s, dy * s, 7 * s, 11 * s, 0.3, 0, 7); ctx.fill();
      }
    } else {
      for (const [dx, dy] of [[-12, -28], [10, -32], [0, -20]]) {
        ctx.beginPath(); ctx.arc(dx * s, dy * s, 7 * s, 0, 7); ctx.fill();
      }
    }
  }
  ctx.restore();
}

// The watering can, with its water level showing how much is left.
export function drawCan(x, y, s, waterFrac) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#38bdf8';
  rr(-26, -16, 34, 26, 6); ctx.fill();
  ctx.fillStyle = '#0284c7'; rr(-26, -16, 34, 8, 6); ctx.fill();
  ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(8, -8); ctx.lineTo(26, -18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-26, -10); ctx.quadraticCurveTo(-40, -12, -38, 2); ctx.stroke();
  ctx.fillStyle = '#bae6fd';
  const wl = 18 * waterFrac;
  rr(-22, 4 - wl, 26, wl, 3); ctx.fill();
  ctx.restore();
}

function drawTopBar() {
  ctx.fillStyle = 'rgba(20,12,32,0.82)';
  rr(12, 12, 1256, 64, 12); ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🌇 KEBUN SENJA', 28, 46);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#fcd34d';
  ctx.fillText(`Hari ${Math.min(state.day, SEASON_DAYS)} / ${SEASON_DAYS}  ·  Musim Hujan`, 260, 46);
  ctx.fillStyle = '#fff';
  ctx.fillText(`💰 Rp${state.coins}`, 520, 46);
  ctx.fillStyle = '#0c4a6e'; rr(660, 30, 130, 20, 10); ctx.fill();
  ctx.fillStyle = '#38bdf8'; rr(660, 30, 130 * (state.water / CAN_MAX), 20, 10); ctx.fill();
  ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillText(`💧 ${state.water}/${CAN_MAX}`, 800, 46);
  ctx.fillStyle = '#fde68a'; ctx.font = '15px system-ui, sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`Panen: ${state.harvested}  ·  Hasil: Rp${state.earned}`, 1252, 46);
  ctx.textAlign = 'left';
}

function drawCalendar() {
  ctx.fillStyle = 'rgba(20,12,32,0.72)';
  rr(12, 84, 1256, 30, 8); ctx.fill();
  ctx.fillStyle = '#e7d8ff'; ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillText('KALENDER MUSIM', 24, 99);
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const x = 170 + (d - 1) * 92;
    const today = d === Math.min(state.day, SEASON_DAYS);
    const past = d < state.day;
    ctx.fillStyle = today ? '#f59e0b' : past ? '#166534' : 'rgba(255,255,255,0.14)';
    rr(x, 89, 80, 20, 6); ctx.fill();
    ctx.fillStyle = today ? '#1c0f2e' : '#fff';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((d === RAIN_DAY ? '☔ ' : '') + 'Hari ' + d + (past ? ' ✓' : ''), x + 40, 99);
  }
  ctx.textAlign = 'left';
}

function drawSeedShop() {
  ctx.fillStyle = 'rgba(20,12,32,0.78)';
  rr(SEED_PANEL.x, SEED_PANEL.y, SEED_PANEL.w, SEED_PANEL.h, 12); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🌱 TOKO BENIH', SEED_PANEL.x + 14, SEED_PANEL.y + 24);
  ctx.fillStyle = '#cbd5e1'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Klik: pilih · Shift+klik: beli', SEED_PANEL.x + 14, SEED_PANEL.y + 42);
  CROPS.forEach((c, s) => {
    const row = seedRowRect(s);
    const sel = state.selectedSeed === c.id;
    ctx.fillStyle = sel ? 'rgba(245,158,11,0.35)' : 'rgba(255,255,255,0.08)';
    rr(row.x, row.y, row.w, row.h, 8); ctx.fill();
    if (sel) {
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
      rr(row.x, row.y, row.w, row.h, 8); ctx.stroke();
    }
    drawPlant(row.x + 26, row.y + 46, 0.55, c, 3);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(c.name, row.x + 54, row.y + 20);
    ctx.fillStyle = '#fcd34d'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(`Rp${c.seed} · ${c.days}h · jual Rp${c.sell}`, row.x + 54, row.y + 40);
    ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('×' + (state.seeds[c.id] || 0), row.x + row.w - 12, row.y + 20);
    ctx.textAlign = 'left';
  });
  const canBtn = canButtonRect();
  ctx.fillStyle = state.tool === 'can' ? 'rgba(56,189,248,0.4)' : 'rgba(255,255,255,0.08)';
  rr(canBtn.x, canBtn.y, canBtn.w, canBtn.h, 8); ctx.fill();
  drawCan(canBtn.x + 30, canBtn.y + 24, 0.7, state.water / CAN_MAX);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Ember Siram  [1]', canBtn.x + 58, canBtn.y + 24);
  const wellBtn = wellButtonRect();
  ctx.fillStyle = 'rgba(56,189,248,0.25)';
  rr(wellBtn.x, wellBtn.y, wellBtn.w, wellBtn.h, 8); ctx.fill();
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.5;
  rr(wellBtn.x, wellBtn.y, wellBtn.w, wellBtn.h, 8); ctx.stroke();
  ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 14px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('⛲ SUMUR — isi ember', wellBtn.x + wellBtn.w / 2, wellBtn.y + 24);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cbd5e1'; ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Spasi: akhiri hari · R: ulang', SEED_PANEL.x + 14, SEED_PANEL.y + 532);
  ctx.fillText('Panen siap: klik tanaman berbuah.', SEED_PANEL.x + 14, SEED_PANEL.y + 550);
}

function drawBeds() {
  for (let i = 0; i < state.plots.length; i++) {
    const r = plotRect(i);
    const p = state.plots[i];
    ctx.fillStyle = '#5b4636'; rr(r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.fillStyle = p.moisture > 50 ? '#6b4a2f' : '#7a5a3c';
    rr(r.x + 6, r.y + 6, r.w - 12, r.h - 12, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 3;
    for (const fy of [r.y + 34, r.y + 66, r.y + 98]) {
      ctx.beginPath(); ctx.moveTo(r.x + 12, fy); ctx.lineTo(r.x + r.w - 12, fy); ctx.stroke();
    }
    if (p.crop) {
      const c = cropById(p.crop);
      drawPlant(r.x + r.w / 2, r.y + r.h - 18, 1.15, c, p.stage);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      rr(r.x + 10, r.y + r.h - 12, r.w - 20, 6, 3); ctx.fill();
      ctx.fillStyle = p.moisture > 50 ? '#38bdf8' : '#f59e0b';
      rr(r.x + 10, r.y + r.h - 12, (r.w - 20) * (p.moisture / 100), 6, 3); ctx.fill();
      if (p.stage >= 3) {
        ctx.fillStyle = '#facc15'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✓ SIAP PANEN', r.x + r.w / 2, r.y + 20);
        ctx.textAlign = 'left';
      } else {
        ctx.fillStyle = '#fff'; ctx.font = '12px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${c.name} · ${p.growth}/${c.days} hari`, r.x + r.w / 2, r.y + 20);
        ctx.textAlign = 'left';
      }
    } else {
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('petak kosong', r.x + r.w / 2, r.y + r.h / 2 + 4);
      ctx.textAlign = 'left';
    }
    if (inRect(state.mouse.x, state.mouse.y, r) && !state.over) {
      ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 3;
      rr(r.x, r.y, r.w, r.h, 10); ctx.stroke();
    }
  }
}

function drawBasketAndOrder() {
  ctx.fillStyle = 'rgba(20,12,32,0.78)';
  rr(BASKET_PANEL.x, BASKET_PANEL.y, BASKET_PANEL.w, BASKET_PANEL.h, 12); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('🧺 PANEN', BASKET_PANEL.x + 14, BASKET_PANEL.y + 24);
  let by = BASKET_PANEL.y + 52;
  let any = false;
  for (const c of CROPS) {
    const n = state.basket[c.id] || 0;
    if (!n) continue;
    any = true;
    ctx.fillStyle = '#fff'; ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`${c.name} ×${n}`, BASKET_PANEL.x + 14, by);
    ctx.fillStyle = '#fcd34d'; ctx.textAlign = 'right';
    ctx.fillText(`Rp${n * c.sell}`, BASKET_PANEL.x + BASKET_PANEL.w - 14, by);
    ctx.textAlign = 'left';
    by += 26;
  }
  if (!any) {
    ctx.fillStyle = '#cbd5e1'; ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('Belum ada panen.', BASKET_PANEL.x + 14, by);
    by += 26;
  }
  by += 12;
  ctx.fillStyle = '#fde68a'; ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('📋 PESANAN WARUNG', BASKET_PANEL.x + 14, by);
  by += 24;
  const o = state.order;
  if (o) {
    const c = cropById(o.crop);
    ctx.fillStyle = o.done ? '#4ade80' : '#fff'; ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(o.buyer, BASKET_PANEL.x + 14, by); by += 20;
    ctx.fillText(`${o.qty}× ${c.name}  →  +Rp${o.bonus}`, BASKET_PANEL.x + 14, by); by += 20;
    ctx.fillStyle = o.done ? '#4ade80' : '#fcd34d'; ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(o.done ? '✓ SELESAI' : `Punya: ${state.basket[o.crop] || 0}/${o.qty}`, BASKET_PANEL.x + 14, by);
    by += 30;
  }
  ctx.fillStyle = '#cbd5e1'; ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Tanam cepat panen', BASKET_PANEL.x + 14, by); by += 18;
  ctx.fillText('untuk pesanan, atau', BASKET_PANEL.x + 14, by); by += 18;
  ctx.fillText('tanam lama untuk', BASKET_PANEL.x + 14, by); by += 18;
  ctx.fillText('untung lebih besar.', BASKET_PANEL.x + 14, by); by += 18;
  ctx.fillText('Hari ke-5 hujan —', BASKET_PANEL.x + 14, by); by += 18;
  ctx.fillText('tanaman tersiram gratis!', BASKET_PANEL.x + 14, by);
}

function drawEndDay() {
  ctx.fillStyle = '#f59e0b';
  rr(END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 10); ctx.fill();
  ctx.fillStyle = '#1c0f2e'; ctx.font = 'bold 18px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(
    state.day >= SEASON_DAYS ? '🌙 AKHIRI MUSIM' : '🌙 AKHIRI HARI',
    END_DAY_BUTTON.x + END_DAY_BUTTON.w / 2,
    END_DAY_BUTTON.y + 32,
  );
  ctx.textAlign = 'left';
}

function drawOverlays() {
  if (!state.started) {
    ctx.fillStyle = 'rgba(20,10,30,0.72)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 64px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🌇 KEBUN SENJA', CANVAS_W / 2, 300);
    ctx.fillStyle = '#fff'; ctx.font = '24px system-ui, sans-serif';
    ctx.fillText('Kebun pasar di ujung hari — tanam, siram, panen, jual.', CANVAS_W / 2, 356);
    ctx.font = '18px system-ui, sans-serif'; ctx.fillStyle = '#fcd34d';
    ctx.fillText('6 sayur · 7 hari musim hujan · pesanan warung setiap hari', CANVAS_W / 2, 396);
    ctx.fillStyle = '#f59e0b'; rr(CANVAS_W / 2 - 130, 440, 260, 56, 12); ctx.fill();
    ctx.fillStyle = '#1c0f2e'; ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.fillText('▶  MULAI BERKEBUN', CANVAS_W / 2, 476);
    ctx.textAlign = 'left';
  }
  if (state.over) {
    ctx.fillStyle = 'rgba(20,10,30,0.78)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = '#ffe9b0'; ctx.font = 'bold 52px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🌙 MUSIM SELESAI', CANVAS_W / 2, 300);
    ctx.fillStyle = '#fff'; ctx.font = '24px system-ui, sans-serif';
    ctx.fillText(`Panen ${state.harvested} tanaman · Hasil Rp${state.earned} · ${state.planted} benih ditanam`, CANVAS_W / 2, 360);
    ctx.font = '18px system-ui, sans-serif'; ctx.fillStyle = '#fcd34d';
    ctx.fillText('Klik di mana saja untuk musim baru', CANVAS_W / 2, 404);
    ctx.textAlign = 'left';
  }
}

// One frame: dusk sky, ground, then every panel, then the can in hand.
export function draw() {
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, '#3b2a5e');
  sky.addColorStop(0.45, '#7c4a6b');
  sky.addColorStop(0.75, '#e08a5a');
  sky.addColorStop(1, '#f7c873');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#4a7c3a';
  ctx.fillRect(0, 96, CANVAS_W, CANVAS_H - 96);
  ctx.fillStyle = '#3f6b31';
  ctx.fillRect(0, 96, CANVAS_W, 10);

  drawTopBar();
  drawCalendar();
  drawSeedShop();
  drawBeds();
  drawBasketAndOrder();
  drawEndDay();

  ctx.fillStyle = 'rgba(20,12,32,0.85)';
  rr(MESSAGE_BAR.x, MESSAGE_BAR.y, MESSAGE_BAR.w, MESSAGE_BAR.h, 10); ctx.fill();
  ctx.fillStyle = '#fef3c7'; ctx.font = '16px system-ui, sans-serif';
  ctx.fillText('💬 ' + state.message, 28, 728);

  // The watering can in hand, following the cursor.
  if (state.started && !state.over && state.tool === 'can') {
    drawCan(state.mouse.x, state.mouse.y - 10, 1.0, state.water / CAN_MAX);
  }

  drawOverlays();
}

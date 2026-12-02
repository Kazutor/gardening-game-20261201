// Kebun Senja — screenshot scenes: ?shot=start|mid|harvest|end&seed=N
// puts the garden in a fixed, deterministic state so the screenshots are
// real renders of the game and reproducible. The can is placed over a
// ready bed so the "watering can in hand" shows in the frame.
import { cropById, SEASON_DAYS } from './config.js';
import { state } from './state.js';
import { mulberry32 } from './random.js';
import { plotRect } from './layout.js';

function scatter(rng, plan) {
  plan.forEach((id, i) => {
    if (!id) return;
    const c = cropById(id);
    const growth = 1 + Math.floor(rng() * (c.days - 1));
    state.plots[i] = {
      crop: id,
      stage: Math.min(2, Math.floor((growth / c.days) * 4)),
      growth,
      moisture: 30 + Math.floor(rng() * 60),
    };
  });
}

function fullBeds(rng, readyEvery) {
  const plan = ['tomat', 'cabai', 'bayam', 'wortel', 'terong', 'jagung', 'tomat', 'cabai', 'bayam', 'wortel', 'terong', 'jagung'];
  plan.forEach((id, i) => {
    const c = cropById(id);
    const ready = i % readyEvery !== 2;
    state.plots[i] = {
      crop: id,
      stage: ready ? 3 : 2,
      growth: ready ? c.days : c.days - 1,
      moisture: 55,
    };
  });
}

export function applyShot() {
  const q = new URLSearchParams(location.search);
  const shot = q.get('shot');
  if (!shot) return;
  const rng = mulberry32(Number(q.get('seed') || 1) * 7919 + 13);
  state.started = true;
  state.tool = 'can';

  // Each scene sets its own order outright, so the basket and the order
  // always agree: an order is either still open with fewer crops in the
  // basket than it asks for, or done with its crops already taken out.
  if (shot === 'start') {
    state.day = 1; state.coins = 40; state.water = 6;
    state.tool = 'tomat'; state.selectedSeed = 'tomat';
    state.order = { buyer: 'Warung Bu Sari', crop: 'tomat', qty: 3, bonus: 93, done: false };
    state.plots[0] = { crop: 'tomat', stage: 0, growth: 0, moisture: 60 };
    state.plots[1] = { crop: 'cabai', stage: 0, growth: 0, moisture: 60 };
    state.message = 'Sore pertama: benih Tomat dan Cabai baru ditanam. Siram agar tumbuh!';
    const r = plotRect(0);
    state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  } else if (shot === 'mid') {
    state.day = 4; state.coins = 58; state.water = 4;
    state.order = { buyer: 'Pasar Pagi', crop: 'wortel', qty: 2, bonus: 75, done: false };
    scatter(rng, ['tomat', 'cabai', 'bayam', 'wortel', 'terong', 'jagung', 'tomat', 'cabai', 'bayam', 'wortel', null, null]);
    state.basket = { bayam: 2 };
    state.earned = 24; state.harvested = 2;
    state.message = 'Hari 4: tanaman tumbuh — yang kering perlu disiram sebelum malam.';
    const r = plotRect(5);
    state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  } else if (shot === 'harvest') {
    state.day = 6; state.coins = 165; state.water = 5;
    // The warung order (2x Bayam) is already done: 3 bayam were harvested,
    // 2 went to the order, 1 is left in the basket.
    state.order = { buyer: 'Tetangga Pak RT', crop: 'bayam', qty: 2, bonus: 39, done: true };
    fullBeds(rng, 3);
    state.basket = { bayam: 1, tomat: 2, cabai: 1 };
    state.earned = 149; state.harvested = 6;
    state.message = 'Hari 6: panen raya! Klik tanaman berbuah untuk memanen.';
    const r = plotRect(0);
    state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  } else if (shot === 'end') {
    state.day = SEASON_DAYS; state.coins = 214; state.water = 3;
    // The last order (2x Terong) was never filled: no terong in the basket.
    state.order = { buyer: 'Pasar Pagi', crop: 'terong', qty: 2, bonus: 83, done: false };
    fullBeds(rng, 4);
    state.basket = { bayam: 4, tomat: 3, cabai: 2, jagung: 1 };
    state.earned = 174; state.harvested = 14; state.planted = 18;
    state.over = true;
    state.message = 'Musim selesai!';
  }
}

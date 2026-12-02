// Kebun Senja — the garden's state and its rules: planting, watering,
// harvesting, the seed shop, the warung order, and the end of each day.
// Nothing in this file draws anything; render.js reads this state.
import {
  CROPS, cropById, ORDER_BUYERS, ORDER_BONUS, SEASON_DAYS, RAIN_DAY,
  START_COINS, CAN_MAX, START_SEEDS, PLOT_COUNT,
  MOISTURE_AFTER_PLANT, MOISTURE_AFTER_WATER, MOISTURE_LOSS_PER_DAY,
} from './config.js';
import { mulberry32, pick } from './random.js';
import { blip } from './audio.js';

export const state = {
  started: false,
  over: false,
  day: 1,
  coins: START_COINS,
  water: CAN_MAX,
  tool: 'can',            // 'can' or a seed id
  selectedSeed: 'tomat',
  plots: [],              // { crop, stage 0..3, growth, moisture 0..100 }
  seeds: { ...START_SEEDS },
  basket: {},             // harvested counts by crop id
  earned: 0,
  harvested: 0,
  planted: 0,
  order: null,            // { buyer, crop, qty, bonus, done }
  message: 'Selamat sore! Pilih benih, lalu klik petak untuk menanam.',
  mouse: { x: 0, y: 0 },
};

for (let i = 0; i < PLOT_COUNT; i++) {
  state.plots.push({ crop: null, stage: 0, growth: 0, moisture: 0 });
}

// A new warung order: 2-3 of one crop, paying the crops' value plus a
// flat bonus. The buyer, crop and amount come from the day's seed so the
// order is the same every time a day is replayed.
export function newOrder(daySeed) {
  const rng = mulberry32(daySeed);
  const crop = pick(rng, CROPS);
  const qty = 2 + Math.floor(rng() * 2);
  return {
    buyer: pick(rng, ORDER_BUYERS),
    crop: crop.id,
    qty,
    bonus: crop.sell * qty + ORDER_BONUS,
    done: false,
  };
}

// The stage a crop shows: 0 seed, 1 sprout, 2 young plant, 3 fruiting.
function stageFor(crop, growth) {
  return Math.min(3, Math.floor((growth / crop.days) * 4));
}

export function plant(i) {
  const p = state.plots[i];
  if (p.crop) { state.message = 'Petak ini sudah ditanami.'; return false; }
  const seed = state.selectedSeed;
  if ((state.seeds[seed] || 0) <= 0) {
    state.message = `Benih ${cropById(seed).name} habis — beli di toko benih (Shift+klik).`;
    return false;
  }
  state.seeds[seed]--;
  p.crop = seed; p.stage = 0; p.growth = 0; p.moisture = MOISTURE_AFTER_PLANT;
  state.planted++;
  state.message = `${cropById(seed).name} ditanam. Siram agar tumbuh!`;
  blip(520, 0.07);
  return true;
}

export function water(i) {
  const p = state.plots[i];
  if (!p.crop) { state.message = 'Tidak ada tanaman untuk disiram.'; return false; }
  if (state.water <= 0) { state.message = 'Ember kosong! Klik sumur untuk mengisi.'; return false; }
  state.water--;
  p.moisture = MOISTURE_AFTER_WATER;
  state.message = 'Disiram! Tanah lembap, tanaman senang.';
  blip(300, 0.12, 'triangle');
  return true;
}

export function harvest(i) {
  const p = state.plots[i];
  const c = p.crop ? cropById(p.crop) : null;
  if (!c || p.stage < 3) { state.message = 'Belum siap panen — tunggu hingga berbuah.'; return false; }
  state.basket[p.crop] = (state.basket[p.crop] || 0) + 1;
  state.coins += c.sell; state.earned += c.sell; state.harvested++;
  state.plots[i] = { crop: null, stage: 0, growth: 0, moisture: 0 };
  state.message = `${c.name} dipanen! +Rp${c.sell}.`;
  blip(880, 0.1);
  setTimeout(() => blip(1170, 0.1), 90);
  checkOrder();
  return true;
}

// Pay the warung order the moment the basket holds enough of its crop.
export function checkOrder() {
  const o = state.order;
  if (!o || o.done) return;
  if ((state.basket[o.crop] || 0) >= o.qty) {
    o.done = true;
    state.coins += o.bonus; state.earned += o.bonus;
    state.basket[o.crop] -= o.qty;
    state.message = `Pesanan ${o.buyer} terpenuhi! Bonus +Rp${o.bonus}.`;
    blip(660, 0.12);
    setTimeout(() => blip(990, 0.14), 110);
  }
}

export function buySeed(id) {
  const c = cropById(id);
  if (state.coins < c.seed) { state.message = 'Koin tidak cukup untuk benih ini.'; return false; }
  state.coins -= c.seed;
  state.seeds[id] = (state.seeds[id] || 0) + 1;
  state.message = `Beli 1 benih ${c.name} (Rp${c.seed}).`;
  blip(440, 0.06);
  return true;
}

export function refill() {
  state.water = CAN_MAX;
  state.message = 'Ember diisi penuh dari sumur.';
  blip(240, 0.15, 'triangle');
}

// End the day: rain waters everything on the rain day, watered crops grow
// one step (dry ones stall), soil dries out, and a new order arrives.
// Water and soil carry between days, so what you water tonight decides
// what grows tomorrow.
export function endDay() {
  const raining = state.day + 1 === RAIN_DAY;
  for (const p of state.plots) {
    if (!p.crop) continue;
    if (raining) p.moisture = MOISTURE_AFTER_WATER;
    if (p.moisture > 0) {
      p.growth++;
      p.stage = stageFor(cropById(p.crop), p.growth);
    }
    p.moisture = Math.max(0, p.moisture - MOISTURE_LOSS_PER_DAY);
  }
  state.day++;
  state.message = raining
    ? `Hari ${state.day}: hujan turun! Semua petak tersiram gratis.`
    : `Hari ${state.day} — tanaman tumbuh semalam. Siram yang kering!`;
  state.order = newOrder(1000 + state.day);
  if (state.day > SEASON_DAYS) { state.over = true; state.message = 'Musim selesai!'; }
  blip(392, 0.15, 'sine');
}

export function startGame() {
  state.started = true;
  state.order = newOrder(7);
  state.message = 'Sore pertama: pilih benih, tanam, lalu siram sebelum malam.';
}

export function resetGame() {
  state.day = 1;
  state.coins = START_COINS;
  state.water = CAN_MAX;
  state.over = false;
  state.started = true;
  state.earned = 0; state.harvested = 0; state.planted = 0;
  state.plots = state.plots.map(() => ({ crop: null, stage: 0, growth: 0, moisture: 0 }));
  state.seeds = { ...START_SEEDS };
  state.basket = {};
  state.order = newOrder(7);
  state.message = 'Musim baru! Pilih benih, lalu klik petak untuk menanam.';
}

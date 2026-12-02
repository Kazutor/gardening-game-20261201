// Kebun Senja — input: mouse and keyboard. Clicking is the whole game:
// pick a seed (or the can), click a bed to plant / water / harvest,
// Shift+click a seed to buy one, Space to end the day, R to restart.
// The clickable rectangles live in layout.js so input and render agree.
import { CROPS, PLOT_GRID, SEED_PANEL, BASKET_PANEL, END_DAY_BUTTON } from './config.js';
import { state, plant, water, harvest, buySeed, refill, endDay, startGame, resetGame } from './state.js';
import { plotRect, seedRowRect, canButtonRect, wellButtonRect } from './layout.js';

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(cv) {
  cv.addEventListener('mousemove', (e) => {
    const r = cv.getBoundingClientRect();
    state.mouse.x = (e.clientX - r.left) * (1280 / r.width);
    state.mouse.y = (e.clientY - r.top) * (800 / r.height);
  });

  cv.addEventListener('click', (e) => {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * (1280 / r.width);
    const y = (e.clientY - r.top) * (800 / r.height);
    handleClick(x, y, e.shiftKey);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === '1') { state.tool = 'can'; state.message = 'Ember siram dipilih. Klik tanaman untuk menyiram.'; }
    if (e.key >= '2' && e.key <= '7') {
      const c = CROPS[Number(e.key) - 2];
      state.selectedSeed = c.id; state.tool = c.id;
      state.message = `Benih ${c.name} dipilih. Klik petak kosong untuk menanam.`;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (state.started && !state.over) endDay();
    }
    if (e.key.toLowerCase() === 'r') resetGame();
  });
}

// One click, resolved top to bottom: overlays first, then the buttons,
// then the seed rows, then the beds themselves.
export function handleClick(x, y, shiftKey) {
  if (!state.started) { startGame(); return; }
  if (state.over) { resetGame(); return; }
  if (inRect(x, y, END_DAY_BUTTON)) { endDay(); return; }
  if (inRect(x, y, wellButtonRect())) { refill(); return; }
  if (inRect(x, y, canButtonRect())) {
    state.tool = 'can';
    state.message = 'Ember siram dipilih. Klik tanaman untuk menyiram.';
    return;
  }
  for (let s = 0; s < CROPS.length; s++) {
    if (inRect(x, y, seedRowRect(s))) {
      if (shiftKey) buySeed(CROPS[s].id);
      else {
        state.selectedSeed = CROPS[s].id;
        state.tool = CROPS[s].id;
        state.message = `Benih ${CROPS[s].name} dipilih. Klik petak kosong untuk menanam.`;
      }
      return;
    }
  }
  for (let i = 0; i < state.plots.length; i++) {
    if (inRect(x, y, plotRect(i))) {
      const p = state.plots[i];
      if (p.crop && p.stage >= 3) harvest(i);
      else if (state.tool === 'can') water(i);
      else plant(i);
      return;
    }
  }
}

// Keep the panel constants referenced here so the layout and the input
// can never drift apart without a lint error naming the unused import.
void PLOT_GRID; void SEED_PANEL; void BASKET_PANEL;

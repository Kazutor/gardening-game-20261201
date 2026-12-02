// Kebun Senja — layout: every clickable rectangle the game uses, in one
// place, so input.js and render.js can never disagree about where a
// button or a bed is. All coordinates are in the 1280x800 game space.
import { PLOT_GRID, SEED_PANEL, BASKET_PANEL, END_DAY_BUTTON } from './config.js';

// The bed at index i (4 columns x 3 rows).
export function plotRect(i) {
  const col = i % PLOT_GRID.cols;
  const row = Math.floor(i / PLOT_GRID.cols);
  return {
    x: PLOT_GRID.x + col * (PLOT_GRID.w + PLOT_GRID.gap),
    y: PLOT_GRID.y + row * (PLOT_GRID.h + PLOT_GRID.gap),
    w: PLOT_GRID.w,
    h: PLOT_GRID.h,
  };
}

// One seed row in the left shop panel.
export function seedRowRect(s) {
  return {
    x: SEED_PANEL.x + 8,
    y: SEED_PANEL.y + 44 + s * 62,
    w: SEED_PANEL.w - 16,
    h: 54,
  };
}

// The watering-can button under the seed rows.
export function canButtonRect() {
  return {
    x: SEED_PANEL.x + 8,
    y: SEED_PANEL.y + 424,
    w: SEED_PANEL.w - 16,
    h: 44,
  };
}

// The well button under the can button: the only way to refill the can.
export function wellButtonRect() {
  return {
    x: SEED_PANEL.x + 8,
    y: SEED_PANEL.y + 476,
    w: SEED_PANEL.w - 16,
    h: 40,
  };
}

// The basket panel and the end-day button, re-exported for input.js.
export { BASKET_PANEL, END_DAY_BUTTON };

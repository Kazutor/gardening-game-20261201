// Kebun Senja — bootstrap: size the canvas, wire input and rendering,
// apply a screenshot scene when one is asked for, and run the loop.
// The game is pure canvas + modules; it makes no network request.
import { CANVAS_W, CANVAS_H } from './config.js';
import { state } from './state.js';
import { attachInput } from './input.js';
import { attachRenderer, draw } from './render.js';
import { applyShot } from './shots.js';

const cv = document.getElementById('game');

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = CANVAS_W * dpr;
  cv.height = CANVAS_H * dpr;
  cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
window.addEventListener('resize', resize);

attachRenderer(cv);
attachInput(cv);
applyShot();

function frame() {
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A handle for automated play-testing: the state and the rules, nothing
// else. The game itself never reads this handle.
window.__kebunSenja = { state };
document.getElementById('status').textContent =
  'Kebun Senja: kebun pasar 7 hari. Tanam benih, siram, panen, penuhi pesanan warung.';

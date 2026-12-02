// A tiny seeded random generator (mulberry32) so the screenshot scenes
// and the daily orders are deterministic: the same seed always deals the
// same garden, which is what makes the screenshots reproducible.
export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pick one element of an array with a seeded generator.
export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

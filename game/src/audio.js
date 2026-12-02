// Kebun Senja — sound: a few tiny synthesised blips for planting,
// watering and harvesting. No audio files, no network; if the browser
// has no audio (or the player has not gestured yet) every call is a
// silent no-op, never an error.
let audioCtx = null;

export function blip(freq, dur = 0.08, type = 'sine', vol = 0.05) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (e) {
    // Headless run, muted tab, or no gesture yet: play on silently.
  }
}

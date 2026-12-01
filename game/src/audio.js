// Sprout Seasons — tiny synthesised sounds. No audio files: every blip is an
// oscillator shaped in code, so the game loads nothing over the network.
let ctx = null;

function ac() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  if (ctx && ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function blip(freq, dur, type, gain, when = 0) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  plant(muted) {
    if (muted) return;
    blip(320, 0.09, 'sine', 0.12);
    blip(480, 0.1, 'sine', 0.08, 0.05);
  },
  water(muted) {
    if (muted) return;
    blip(900, 0.16, 'sine', 0.05);
    blip(700, 0.18, 'sine', 0.05, 0.06);
    blip(520, 0.2, 'sine', 0.05, 0.12);
  },
  harvest(muted) {
    if (muted) return;
    blip(523, 0.09, 'triangle', 0.12);
    blip(659, 0.09, 'triangle', 0.12, 0.07);
    blip(784, 0.14, 'triangle', 0.12, 0.14);
  },
  coin(muted) {
    if (muted) return;
    blip(988, 0.08, 'square', 0.05);
    blip(1319, 0.16, 'square', 0.05, 0.07);
  },
  day(muted) {
    if (muted) return;
    blip(392, 0.12, 'sine', 0.08);
    blip(523, 0.18, 'sine', 0.08, 0.1);
  },
  error(muted) {
    if (muted) return;
    blip(180, 0.14, 'sawtooth', 0.05);
  },
  click(muted) {
    if (muted) return;
    blip(660, 0.05, 'sine', 0.06);
  },
};

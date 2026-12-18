// Efek suara sederhana dibuat langsung oleh browser (tanpa file audio).
import { settings } from './store.js';

let ctx;
function audio() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, delay, dur, type = 'sine', vol = 0.12) {
  const c = audio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + delay;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const on = () => settings().sound;

export const sfx = {
  tap() {
    if (on()) tone(660, 0, 0.08, 'triangle', 0.05);
  },
  benar() {
    if (!on()) return;
    tone(660, 0, 0.15, 'triangle');
    tone(880, 0.12, 0.25, 'triangle');
  },
  // Lembut, bukan bunyi "salah" yang mengagetkan.
  coba() {
    if (on()) tone(330, 0, 0.25, 'sine', 0.07);
  },
  selesai() {
    if (!on()) return;
    [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle'));
  },
};

// Narasi suara memakai Web Speech API (suara bawaan perangkat, gratis & offline di banyak perangkat).
import { settings } from './store.js';

const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let voice = null;

function pickVoice() {
  if (!synth) return;
  const voices = synth.getVoices();
  const indo = voices.filter((v) => /^id([-_]|$)/i.test(v.lang));
  // Utamakan suara yang lebih natural bila ada.
  voice = indo.find((v) => /natural|online|google/i.test(v.name)) || indo[0] || null;
}

if (synth) {
  pickVoice();
  synth.onvoiceschanged = pickVoice;
}

export const speechAvailable = () => !!synth;
export const indoVoice = () => voice;

let timer;
export function speak(text) {
  if (!synth || !text) return;
  synth.cancel();
  clearTimeout(timer);
  // Jeda kecil: beberapa browser gagal bicara jika speak() dipanggil tepat setelah cancel().
  timer = setTimeout(() => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'id-ID';
    if (voice) u.voice = voice;
    u.rate = settings().rate;
    u.pitch = 1.05;
    synth.speak(u);
  }, 80);
}

export function stopSpeak() {
  clearTimeout(timer);
  synth?.cancel();
}

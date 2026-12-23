// Narasi suara yang lebih hidup memakai Web Speech API.
//
// Agar tidak monoton:
//  - teks dipecah per kalimat; setiap kalimat diberi nada & tempo sendiri
//    (kalimat seru "!" lebih ceria, pertanyaan "?" naik, kalimat biasa sedikit bervariasi)
//  - suasana (mood): 'ceria' untuk pujian, 'lembut' untuk mengajak mencoba lagi
//  - nada dijaga dalam rentang aman agar tidak cempreng, tempo dasar lebih pelan
//  - memilih suara bahasa Indonesia yang paling natural yang tersedia di perangkat

import { settings } from './store.js';

const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let voices = [];
let voice = null;
const hooks = { start: new Set(), end: new Set() };

// Urutan prioritas suara: suara "Natural/Neural/Online" jauh lebih ekspresif.
const RANK = [/natural/i, /neural/i, /online/i, /google/i, /gadis/i, /ardi/i];
const score = (v) => {
  const i = RANK.findIndex((r) => r.test(v.name));
  return i === -1 ? 99 : i;
};

function pickVoice() {
  if (!synth) return;
  voices = synth.getVoices().filter((v) => /^id([-_]|$)/i.test(v.lang));
  voices.sort((a, b) => score(a) - score(b));
  const wanted = settings().voiceName;
  voice = voices.find((v) => v.name === wanted) || voices[0] || null;
}

if (synth) {
  pickVoice();
  synth.onvoiceschanged = pickVoice;
}

export const speechAvailable = () => !!synth;
export const indoVoices = () => voices;
export const currentVoice = () => voice;
export const refreshVoice = pickVoice;

/** Daftarkan fungsi saat suara mulai/berhenti (dipakai maskot untuk "berbicara"). */
export const onSpeech = (type, fn) => hooks[type].add(fn);
const emit = (type) => hooks[type].forEach((fn) => fn());

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const jitter = (n) => (Math.random() * 2 - 1) * n;

/** Memecah teks menjadi kalimat-kalimat pendek beserta tanda bacanya. */
function sentences(text) {
  return (text.match(/[^.!?…]+[.!?…]*/g) || [text]).map((s) => s.trim()).filter(Boolean);
}

function prosody(sentence, mood, base) {
  let pitch = base.pitch;
  let rate = base.rate;
  if (sentence.endsWith('!')) {
    pitch += 0.12;
    rate *= 1.04;
  } else if (sentence.endsWith('?')) {
    pitch += 0.08;
  } else {
    pitch += jitter(0.05);
    rate *= 1 + jitter(0.03);
  }
  if (mood === 'ceria') {
    pitch += 0.1;
    rate *= 1.03;
  } else if (mood === 'lembut') {
    pitch -= 0.04;
    rate *= 0.94;
  }
  // Batas aman: tidak terlalu tinggi (cempreng) dan tidak terlalu cepat.
  return { pitch: clamp(pitch, 0.8, 1.3), rate: clamp(rate, 0.6, 1.1) };
}

let timer;
let token = 0;

/**
 * Ucapkan teks.
 * @param {string} text
 * @param {{mood?: 'biasa'|'ceria'|'lembut'}} opts
 */
export function speak(text, { mood = 'biasa' } = {}) {
  if (!synth || !text) return;
  stopSpeak();
  if (!settings().tts) return; // sakelar suara OFF: berlaku untuk seluruh aplikasi
  const my = ++token;
  // Jeda kecil: beberapa browser gagal bicara bila speak() tepat setelah cancel().
  timer = setTimeout(() => {
    if (my !== token) return;
    const s = settings();
    const parts = sentences(text);
    parts.forEach((part, i) => {
      const u = new SpeechSynthesisUtterance(part);
      u.lang = 'id-ID';
      if (voice) u.voice = voice;
      const p = prosody(part, mood, { pitch: s.pitch, rate: s.rate });
      u.pitch = p.pitch;
      u.rate = p.rate;
      if (i === 0) u.onstart = () => my === token && emit('start');
      if (i === parts.length - 1) u.onend = u.onerror = () => my === token && emit('end');
      synth.speak(u);
    });
  }, 90);
}

export function stopSpeak() {
  clearTimeout(timer);
  token++;
  if (synth && (synth.speaking || synth.pending)) synth.cancel();
  emit('end');
}

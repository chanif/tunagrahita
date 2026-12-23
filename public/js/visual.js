// Menggambar "kartu" dari data materi.
//
// Kolom yang didukung (boleh digabung):
//   photo: 'kucing'         foto hewan asli (public/img/hewan/kucing.webp)
//   uang: 'k5000' | 'c500'  uang kertas (k) / koin (c) Rupiah asli (public/img/uang/)
//   emoji: '🍎'             gambar emoji
//   count: 3                ulangi emoji sebanyak count (untuk berhitung); coret: 1 -> yang terakhir dicoret
//   blok: 34                balok puluhan & satuan
//   jam: '07:30'            jam dinding (analog)   | digital: '07:30' jam digital
//   svg: 'meja'             ikon gambar sendiri (untuk benda tanpa emoji)
//   sign: 'TOILET', tone    papan tanda (tone: blue|green|red|yellow)
//   parts: [vis, '+', vis]  beberapa gambar berjajar (mis. penjumlahan)
//   big: 'A'                tulisan besar        | hl: 'A' huruf yang diwarnai di dalam big
//   text: '...'             label kemasan        | kertas: '...' catatan/struk/daftar
//   chat: [{dari, isi}]     pesan singkat
//   label: 'Apel'           keterangan di bawah

import { h } from './util.js';

export const uangValue = (t) => Number(String(t).slice(1));

export function uangEl(token) {
  const coin = token[0] === 'c';
  const v = uangValue(token);
  return h('img', {
    class: coin ? 'uang-img koin' : 'uang-img kertas',
    src: `/img/uang/${token}.webp`,
    alt: `${coin ? 'Koin' : 'Uang kertas'} ${v.toLocaleString('id-ID')} rupiah`,
    draggable: 'false',
  });
}

const ICONS = {
  meja: `<svg viewBox="0 0 64 64"><rect x="6" y="18" width="52" height="8" rx="3" fill="#b45309"/><rect x="10" y="26" width="6" height="28" rx="2" fill="#92400e"/><rect x="48" y="26" width="6" height="28" rx="2" fill="#92400e"/><rect x="8" y="14" width="48" height="6" rx="3" fill="#d97706"/></svg>`,
  obor: `<svg viewBox="0 0 64 64"><path d="M32 4 C44 16 42 26 32 30 C22 26 20 16 32 4 Z" fill="#f97316"/><path d="M32 12 C38 19 37 24 32 27 C27 24 26 19 32 12 Z" fill="#facc15"/><rect x="24" y="30" width="16" height="8" rx="2" fill="#78350f"/><rect x="28" y="36" width="8" height="26" rx="3" fill="#92400e"/></svg>`,
  lemari: `<svg viewBox="0 0 64 64"><rect x="10" y="4" width="44" height="54" rx="3" fill="#b45309"/><rect x="13" y="7" width="18" height="48" rx="2" fill="#d97706"/><rect x="33" y="7" width="18" height="48" rx="2" fill="#d97706"/><circle cx="28" cy="32" r="2" fill="#78350f"/><circle cx="36" cy="32" r="2" fill="#78350f"/><rect x="12" y="58" width="6" height="4" fill="#78350f"/><rect x="46" y="58" width="6" height="4" fill="#78350f"/></svg>`,
  kulkas: `<svg viewBox="0 0 64 64"><rect x="14" y="2" width="36" height="60" rx="5" fill="#e5e7eb" stroke="#9ca3af" stroke-width="2"/><line x1="14" y1="22" x2="50" y2="22" stroke="#9ca3af" stroke-width="2"/><rect x="18" y="8" width="3" height="10" rx="1.5" fill="#6b7280"/><rect x="18" y="28" width="3" height="14" rx="1.5" fill="#6b7280"/></svg>`,
  handuk: `<svg viewBox="0 0 64 64"><rect x="8" y="8" width="48" height="6" rx="3" fill="#6b7280"/><path d="M14 12 h36 v40 q-18 6 -36 0 z" fill="#38bdf8"/><rect x="14" y="40" width="36" height="5" fill="#0ea5e9"/></svg>`,
  sikat: `<svg viewBox="0 0 64 64"><rect x="6" y="36" width="40" height="8" rx="4" fill="#2563eb"/><rect x="40" y="26" width="18" height="12" rx="3" fill="#e5e7eb"/><g stroke="#fff" stroke-width="2"><line x1="44" y1="26" x2="44" y2="36"/><line x1="49" y1="26" x2="49" y2="36"/><line x1="54" y1="26" x2="54" y2="36"/></g></svg>`,
  guntingkuku: `<svg viewBox="0 0 64 64"><rect x="10" y="26" width="40" height="8" rx="4" fill="#9ca3af"/><rect x="10" y="34" width="40" height="6" rx="3" fill="#6b7280"/><circle cx="52" cy="33" r="5" fill="#d1d5db" stroke="#6b7280" stroke-width="2"/><path d="M12 24 q20 -10 38 0" stroke="#9ca3af" stroke-width="4" fill="none"/></svg>`,
  xilofon: `<svg viewBox="0 0 64 64"><g transform="rotate(-8 32 34)"><rect x="6" y="14" width="8" height="42" rx="3" fill="#ef4444"/><rect x="17" y="17" width="8" height="36" rx="3" fill="#f59e0b"/><rect x="28" y="20" width="8" height="30" rx="3" fill="#22c55e"/><rect x="39" y="23" width="8" height="24" rx="3" fill="#0ea5e9"/><rect x="50" y="26" width="8" height="18" rx="3" fill="#8b5cf6"/></g><path d="M34 30 L56 8" stroke="#78350f" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="31" r="5" fill="#1f2937"/></svg>`,
  qris: `<svg viewBox="0 0 64 64"><rect x="4" y="4" width="56" height="56" rx="6" fill="#fff" stroke="#1f2937" stroke-width="3"/><g fill="none" stroke="#1f2937" stroke-width="4"><rect x="13" y="13" width="12" height="12"/><rect x="39" y="13" width="12" height="12"/><rect x="13" y="39" width="12" height="12"/></g><g fill="#1f2937"><rect x="30" y="12" width="4" height="8"/><rect x="30" y="26" width="6" height="6"/><rect x="12" y="30" width="8" height="4"/><rect x="40" y="31" width="6" height="4"/><rect x="48" y="36" width="5" height="6"/><rect x="31" y="38" width="5" height="5"/><rect x="38" y="42" width="6" height="5"/><rect x="31" y="48" width="4" height="5"/><rect x="47" y="47" width="6" height="6"/></g></svg>`,
  masker: `<svg viewBox="0 0 64 64"><path d="M14 22 Q32 16 50 22 L50 40 Q32 50 14 40 Z" fill="#7dd3fc" stroke="#0284c7" stroke-width="2"/><path d="M14 26 Q6 30 14 36 M50 26 Q58 30 50 36" stroke="#94a3b8" stroke-width="3" fill="none"/><line x1="18" y1="28" x2="46" y2="28" stroke="#0284c7"/><line x1="18" y1="34" x2="46" y2="34" stroke="#0284c7"/></svg>`,
};

function clockSvg(hhmm) {
  const [hh, mm] = hhmm.split(':').map(Number);
  const ha = ((hh % 12) + mm / 60) * 30;
  const ma = mm * 6;
  const nums = Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 1) * 30 * Math.PI) / 180;
    return `<text x="${50 + Math.sin(a) * 36}" y="${50 - Math.cos(a) * 36 + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="#1f2937">${i + 1}</text>`;
  }).join('');
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 * Math.PI) / 180;
    const r1 = i % 5 ? 45 : 43;
    return `<line x1="${50 + Math.sin(a) * r1}" y1="${50 - Math.cos(a) * r1}" x2="${50 + Math.sin(a) * 47}" y2="${50 - Math.cos(a) * 47}" stroke="#9ca3af" stroke-width="${i % 5 ? 0.6 : 1.4}"/>`;
  }).join('');
  return `<svg viewBox="0 0 100 100" class="jam-svg" role="img" aria-label="Jam ${hhmm}">
    <circle cx="50" cy="50" r="48" fill="#fff" stroke="#2563eb" stroke-width="4"/>${ticks}${nums}
    <line x1="50" y1="50" x2="${50 + Math.sin((ha * Math.PI) / 180) * 22}" y2="${50 - Math.cos((ha * Math.PI) / 180) * 22}" stroke="#ef4444" stroke-width="5" stroke-linecap="round"/>
    <line x1="50" y1="50" x2="${50 + Math.sin((ma * Math.PI) / 180) * 34}" y2="${50 - Math.cos((ma * Math.PI) / 180) * 34}" stroke="#1d4ed8" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="50" cy="50" r="3.5" fill="#1f2937"/></svg>`;
}

function blokEl(n) {
  const puluh = Math.floor(n / 10);
  const satu = n % 10;
  return h(
    'div',
    { class: 'blok', 'aria-hidden': 'true' },
    puluh ? h('div', { class: 'blok-puluh' }, Array.from({ length: puluh }, () => h('span', { class: 'batang' }, Array.from({ length: 10 }, () => h('i'))))) : null,
    satu ? h('div', { class: 'blok-satu' }, Array.from({ length: satu }, () => h('i'))) : null
  );
}

function bigText(text, hl) {
  if (!hl) return text;
  return [...text].map((ch) => (ch.toUpperCase() === hl.toUpperCase() ? h('span', { class: 'hl' }, ch) : ch));
}

export function visual(v, size = 'md') {
  if (typeof v === 'string') return h('div', { class: `vis vis-${size} vis-op` }, v);
  const box = h('div', { class: `vis vis-${size}` });
  if (v.parts) box.append(h('div', { class: 'parts' }, v.parts.map((p) => (typeof p === 'string' ? h('span', { class: 'op' }, p) : visual(p, size)))));
  if (v.photo) box.append(h('img', { class: 'foto', src: `/img/hewan/${v.photo}.webp`, alt: v.label || v.photo, draggable: 'false', loading: 'lazy' }));
  if (v.uang) box.append(uangEl(v.uang));
  if (v.uangList) box.append(h('div', { class: 'uang-list' }, v.uangList.map(uangEl)));
  if (v.svg) {
    const s = h('div', { class: 'ikon-svg', 'aria-hidden': 'true' });
    s.innerHTML = ICONS[v.svg] || '';
    box.append(s);
  }
  if (v.jam) {
    const s = h('div', { class: 'jam' });
    s.innerHTML = clockSvg(v.jam);
    box.append(s);
  }
  if (v.digital) box.append(h('div', { class: 'digital' }, v.digital));
  if (v.blok) box.append(blokEl(v.blok));
  if (v.sign)
    box.append(
      h('div', { class: `papan papan-${v.tone || 'blue'}` }, v.emoji ? h('span', { class: 'papan-ico', 'aria-hidden': 'true' }, v.emoji) : null, h('span', {}, v.sign))
    );
  if (v.count)
    box.append(
      h(
        'div',
        { class: 'hitung', 'aria-hidden': 'true' },
        Array.from({ length: v.count }, (_, i) => h('span', { class: v.coret && i >= v.count - v.coret ? 'coret' : '' }, v.emoji))
      )
    );
  else if (v.emoji && !v.sign) box.append(h('div', { class: 'emoji', 'aria-hidden': 'true' }, v.emoji));
  if (v.big) box.append(h('div', { class: 'besar' }, bigText(v.big, v.hl)));
  if (v.text) box.append(h('div', { class: 'label-kemasan' }, v.text));
  if (v.kertas) box.append(h('div', { class: 'kertas' }, v.kertas));
  if (v.chat)
    box.append(
      h(
        'div',
        { class: 'chat' },
        h('div', { class: 'chat-kepala' }, '💬 Pesan'),
        v.chat.map((c) => h('div', { class: 'chat-gelembung' }, h('b', {}, c.dari), h('span', {}, c.isi)))
      )
    );
  if (v.label) box.append(h('div', { class: 'ket' }, v.label));
  return box;
}

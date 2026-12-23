// Fungsi bantu umum.

/** Membuat elemen DOM: h('button', { class: 'btn', onclick }, 'Teks', anak...) */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : String(c));
  }
  return el;
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const kapital = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export const rupiah = (n) => 'Rp' + n.toLocaleString('id-ID');

const SATUAN = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
function eja(n) {
  if (n < 12) return SATUAN[n];
  if (n < 20) return eja(n - 10) + ' belas';
  if (n < 100) return eja(Math.floor(n / 10)) + ' puluh ' + eja(n % 10);
  if (n < 200) return 'seratus ' + eja(n - 100);
  if (n < 1000) return eja(Math.floor(n / 100)) + ' ratus ' + eja(n % 100);
  if (n < 2000) return 'seribu ' + eja(n - 1000);
  if (n < 1e6) return eja(Math.floor(n / 1000)) + ' ribu ' + eja(n % 1000);
  if (n < 1e9) return eja(Math.floor(n / 1e6)) + ' juta ' + eja(n % 1e6);
  return String(n);
}
/** 1500 -> "seribu lima ratus" (supaya suara tidak membaca angka secara aneh) */
export const terbilang = (n) => (n === 0 ? 'nol' : eja(Math.floor(n)).replace(/\s+/g, ' ').trim());
export const sebutRupiah = (n) => terbilang(n) + ' rupiah';

export function download(filename, text, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Seperti el.replaceChildren(), tetapi mengabaikan null/false (replaceChildren menulisnya sebagai teks "null"). */
export const fill = (el, ...kids) => el.replaceChildren(...kids.flat(Infinity).filter((k) => k != null && k !== false));

const NAMA_HURUF = { B: 'be', C: 'ce', D: 'de', F: 'ef', G: 'ge', H: 'ha', J: 'je', K: 'ka', L: 'el', M: 'em', N: 'en', P: 'pe', Q: 'ki', R: 'er', S: 'es', T: 'te', V: 'fe', W: 'we', X: 'eks', Y: 'ye', Z: 'zet' };
/** Nama huruf dalam bahasa Indonesia agar suara tidak mengejanya secara asing: B -> "be". */
export const namaHuruf = (c) => NAMA_HURUF[c.toUpperCase()] || c.toLowerCase();

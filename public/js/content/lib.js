// Pembantu penulisan materi. Lihat README bagian "Menambah materi".
import { terbilang, kapital, rupiah, sebutRupiah } from '../util.js';

export { terbilang, kapital, rupiah, sebutRupiah };

/** Satu level/modul. */
export const mod = (id, level, subject, no, icon, title, goal, activities) => ({ id, level, subject, no, icon, title, goal, activities });

// ---- aktivitas ----
export const kenal = (title, items, guide, prompt) => ({ type: 'kenal', title, items, guide, prompt });
export const fc = (title, cards, guide, prompt) => ({ type: 'flashcard', title, cards, guide, prompt });
export const pilih = (title, questions, guide, extra = {}) => ({ type: 'pilih', title, questions, guide, ...extra });
export const urut = (title, prompt, steps, guide) => ({ type: 'urut', title, prompt, steps, guide });
export const urutRonde = (title, rounds, guide) => ({ type: 'urut', title, rounds, guide });
export const kelompok = (title, prompt, groups, items, guide) => ({ type: 'kelompok', title, prompt, groups, items, guide });
export const kelompokRonde = (title, rounds, guide) => ({ type: 'kelompok', title, rounds, guide });
export const cocok = (title, rounds, guide) => ({ type: 'cocok', title, rounds, guide });
export const lengkapi = (title, questions, guide) => ({ type: 'lengkapi', title, questions, guide });
export const bayar = (title, money, questions, guide) => ({ type: 'bayar', title, money, questions, guide });
export const puzzle = (title, rounds, guide) => ({ type: 'puzzle', title, rounds, guide });

// ---- kartu ----
/** Langkah bernomor untuk kartu pengenalan. */
export const langkah = (steps) =>
  steps.map((s, i) => ({ ...s, label: `${i + 1}. ${s.label}`, say: `Langkah ${terbilang(i + 1)}. ${s.label}.` }));
/** Opsi bergambar yang ikut dibacakan. */
export const opsi = (emoji, label) => ({ emoji, label, say: label.toLowerCase() });
/** Opsi tulisan (tanpa gambar) yang ikut dibacakan. */
export const teks = (label, say) => ({ label, say: say || label.toLowerCase() });
/** Kepingan suku kata/kata untuk puzzle. */
export const keping = (str, sep = '-') => str.split(sep).map((s) => ({ big: s.trim(), say: s.trim().toLowerCase() }));
export const angka = (n) => ({ big: String(n) });

/** Pengecoh angka di sekitar n. */
export function pengecoh(n, min = 0, max = 100) {
  return [n + 1, n - 1, n + 2, n - 2, n + 10, n - 10].filter((x) => x >= min && x <= max && x !== n).slice(0, 2);
}

// ---- kamus gambar untuk kata ----
export const KATA = {
  // A
  APEL: { emoji: '🍎' }, AYAM: { photo: 'ayam' }, API: { emoji: '🔥' }, AWAN: { emoji: '☁️' }, ATAP: { emoji: '🏠', info: 'Atap ada di bagian atas rumah' },
  ADA: { emoji: '🙋', info: 'Seperti saat absen: "Ada!"' }, MATA: { emoji: '👁️' }, RASA: { emoji: '👅', info: 'Lidah merasakan rasa makanan' },
  NAMA: { emoji: '📛', info: 'Setiap orang punya nama' }, KACA: { emoji: '🪞' },
  // I
  IKAN: { emoji: '🐟' }, ITIK: { photo: 'bebek', info: 'Itik adalah bebek' }, IBU: { emoji: '👩' }, ISI: { emoji: '📦', info: 'Kotak ini ada isinya' },
  GIGI: { emoji: '🦷' }, PIPI: { emoji: '😊' }, PITA: { emoji: '🎀' }, SAPI: { photo: 'sapi' }, ROTI: { emoji: '🍞' }, KAKI: { emoji: '🦶' },
  // U
  ULAR: { photo: 'ular' }, UDANG: { photo: 'udang' }, UBI: { emoji: '🍠' }, UANG: { uang: 'k2000' }, BUKU: { emoji: '📖' },
  BULU: { emoji: '🪶' }, SUSU: { emoji: '🥛' }, SAPU: { emoji: '🧹' }, KUPU: { photo: 'kupukupu', info: 'Kupu-kupu' }, GURU: { emoji: '🧑‍🏫' },
  // E
  EMBER: { emoji: '🪣' }, ENAK: { emoji: '😋' }, EKOR: { emoji: '🐒', info: 'Monyet punya ekor panjang' }, ES: { emoji: '🧊' }, MEJA: { svg: 'meja' },
  BEBEK: { photo: 'bebek' }, KEMEJA: { emoji: '👔' }, SEPEDA: { emoji: '🚲' }, LELE: { photo: 'lele' }, CABE: { emoji: '🌶️' },
  // O
  OBAT: { emoji: '💊' }, OBOR: { svg: 'obor' }, OJEK: { emoji: '🛵' }, OTAK: { emoji: '🧠' }, BOLA: { emoji: '⚽' },
  RODA: { emoji: '🛞' }, SOTO: { emoji: '🍲' }, TOKO: { emoji: '🏪' }, FOTO: { emoji: '📷' }, TOPI: { emoji: '🧢' },
  // lain-lain
  SEPATU: { emoji: '👟' }, KELAPA: { emoji: '🥥' }, BONEKA: { emoji: '🧸' }, KUCING: { photo: 'kucing' }, KAMBING: { photo: 'kambing' },
};

/** Gambar untuk sebuah kata dari kamus. */
export const gambar = (w) => {
  const { info, ...v } = KATA[w] || {};
  return v;
};

// ---- uang ----
export const UANG = {
  koin: ['c100', 'c200', 'c500', 'c1000'],
  kertas: ['k1000', 'k2000', 'k5000', 'k10000', 'k20000', 'k50000', 'k100000'],
};
export const WARNA_UANG = {
  k1000: 'hijau kekuningan', k2000: 'abu-abu', k5000: 'cokelat', k10000: 'ungu', k20000: 'hijau', k50000: 'biru', k100000: 'merah',
};
export const kartuUang = (t) => {
  const v = Number(t.slice(1));
  const koin = t[0] === 'c';
  return {
    uang: t,
    label: rupiah(v),
    say: `${kapital(koin ? 'koin ' : 'uang kertas ')}${sebutRupiah(v)}.${koin ? ' Ini uang logam.' : ` Warnanya ${WARNA_UANG[t]}.`}`,
  };
};

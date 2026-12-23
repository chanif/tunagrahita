// ===================== MENGENAL HURUF ALFABET (8 level untuk setiap jenjang) =====================
// Dimulai dari huruf vokal, lalu konsonan, lalu urutan A–Z. Kata contohnya berbeda per jenjang:
// SD = hewan & benda dekat, SMP = benda di rumah & sekolah, SMA = kata yang dipakai di tempat umum & kerja.
import { mod, kenal, pilih, urutRonde, kelompokRonde, cocok, lengkapi } from './lib.js';
import { kapital, namaHuruf } from '../util.js';

const VOKAL = [...'AIUEO'];
const ABJAD = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

const KATA_HURUF = {
  SD: {
    A: ['APEL', { emoji: '🍎' }], I: ['IKAN', { emoji: '🐟' }], U: ['ULAR', { photo: 'ular' }], E: ['EMBER', { emoji: '🪣' }], O: ['OBAT', { emoji: '💊' }],
    B: ['BOLA', { emoji: '⚽' }], C: ['CABE', { emoji: '🌶️' }], D: ['DOMBA', { photo: 'domba' }], F: ['FOTO', { emoji: '📷' }],
    G: ['GAJAH', { photo: 'gajah' }], H: ['HARIMAU', { photo: 'harimau' }], J: ['JERAPAH', { photo: 'jerapah' }], K: ['KUCING', { photo: 'kucing' }],
    L: ['LELE', { photo: 'lele' }], M: ['MEJA', { svg: 'meja' }], N: ['NANAS', { emoji: '🍍' }], P: ['PITA', { emoji: '🎀' }],
    Q: ['QURAN', { emoji: '📖' }], R: ['RODA', { emoji: '🛞' }], S: ['SAPI', { photo: 'sapi' }], T: ['TOPI', { emoji: '🧢' }],
    V: ['VAS', { emoji: '🏺' }], W: ['WORTEL', { emoji: '🥕' }], X: ['XILOFON', { svg: 'xilofon' }], Y: ['YOYO', { emoji: '🪀' }], Z: ['ZEBRA', { photo: 'zebra' }],
  },
  SMP: {
    A: ['API', { emoji: '🔥' }], I: ['IBU', { emoji: '👩' }], U: ['UANG', { uang: 'k2000' }], E: ['ES', { emoji: '🧊' }], O: ['OJEK', { emoji: '🛵' }],
    B: ['BUKU', { emoji: '📖' }], C: ['CELANA', { emoji: '👖' }], D: ['DOMPET', { emoji: '👛' }], F: ['FILM', { emoji: '🎬' }],
    G: ['GUNTING', { emoji: '✂️' }], H: ['HANDUK', { svg: 'handuk' }], J: ['JAKET', { emoji: '🧥' }], K: ['KUNCI', { emoji: '🔑' }],
    L: ['LAMPU', { emoji: '💡' }], M: ['MOBIL', { emoji: '🚗' }], N: ['NASI', { emoji: '🍚' }], P: ['PAYUNG', { emoji: '☂️' }],
    Q: ['QRIS', { svg: 'qris' }], R: ['RUMAH', { emoji: '🏠' }], S: ['SEPATU', { emoji: '👟' }], T: ['TAS', { emoji: '🎒' }],
    V: ['VOLI', { emoji: '🏐' }], W: ['WAJAN', { emoji: '🍳' }], X: ['XILOFON', { svg: 'xilofon' }], Y: ['YOGA', { emoji: '🧘' }], Z: ['ZEBRA', { photo: 'zebra' }],
  },
  SMA: {
    A: ['ALAMAT', { emoji: '📍' }], I: ['IJAZAH', { emoji: '📜' }], U: ['UPAH', { uang: 'k50000' }], E: ['EMAIL', { emoji: '📧' }], O: ['OBAT', { emoji: '💊' }],
    B: ['BANK', { emoji: '🏦' }], C: ['CUCIAN', { emoji: '🧺' }], D: ['DOKTER', { emoji: '🧑‍⚕️' }], F: ['FORMULIR', { emoji: '📋' }],
    G: ['GAJI', { emoji: '💰' }], H: ['HELM', { emoji: '⛑️' }], J: ['JADWAL', { emoji: '🗓️' }], K: ['KERETA', { emoji: '🚆' }],
    L: ['LOKER', { svg: 'lemari' }], M: ['MASKER', { svg: 'masker' }], N: ['NOMOR', { emoji: '🔢' }], P: ['PAKET', { emoji: '📦' }],
    Q: ['QRIS', { svg: 'qris' }], R: ['RAMBU', { emoji: '🚸' }], S: ['STRUK', { emoji: '🧾' }], T: ['TELEPON', { emoji: '☎️' }],
    V: ['VAKSIN', { emoji: '💉' }], W: ['WARUNG', { emoji: '🏪' }], X: ['XILOFON', { svg: 'xilofon' }], Y: ['YOGURT', { emoji: '🥛' }], Z: ['ZEBRA', { photo: 'zebra' }],
  },
};

const BAGIAN = [
  ['Huruf Vokal A I U E O', VOKAL],
  ['Konsonan B C D F', [...'BCDF']],
  ['Konsonan G H J K', [...'GHJK']],
  ['Konsonan L M N P', [...'LMNP']],
  ['Konsonan Q R S T', [...'QRST']],
  ['Konsonan V W X Y Z', [...'VWXYZ']],
];

const lain = (daftar, k, n = 2) => Array.from({ length: n }, (_, j) => daftar[(k + j + 1) % daftar.length]);

function modulHuruf(jenjang, no, judul, huruf) {
  const jenis = no === 1 ? 'vokal' : 'konsonan';
  const kata = KATA_HURUF[jenjang];
  const isi = (c) => ({ kata: kata[c][0], vis: kata[c][1] });
  const pasangan = (list) => ({ prompt: 'Geser huruf kecil ke huruf besarnya!', pairs: list.map((c) => ({ big: c, word: c.toLowerCase(), say: `huruf ${namaHuruf(c)}` })) });
  const tengah = Math.ceil(huruf.length / 2);

  const aktivitas = [
    kenal('Kenali Hurufnya', huruf.map((c) => {
      const { kata: w, vis } = isi(c);
      return { ...vis, big: `${c} ${c.toLowerCase()}`, label: kapital(w.toLowerCase()), say: `Ini huruf ${jenis} ${namaHuruf(c)}. ${kapital(namaHuruf(c))}, ${w.toLowerCase()}.` };
    }), 'Tunjuk hurufnya, ucapkan bersama, lalu ajak siswa menulis huruf itu di udara dengan jari.', 'Lihat hurufnya, lalu dengarkan!'),
    pilih('Mana Hurufnya?', huruf.map((c, k) => ({
      prompt: `Mana huruf ${c}?`,
      say: `Mana huruf ${namaHuruf(c)}?`,
      options: [c, ...lain(huruf, k)].map((x) => ({ big: x })),
    })), 'Ucapkan nama hurufnya dengan jelas. Bila ragu, buka lagi kartu huruf.', { acak: true }),
    cocok('Huruf Besar dan Huruf Kecil', [pasangan(huruf.slice(0, tengah)), pasangan(huruf.slice(tengah))], 'Jelaskan bahwa huruf besar dan huruf kecil namanya sama.'),
    lengkapi('Huruf Awal Kata', huruf.map((c, k) => ({ ...isi(c).vis, word: isi(c).kata, blank: 0, letter: c, choices: [c, ...lain(huruf, k)], say: isi(c).kata.toLowerCase() })),
      'Tekankan bunyi pertama pada kata, lalu biarkan siswa mencari hurufnya.'),
  ];
  if (jenjang === 'SMP') {
    const pendek = huruf.map((c) => isi(c)).filter((x) => x.kata.length >= 3 && x.kata.length <= 5).slice(0, 2);
    aktivitas.push(urutRonde('Susun Huruf Menjadi Kata', pendek.map(({ kata: w, vis }) => ({
      prompt: `Susun kata ${w}`, say: `Ayo susun kata ${w.toLowerCase()}!`, visual: vis, steps: [...w].map((x) => ({ big: x, say: namaHuruf(x) })), doneSay: `${kapital(w.toLowerCase())}! Hebat!`,
    })), 'Bacakan katanya pelan-pelan, huruf demi huruf.'));
  }
  if (jenjang === 'SMA') {
    aktivitas.push(pilih('Kata Berawalan Huruf', huruf.map((c, k) => ({
      prompt: `Kata mana yang diawali huruf ${c}?`,
      say: `Kata mana yang diawali huruf ${namaHuruf(c)}?`,
      options: [c, ...lain(huruf, k)].map((x) => ({ label: isi(x).kata })),
    })), 'Ajak siswa menunjuk huruf pertama setiap kata sebelum memilih.', { acak: true }));
  }
  return mod(`${jenjang.toLowerCase()}-huruf-${no}`, jenjang, 'huruf', no, huruf[0], judul, `Siswa mengenal nama dan bentuk huruf ${jenis} ${huruf.join(', ')} (besar dan kecil) serta kata yang diawali huruf itu.`, aktivitas);
}

const grupHuruf = [{ id: 'vokal', emoji: '🟡', label: 'Vokal' }, { id: 'konsonan', emoji: '🔵', label: 'Konsonan' }];
const pilah = (s) => ({
  prompt: 'Geser huruf ke kelompoknya: vokal atau konsonan?',
  groups: grupHuruf,
  items: [...s].map((c) => {
    const v = VOKAL.includes(c);
    return { big: c, say: namaHuruf(c), group: v ? 'vokal' : 'konsonan', hint: 'Ingat, huruf vokal hanya a, i, u, e, o. Coba lagi, ya!', sayOk: `Betul! ${kapital(namaHuruf(c))} adalah huruf ${v ? 'vokal' : 'konsonan'}.` };
  }),
});

const modulPilah = (jenjang) =>
  mod(`${jenjang.toLowerCase()}-huruf-7`, jenjang, 'huruf', 7, '🟡', 'Vokal atau Konsonan?', 'Siswa membedakan huruf vokal dan konsonan.', [
    kenal('Ingat Lagi', [
      { big: 'A I U E O', label: 'Huruf vokal', say: 'A, i, u, e, o. Ini huruf vokal. Ada lima!' },
      { big: 'B C D F G', label: 'Huruf konsonan', say: 'Huruf selain a, i, u, e, o disebut huruf konsonan.' },
    ], 'Nyanyikan a-i-u-e-o bersama-sama.'),
    kelompokRonde('Pilah Hurufnya', { SD: ['ABIK', 'UMEO', 'TASI'], SMP: ['ABIKU', 'EMOTS', 'GANIR'], SMA: ['ABIKUD', 'EMOTSA', 'WIJUPE'] }[jenjang].map(pilah),
      'Bila siswa ragu, ucapkan lagi a-i-u-e-o.'),
  ]);

function modulUrutan(jenjang) {
  const potong = ['ABCDE', 'FGHIJ', 'KLMNO', 'PQRST', 'UVWXYZ'];
  const akt = [
    kenal('Alfabet A sampai Z', potong.map((s) => ({ big: [...s].join(' '), say: [...s].map(namaHuruf).join(', ') + '.' })), 'Nyanyikan lagu alfabet sambil menunjuk hurufnya.', 'Ayo sebutkan bersama Ciko!'),
    urutRonde('Susun Alfabet', potong.map((s) => ({
      prompt: `Susun huruf dari ${s[0]} sampai ${s.at(-1)}!`,
      say: `Ayo susun huruf dari ${namaHuruf(s[0])} sampai ${namaHuruf(s.at(-1))}!`,
      steps: [...s].map((c) => ({ big: c, say: namaHuruf(c) })),
      doneSay: `Hebat! ${[...s].map(namaHuruf).join(', ')}.`,
    })), 'Boleh mulai dari huruf mana saja yang sudah diingat siswa.'),
    pilih('Huruf Apa Setelahnya?', [...(jenjang === 'SD' ? 'ACFMS' : 'BEILQTX')].map((c) => {
      const i = ABJAD.indexOf(c);
      return { prompt: `Huruf apa setelah ${c}?`, say: `Huruf apa setelah ${namaHuruf(c)}?`, visual: { big: `${c} ...` }, options: [ABJAD[i + 1], ABJAD[(i + 5) % 26], ABJAD[(i + 9) % 26]].map((x) => ({ big: x })) };
    }), 'Ajak siswa menyebut alfabet dari depan bila lupa.', { acak: true }),
  ];
  if (jenjang === 'SMA') {
    akt.push(urutRonde('Urutkan Nama', [['ANI', 'BUDI', 'CITRA', 'DEDI'], ['GITA', 'HANI', 'JOKO', 'RINA']].map((n) => ({
      prompt: 'Susun nama sesuai urutan alfabet!', say: 'Susun nama sesuai urutan alfabet. Lihat huruf pertamanya!', steps: n.map((x) => ({ big: x, say: x.toLowerCase() })),
    })), 'Seperti daftar hadir: lihat huruf pertama setiap nama.'));
  }
  return mod(`${jenjang.toLowerCase()}-huruf-8`, jenjang, 'huruf', 8, '🔤', 'Urutan Alfabet A–Z', 'Siswa menyebutkan dan menyusun huruf A sampai Z secara berurutan.', akt);
}

export const HURUF_MODULES = ['SD', 'SMP', 'SMA'].flatMap((j) => [...BAGIAN.map(([judul, huruf], i) => modulHuruf(j, i + 1, judul, huruf)), modulPilah(j), modulUrutan(j)]);

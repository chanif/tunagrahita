// ===================== MATERI SD (30 level) =====================
import {
  mod, kenal, fc, pilih, urut, urutRonde, kelompok, kelompokRonde, cocok, lengkapi,
  langkah, opsi, teks, keping, angka, pengecoh, KATA, gambar, terbilang, kapital,
} from './lib.js';

const VOKAL = 'AIUEO';
const lainVokal = (v, k) => [...VOKAL].filter((x) => x !== v).slice(k % 3, (k % 3) + 2);

const KATA_VOKAL = {
  A: ['APEL', 'AYAM', 'API', 'AWAN', 'ATAP', 'ADA', 'MATA', 'RASA', 'NAMA', 'KACA'],
  I: ['IKAN', 'ITIK', 'IBU', 'ISI', 'GIGI', 'PIPI', 'PITA', 'SAPI', 'ROTI', 'KAKI'],
  U: ['ULAR', 'UDANG', 'UBI', 'UANG', 'BUKU', 'BULU', 'SUSU', 'SAPU', 'KUPU', 'GURU'],
  E: ['EMBER', 'ENAK', 'EKOR', 'ES', 'MEJA', 'BEBEK', 'KEMEJA', 'SEPEDA', 'LELE', 'CABE'],
  O: ['OBAT', 'OBOR', 'OJEK', 'OTAK', 'BOLA', 'RODA', 'SOTO', 'TOKO', 'FOTO', 'TOPI'],
};

function modulVokal(no, V) {
  const words = KATA_VOKAL[V];
  const low = (w) => w.toLowerCase();
  const card = (w) => {
    const { info } = KATA[w];
    const awal = w[0] === V;
    return {
      ...gambar(w),
      word: w,
      hl: V,
      info,
      say: awal ? `${V}... ${low(w)}! ${info || ''}` : `${kapital(low(w))}! Di kata ${low(w)} ada huruf ${V}. ${info || ''}`,
    };
  };
  // kata dengan gambar yang jelas untuk latihan
  const latihan = words.filter((w) => !['ADA', 'RASA', 'NAMA', 'ISI', 'ENAK'].includes(w));
  return mod(`sd-lit-${no}`, 'SD', 'literasi', no, V, `Huruf Vokal ${V}`,
    `Siswa mengenal huruf vokal ${V} pada kata-kata sehari-hari (${words.map(low).join(', ')}).`,
    [
      fc('Kartu Kata', words.map(card), `Balik setiap kartu, tunjuk huruf ${V} yang berwarna, lalu ajak siswa mengucapkan katanya bersama-sama.`),
      lengkapi('Huruf yang Hilang', latihan.slice(0, 6).map((w, k) => ({ ...gambar(w), word: w, letter: V, choices: [V, ...lainVokal(V, k)], say: low(w) })),
        `Ucapkan kata pelan-pelan dengan menekankan bunyi ${V}. Biarkan siswa menggeser huruf sendiri.`),
      cocok('Cocokkan Kata dan Gambar', [
        { pairs: latihan.slice(0, 3).map((w) => ({ ...gambar(w), word: w })) },
        { pairs: latihan.slice(3, 6).map((w) => ({ ...gambar(w), word: w })) },
      ], 'Bacakan tulisan bersama siswa bila perlu, lalu biarkan siswa mencocokkan sendiri.'),
    ]);
}

const susunKata = (w, s) => ({ prompt: `Susun kata ${w}`, say: `Ayo susun kata ${w.toLowerCase()}!`, visual: gambar(w), steps: keping(s), doneSay: `${kapital(w.toLowerCase())}! Hebat!` });

// ---------- angka ----------
const BENDA = [['🍎', 'apel'], ['⭐', 'bintang'], ['🐟', 'ikan'], ['🎈', 'balon'], ['🚗', 'mobil'], ['🌸', 'bunga'], ['🍌', 'pisang'], ['⚽', 'bola'], ['🐤', 'anak ayam'], ['🧁', 'kue']];
const sebut = (n) => kapital(terbilang(n));

function modulHitung(no, dari, sampai) {
  const nums = Array.from({ length: sampai - dari + 1 }, (_, i) => dari + i);
  return mod(`sd-num-${no}`, 'SD', 'numerasi', no, dari === 1 ? '🔢' : '🖐️', `Angka ${dari} sampai ${sampai}`,
    `Siswa mengenal lambang bilangan ${dari}–${sampai}, membilang benda, dan mencocokkan banyak benda dengan angkanya.`,
    [
      kenal('Kenali Angka', nums.map((n, i) => {
        const [e, nama] = BENDA[i % BENDA.length];
        return { emoji: e, count: n, big: String(n), say: `${sebut(n)}! Ada ${terbilang(n)} ${nama}.` };
      }), 'Ajak siswa menghitung sambil menyentuh gambar satu per satu. Lanjutkan dengan benda nyata (kancing, sedotan).'),
      pilih('Ada Berapa?', nums.map((n, i) => ({
        prompt: 'Ada berapa? Ayo hitung!',
        visual: { emoji: BENDA[(i + 3) % BENDA.length][0], count: n },
        options: [n, ...pengecoh(n, 1, sampai + 1)].map(angka),
      })), 'Arahkan siswa menunjuk dan menghitung dengan jari sebelum memilih.', { acak: true }),
      cocok('Geser Angkanya', [
        { prompt: 'Geser angka ke gambar yang jumlahnya sama!', pairs: nums.slice(0, 3).map((n) => ({ emoji: '🍎', count: n, word: String(n) })) },
        { prompt: 'Geser angka ke gambar yang jumlahnya sama!', pairs: nums.slice(-3).map((n) => ({ emoji: '⭐', count: n, word: String(n) })) },
      ], 'Hitung bersama setiap kelompok gambar, lalu cari angkanya.'),
    ]);
}

function modulPuluhan(no, title, icon, nums, goal) {
  return mod(`sd-num-${no}`, 'SD', 'numerasi', no, icon, title, goal, [
    kenal('Kenali Angka', nums.map((n) => {
      const p = Math.floor(n / 10);
      const s = n % 10;
      const urai = p && s ? ` Ada ${terbilang(p)} puluhan dan ${terbilang(s)} satuan.` : p ? ` Ada ${terbilang(p)} puluhan.` : '';
      return { blok: n, big: String(n), say: `${sebut(n)}!${urai}` };
    }), 'Satu batang = sepuluh. Satu kotak kecil = satu. Hitung batangnya dulu, lalu kotak kecilnya.'),
    pilih('Mana Angkanya?', nums.slice(0, 5).map((n) => ({
      prompt: `Mana angka ${terbilang(n)}?`,
      options: [n, ...pengecoh(n, 1, 100)].map(angka),
    })), 'Bila siswa ragu, tunjukkan lagi kartu balok angkanya.', { acak: true }),
    pilih('Angka Berapa Ini?', nums.slice(-4).map((n) => ({
      prompt: 'Angka berapa ini? Hitung batang dan kotaknya!',
      visual: { blok: n },
      options: [n, ...pengecoh(n, 1, 100)].map(angka),
    })), 'Hitung batang (puluhan) dulu: sepuluh, dua puluh, ... lalu tambahkan kotak kecil (satuan).'),
  ]);
}

const tambah = (a, b, e) => ({
  prompt: `${a} + ${b} = ?`,
  say: `${sebut(a)} ditambah ${terbilang(b)}, sama dengan berapa?`,
  visual: { parts: [{ emoji: e, count: a }, '+', { emoji: e, count: b }] },
  options: [a + b, ...pengecoh(a + b, 0, 10)].map(angka),
  explain: `${sebut(a)} tambah ${terbilang(b)} sama dengan ${terbilang(a + b)}.`,
});
const kurang = (a, b, e, cerita) => ({
  prompt: `${a} − ${b} = ?`,
  say: cerita,
  visual: { emoji: e, count: a, coret: b },
  options: [a - b, ...pengecoh(a - b, 0, 10)].map(angka),
  explain: `${sebut(a)} dikurangi ${terbilang(b)} sama dengan ${terbilang(a - b)}.`,
});

// ---------- kemandirian ----------
const CUCI_TANGAN = [
  { emoji: '💧', label: 'Basahi tangan dengan air' },
  { emoji: '🧼', label: 'Pakai sabun' },
  { emoji: '👐', label: 'Gosok telapak dan sela jari' },
  { emoji: '🚰', label: 'Bilas dengan air bersih' },
  { svg: 'handuk', label: 'Keringkan dengan lap' },
];
const GOSOK_GIGI = [
  { svg: 'sikat', label: 'Ambil sikat gigi' },
  { emoji: '🧴', label: 'Beri pasta gigi sedikit' },
  { emoji: '😁', label: 'Sikat semua gigi pelan-pelan' },
  { emoji: '🥛', label: 'Berkumur dengan air' },
  { emoji: '✨', label: 'Cuci dan simpan sikat gigi' },
];
const MANDI = [
  { emoji: '🚿', label: 'Basahi badan dengan air' },
  { emoji: '🧼', label: 'Gosok badan dengan sabun' },
  { emoji: '🧴', label: 'Keramas dengan sampo' },
  { emoji: '💦', label: 'Bilas sampai bersih' },
  { svg: 'handuk', label: 'Keringkan dengan handuk' },
  { emoji: '👕', label: 'Pakai baju bersih' },
];
const BAJU = [
  { emoji: '👕', label: 'Ambil baju bersih' },
  { emoji: '🙆', label: 'Masukkan kepala' },
  { emoji: '💪', label: 'Masukkan kedua tangan' },
  { emoji: '🔘', label: 'Kancingkan baju' },
  { emoji: '🪞', label: 'Rapikan di depan cermin' },
];
const MAKAN = [
  { emoji: '🧼', label: 'Cuci tangan' },
  { emoji: '🤲', label: 'Berdoa sebelum makan' },
  { emoji: '🥄', label: 'Makan pakai sendok' },
  { emoji: '🤐', label: 'Kunyah dengan mulut tertutup' },
  { emoji: '🥛', label: 'Minum air' },
  { emoji: '🍽️', label: 'Bereskan piring' },
];
const POTONG_KUKU = [
  { svg: 'guntingkuku', label: 'Siapkan gunting kuku' },
  { emoji: '🧑‍🤝‍🧑', label: 'Minta bantuan orang dewasa' },
  { emoji: '✂️', label: 'Potong kuku pelan-pelan' },
  { emoji: '🗑️', label: 'Buang potongan kuku' },
  { emoji: '🧼', label: 'Cuci tangan' },
];
const BATUK = [
  { emoji: '🤧', label: 'Mau batuk atau bersin' },
  { emoji: '🧻', label: 'Tutup mulut dan hidung dengan tisu' },
  { emoji: '🗑️', label: 'Buang tisu ke tempat sampah' },
  { emoji: '🧼', label: 'Cuci tangan' },
];

const baik = { id: 'baik', emoji: '👍', label: 'Baik' };
const tidakBaik = { id: 'tidak', emoji: '🙅', label: 'Tidak baik' };

export const SD = [
  // ======================= LITERASI =======================
  modulVokal(1, 'A'),
  modulVokal(2, 'I'),
  modulVokal(3, 'U'),
  modulVokal(4, 'E'),
  modulVokal(5, 'O'),
  mod('sd-lit-6', 'SD', 'literasi', 6, '🔤', 'Semua Huruf Vokal', 'Siswa membedakan huruf vokal A, I, U, E, O dan mengelompokkan kata menurut huruf awalnya.', [
    pilih('Tunjuk Hurufnya', [...VOKAL].map((v, k) => ({ prompt: `Mana huruf ${v}?`, options: [v, ...lainVokal(v, k + 1)].map((x) => ({ big: x })) })),
      'Ucapkan bunyi huruf dengan jelas. Bila ragu, ulangi bunyinya, jangan langsung menunjuk.', { acak: true }),
    kelompokRonde('Huruf Awalnya Apa?', [
      { prompt: 'Geser gambar ke huruf awalnya!', groups: [{ id: 'A', big: 'A', label: 'Huruf A' }, { id: 'I', big: 'I', label: 'Huruf I' }],
        items: ['APEL', 'AYAM', 'IKAN', 'IBU'].map((w) => ({ ...gambar(w), label: w, say: w.toLowerCase(), group: w[0] })) },
      { prompt: 'Geser gambar ke huruf awalnya!', groups: [{ id: 'U', big: 'U', label: 'Huruf U' }, { id: 'E', big: 'E', label: 'Huruf E' }, { id: 'O', big: 'O', label: 'Huruf O' }],
        items: ['ULAR', 'UBI', 'EMBER', 'ES', 'OBAT', 'OJEK'].map((w) => ({ ...gambar(w), label: w, say: w.toLowerCase(), group: w[0] })) },
    ], 'Ucapkan nama benda dengan menekankan bunyi awal: "aaa-pel".'),
  ]),
  mod('sd-lit-7', 'SD', 'literasi', 7, '🧩', 'Mengenal Suku Kata', 'Siswa membaca suku kata terbuka (konsonan-vokal) dan mengenali kata dua suku kata.', [
    fc('Kartu Suku Kata', [['BOLA', 'BO - LA'], ['BUKU', 'BU - KU'], ['ROTI', 'RO - TI'], ['SAPU', 'SA - PU'], ['TOPI', 'TO - PI'], ['KAKI', 'KA - KI']].map(([w, s]) => ({
      ...gambar(w), word: s, say: `${s.toLowerCase().replace(' - ', '. ')}. ${w.toLowerCase()}!`,
    })), 'Bacakan per suku kata sambil bertepuk satu kali untuk setiap suku kata.'),
    pilih('Mana Tulisannya?', ['BOLA', 'BUKU', 'ROTI', 'SAPU', 'TOPI'].map((w, i, arr) => ({
      prompt: `Mana tulisan "${w.toLowerCase()}"?`, say: `Mana tulisan ${w.toLowerCase()}?`,
      options: [w, arr[(i + 1) % 5], arr[(i + 2) % 5]].map((x) => ({ big: x })),
    })), 'Minta siswa membaca setiap pilihan pelan-pelan sebelum memilih.'),
  ]),
  mod('sd-lit-8', 'SD', 'literasi', 8, '🧩', 'Puzzle Kata 2 Suku Kata', 'Siswa menyusun suku kata menjadi kata bermakna (2 suku kata) dengan cara menggeser kepingan.', [
    urutRonde('Susun Puzzle Katanya', [
      susunKata('BOLA', 'BO-LA'), susunKata('BUKU', 'BU-KU'), susunKata('ROTI', 'RO-TI'),
      susunKata('SAPU', 'SA-PU'), susunKata('TOPI', 'TO-PI'), susunKata('MEJA', 'ME-JA'),
    ], 'Jika siswa kesulitan, tutup kepingan lain dengan tangan dan bacakan satu per satu.'),
  ]),
  mod('sd-lit-9', 'SD', 'literasi', 9, '🧩', 'Puzzle Kata 3 Suku Kata', 'Siswa menyusun tiga suku kata menjadi kata bermakna.', [
    urutRonde('Susun Puzzle Katanya', [
      susunKata('SEPATU', 'SE-PA-TU'), susunKata('KEMEJA', 'KE-ME-JA'), susunKata('SEPEDA', 'SE-PE-DA'),
      susunKata('KELAPA', 'KE-LA-PA'), susunKata('BONEKA', 'BO-NE-KA'),
    ], 'Bertepuk tiga kali untuk tiga suku kata: se-pa-tu.'),
  ]),
  mod('sd-lit-10', 'SD', 'literasi', 10, '🐾', 'Membaca Nama Hewan', 'Siswa membaca nama hewan dan mencocokkannya dengan gambar.', [
    cocok('Cocokkan Nama Hewan', [
      { pairs: [{ photo: 'kucing', word: 'KUCING' }, { photo: 'sapi', word: 'SAPI' }, { photo: 'ayam', word: 'AYAM' }] },
      { pairs: [{ photo: 'ikanmas', word: 'IKAN' }, { photo: 'bebek', word: 'BEBEK' }, { photo: 'kambing', word: 'KAMBING' }] },
    ], 'Biarkan siswa membaca sendiri. Bantu mengeja per suku kata bila perlu.'),
    pilih('Baca, Lalu Pilih Gambarnya', [
      ['KUDA', 'kuda', 'sapi', 'kambing'], ['GAJAH', 'gajah', 'jerapah', 'zebra'], ['IKAN', 'ikanmas', 'kurakura', 'katak'],
      ['KUCING', 'kucing', 'anjing', 'kelinci'], ['AYAM', 'ayam', 'bebek', 'angsa'],
    ].map(([w, ...ph]) => ({ prompt: `Baca tulisannya. Mana gambarnya?`, say: 'Baca tulisannya. Mana gambarnya?', visual: { big: w }, options: ph.map((p) => ({ photo: p })) })),
      'Tulisan sengaja tidak dibacakan: ini latihan membaca.'),
  ]),

  // ======================= NUMERASI =======================
  modulHitung(1, 1, 5),
  modulHitung(2, 6, 10),
  modulPuluhan(3, 'Angka 11 sampai 20', '🧱', [11, 12, 13, 14, 15, 16, 17, 18, 19, 20], 'Siswa mengenal bilangan 11–20 sebagai sepuluh dan beberapa satuan.'),
  modulPuluhan(4, 'Puluhan 10 sampai 100', '💯', [10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 'Siswa mengenal bilangan puluhan 10, 20, ... sampai 100.'),
  modulPuluhan(5, 'Angka 21 sampai 50', '🔢', [21, 25, 28, 32, 34, 39, 41, 45, 47, 50], 'Siswa mengenal dan membaca bilangan 21–50.'),
  modulPuluhan(6, 'Angka 51 sampai 100', '🔢', [52, 56, 63, 68, 71, 75, 84, 88, 96, 99], 'Siswa mengenal dan membaca bilangan 51–100.'),
  mod('sd-num-7', 'SD', 'numerasi', 7, '🪜', 'Urutan Bilangan', 'Siswa mengurutkan bilangan dan menentukan bilangan sebelum/sesudah.', [
    urutRonde('Puzzle Urutan Angka', [
      { prompt: 'Urutkan angka dari yang kecil!', steps: [1, 2, 3, 4, 5].map(angka) },
      { prompt: 'Urutkan angka dari yang kecil!', steps: [6, 7, 8, 9, 10].map(angka) },
      { prompt: 'Urutkan puluhan dari yang kecil!', steps: [10, 20, 30, 40, 50].map(angka) },
      { prompt: 'Urutkan angka dari yang kecil!', steps: [45, 46, 47, 48, 49].map(angka) },
    ], 'Bacakan angka bersama-sama dari kiri ke kanan setelah selesai.'),
    pilih('Sebelum dan Sesudah', [
      [7, 'sesudah'], [12, 'sesudah'], [5, 'sebelum'], [20, 'sebelum'], [39, 'sesudah'],
    ].map(([n, arah]) => {
      const jaw = arah === 'sesudah' ? n + 1 : n - 1;
      return { prompt: `Angka ${arah} ${n} adalah…`, say: `Angka ${arah} ${terbilang(n)} adalah?`, options: [jaw, ...pengecoh(jaw, 0, 100).filter((x) => x !== n), n].slice(0, 3).map(angka) };
    }), 'Gunakan garis bilangan atau hitung maju/mundur dengan jari.'),
  ]),
  mod('sd-num-8', 'SD', 'numerasi', 8, '⚖️', 'Lebih Banyak, Lebih Sedikit', 'Siswa membandingkan banyak benda dan besar bilangan.', [
    pilih('Mana yang Lebih Banyak?', [[5, 2, '🍎', true], [3, 6, '🎈', false], [8, 4, '🐟', true], [2, 7, '⭐', false]].map(([a, b, e, banyak]) => ({
      prompt: banyak ? 'Mana yang lebih banyak?' : 'Mana yang lebih sedikit?',
      options: banyak ? [{ emoji: e, count: a }, { emoji: e, count: b }] : [{ emoji: e, count: a }, { emoji: e, count: b }],
    })), 'Minta siswa menghitung kedua kelompok, lalu bandingkan.'),
    pilih('Mana Angka yang Lebih Besar?', [[9, 4], [15, 12], [30, 13], [72, 27], [100, 90]].map(([a, b]) => ({
      prompt: 'Mana angka yang lebih besar?', options: [angka(a), angka(b)],
    })), 'Bandingkan puluhan dulu, baru satuan.'),
  ]),
  mod('sd-num-9', 'SD', 'numerasi', 9, '➕', 'Penjumlahan sampai 10', 'Siswa menjumlahkan dua kelompok benda dengan hasil sampai 10.', [
    pilih('Ayo Menjumlah', [tambah(1, 2, '🍎'), tambah(2, 3, '🎈'), tambah(4, 1, '⭐'), tambah(3, 3, '🐟'), tambah(5, 2, '🍌'), tambah(4, 4, '🌸')],
      'Gabungkan dua kelompok benda nyata, lalu hitung semuanya dari awal.'),
  ]),
  mod('sd-num-10', 'SD', 'numerasi', 10, '➖', 'Pengurangan sampai 10', 'Siswa mengurangi benda dengan hasil sampai 10 melalui cerita sederhana.', [
    pilih('Ayo Mengurangi', [
      kurang(5, 2, '🎈', 'Ada lima balon. Dua balon terbang. Sisa berapa balon?'),
      kurang(4, 1, '🍎', 'Ada empat apel. Satu apel dimakan. Sisa berapa apel?'),
      kurang(6, 3, '🐟', 'Ada enam ikan. Tiga ikan berenang pergi. Sisa berapa ikan?'),
      kurang(7, 2, '🧁', 'Ada tujuh kue. Dua kue dimakan adik. Sisa berapa kue?'),
      kurang(10, 4, '⭐', 'Ada sepuluh bintang. Empat bintang hilang. Sisa berapa bintang?'),
    ], 'Peragakan dengan benda nyata: ambil sejumlah benda, lalu hitung yang tersisa.'),
  ]),

  // ======================= KEMANDIRIAN =======================
  mod('sd-man-1', 'SD', 'kemandirian', 1, '🧼', 'Mencuci Tangan', 'Siswa melakukan urutan mencuci tangan dengan sabun dan tahu kapan mencuci tangan.', [
    kenal('Langkah Mencuci Tangan', langkah(CUCI_TANGAN), 'Setelah melihat di layar, praktikkan langsung di wastafel.'),
    urut('Puzzle Langkah', 'Geser langkah mencuci tangan ke urutan yang benar!', CUCI_TANGAN, 'Tanyakan: "Kalau mau cuci tangan, apa yang dilakukan dulu?"'),
    pilih('Kapan Cuci Tangan?', [
      { prompt: 'Kapan kita mencuci tangan?', options: [opsi('🍽️', 'Sebelum makan'), opsi('😴', 'Saat tidur')] },
      { prompt: 'Sesudah dari toilet, kita…', options: [opsi('🧼', 'Cuci tangan'), opsi('📺', 'Menonton TV')] },
      { prompt: 'Tangan kotor sesudah bermain. Apa yang kamu lakukan?', options: [opsi('🧼', 'Cuci tangan pakai sabun'), opsi('🍪', 'Langsung makan kue')] },
    ], 'Hubungkan dengan kegiatan hari ini, misalnya sebelum makan siang.'),
  ]),
  mod('sd-man-2', 'SD', 'kemandirian', 2, '🦷', 'Menggosok Gigi', 'Siswa melakukan urutan menggosok gigi dan mengetahui waktunya.', [
    kenal('Langkah Menggosok Gigi', langkah(GOSOK_GIGI), 'Gunakan sikat gigi asli sebagai contoh.'),
    urut('Puzzle Langkah', 'Geser langkah menggosok gigi ke urutan yang benar!', GOSOK_GIGI, 'Bila keliru, peragakan ulang langkah sebelumnya.'),
    pilih('Kapan Gosok Gigi?', [
      { prompt: 'Kapan kita menggosok gigi?', options: [opsi('🌙', 'Sebelum tidur malam'), opsi('⚽', 'Saat bermain bola')] },
      { prompt: 'Berapa kali sehari kita menggosok gigi?', options: [{ big: '2', label: 'Dua kali', say: 'dua kali' }, { big: '0', label: 'Tidak pernah', say: 'tidak pernah' }], explain: 'Kita menggosok gigi dua kali sehari: pagi dan sebelum tidur.' },
    ], 'Buat jadwal gosok gigi bergambar untuk ditempel di rumah.'),
  ]),
  mod('sd-man-3', 'SD', 'kemandirian', 3, '🚿', 'Mandi Sendiri', 'Siswa mengurutkan langkah mandi dan menjaga kebersihan badan.', [
    kenal('Langkah Mandi', langkah(MANDI), 'Gunakan gambar urutan mandi yang ditempel di kamar mandi rumah.'),
    urut('Puzzle Langkah', 'Geser langkah mandi ke urutan yang benar!', MANDI, 'Tanyakan apa yang dilakukan sesudah memakai sabun.'),
    pilih('Ayo Jawab', [
      { prompt: 'Berapa kali sehari kita mandi?', options: [{ big: '2', label: 'Dua kali', say: 'dua kali' }, { big: '0', label: 'Tidak mandi', say: 'tidak mandi' }], explain: 'Kita mandi dua kali sehari: pagi dan sore.' },
      { prompt: 'Untuk mengeringkan badan, kita pakai…', options: [{ svg: 'handuk', label: 'Handuk', say: 'handuk' }, opsi('📖', 'Buku')] },
    ], 'Ingatkan untuk menggosok bagian yang sering terlupa: leher, ketiak, kaki.'),
  ]),
  mod('sd-man-4', 'SD', 'kemandirian', 4, '👕', 'Memakai Baju', 'Siswa memakai baju sendiri dan memilih pakaian sesuai kegiatan.', [
    kenal('Langkah Memakai Baju', langkah(BAJU), 'Berlatih dengan baju berkancing besar terlebih dahulu.'),
    urut('Puzzle Langkah', 'Geser langkah memakai baju ke urutan yang benar!', BAJU, 'Praktikkan langsung setelah selesai.'),
    pilih('Baju yang Cocok', [
      { prompt: 'Mau tidur malam. Pakai baju apa?', options: [opsi('🛌', 'Piyama'), opsi('🎒', 'Seragam sekolah')] },
      { prompt: 'Hujan turun. Kamu pakai…', options: [opsi('🧥', 'Jas hujan'), opsi('🩳', 'Celana renang')] },
      { prompt: 'Berangkat ke sekolah. Pakai baju apa?', options: [opsi('👔', 'Seragam sekolah'), opsi('🛌', 'Piyama')] },
    ], 'Diskusikan alasan setiap pilihan.'),
  ]),
  mod('sd-man-5', 'SD', 'kemandirian', 5, '🍽️', 'Makan dengan Rapi', 'Siswa makan sendiri dengan rapi dan sopan.', [
    kenal('Langkah Makan', langkah(MAKAN), 'Praktikkan saat jam makan bersama di sekolah.'),
    urut('Puzzle Langkah', 'Geser langkah makan ke urutan yang benar!', MAKAN, 'Tekankan cuci tangan sebelum makan.'),
    kelompok('Baik atau Tidak Baik?', 'Geser gambar ke tempat yang benar!', [baik, tidakBaik], [
      { emoji: '🤐', label: 'Mengunyah dengan mulut tertutup', group: 'baik' },
      { emoji: '🍽️', label: 'Membereskan piring', group: 'baik' },
      { emoji: '🗣️', label: 'Bicara saat mulut penuh', group: 'tidak' },
      { emoji: '🍚', label: 'Membuang-buang nasi', group: 'tidak' },
    ], 'Peragakan perilaku baik dan minta siswa menirukan.'),
  ]),
  mod('sd-man-6', 'SD', 'kemandirian', 6, '✂️', 'Memotong Kuku', 'Siswa mengetahui pentingnya kuku bersih dan langkah memotong kuku dengan bantuan.', [
    kenal('Langkah Memotong Kuku', langkah(POTONG_KUKU), 'Untuk anak SD, memotong kuku tetap dengan bantuan orang dewasa.'),
    urut('Puzzle Langkah', 'Geser langkah memotong kuku ke urutan yang benar!', POTONG_KUKU, 'Tunjukkan gunting kuku asli dan cara memegangnya.'),
    pilih('Ayo Jawab', [
      { prompt: 'Kukumu panjang dan kotor. Apa yang harus dilakukan?', options: [opsi('✂️', 'Dipotong'), opsi('🍪', 'Dibiarkan saja')] },
      { prompt: 'Potongan kuku dibuang ke…', options: [opsi('🗑️', 'Tempat sampah'), opsi('🛏️', 'Kasur')] },
      { prompt: 'Kuku dipotong berapa kali?', options: [teks('Seminggu sekali'), teks('Setahun sekali')], explain: 'Kuku dipotong seminggu sekali supaya tetap pendek dan bersih.' },
    ], 'Periksa kuku siswa bersama-sama setiap hari Senin.'),
  ]),
  mod('sd-man-7', 'SD', 'kemandirian', 7, '🤧', 'Saat Batuk dan Bersin', 'Siswa menutup mulut dan hidung saat batuk/bersin, lalu mencuci tangan.', [
    kenal('Etika Batuk dan Bersin', [
      ...langkah(BATUK),
      { emoji: '💪', label: 'Tidak ada tisu? Tutup dengan lengan atas', say: 'Kalau tidak ada tisu, tutup mulut dengan lengan atas, ya!' },
    ], 'Peragakan menutup mulut dengan siku/lengan atas.'),
    urut('Puzzle Langkah', 'Geser langkahnya ke urutan yang benar!', BATUK, 'Latih bersama dengan pura-pura bersin.'),
    kelompok('Baik atau Tidak Baik?', 'Geser gambar ke tempat yang benar!', [baik, tidakBaik], [
      { emoji: '🧻', label: 'Tutup mulut dengan tisu', group: 'baik' },
      { emoji: '💪', label: 'Bersin ke lengan atas', group: 'baik' },
      { emoji: '😮‍💨', label: 'Batuk ke arah teman', group: 'tidak' },
      { emoji: '🚮', label: 'Buang tisu sembarangan', group: 'tidak' },
    ], 'Jelaskan bahwa kuman bisa menular ke teman.'),
  ]),
  mod('sd-man-8', 'SD', 'kemandirian', 8, '🗑️', 'Membuang Sampah', 'Siswa membuang sampah pada tempatnya dan membedakan sampah dengan barang yang disimpan.', [
    kenal('Ayo Buang Sampah', [
      { emoji: '🗑️', label: 'Tempat sampah', say: 'Ini tempat sampah. Buang sampah di sini, ya!' },
      { emoji: '🍬', label: 'Bungkus permen = sampah', say: 'Bungkus permen adalah sampah.' },
      { emoji: '🍌', label: 'Kulit pisang = sampah', say: 'Kulit pisang adalah sampah.' },
      { emoji: '🧃', label: 'Kotak minuman bekas = sampah', say: 'Kotak minuman bekas adalah sampah.' },
    ], 'Ajak siswa memungut sampah di kelas dan membuangnya bersama.'),
    kelompok('Sampah atau Disimpan?', 'Geser ke tempat yang benar!', [
      { id: 'sampah', emoji: '🗑️', label: 'Tempat Sampah' }, { id: 'simpan', emoji: '📚', label: 'Simpan di Rak' },
    ], [
      { emoji: '🍬', label: 'Bungkus permen', group: 'sampah' },
      { emoji: '🍌', label: 'Kulit pisang', group: 'sampah' },
      { emoji: '🧃', label: 'Kotak minuman bekas', group: 'sampah' },
      { emoji: '📖', label: 'Buku cerita', group: 'simpan' },
      { emoji: '🧸', label: 'Boneka', group: 'simpan' },
      { emoji: '✏️', label: 'Pensil', group: 'simpan' },
    ], 'Tanyakan: "Apakah barang ini masih dipakai?"'),
    pilih('Ayo Jawab', [
      { prompt: 'Selesai makan permen. Bungkusnya dibuang ke…', options: [opsi('🗑️', 'Tempat sampah'), opsi('🪟', 'Luar jendela')] },
      { prompt: 'Ada sampah di lantai kelas. Kamu…', options: [opsi('🫳', 'Memungut dan membuangnya'), opsi('🙈', 'Membiarkannya')] },
    ], 'Beri pujian setiap kali siswa membuang sampah sendiri.'),
  ]),
  mod('sd-man-9', 'SD', 'kemandirian', 9, '🏠', 'Membereskan Kamar', 'Siswa merapikan barang ke tempatnya dan membantu membereskan rumah.', [
    kelompok('Simpan di Tempatnya', 'Geser barang ke tempat yang benar!', [
      { id: 'mainan', emoji: '🧸', label: 'Kotak Mainan' }, { id: 'baju', svg: 'lemari', label: 'Lemari Baju' }, { id: 'buku', emoji: '📚', label: 'Rak Buku' },
    ], [
      { emoji: '🚗', label: 'Mobil mainan', group: 'mainan' },
      { emoji: '🪀', label: 'Yoyo', group: 'mainan' },
      { emoji: '👕', label: 'Kaos', group: 'baju' },
      { emoji: '👖', label: 'Celana', group: 'baju' },
      { emoji: '📖', label: 'Buku cerita', group: 'buku' },
      { emoji: '📒', label: 'Buku tulis', group: 'buku' },
    ], 'Tempel gambar pada kotak/lemari di rumah agar siswa tahu tempat setiap barang.'),
    urut('Puzzle Merapikan Kamar', 'Geser langkah merapikan kamar ke urutan yang benar!', [
      { emoji: '🛏️', label: 'Rapikan tempat tidur' },
      { emoji: '🧸', label: 'Simpan mainan' },
      { emoji: '👕', label: 'Lipat baju' },
      { emoji: '🧹', label: 'Sapu lantai' },
    ], 'Lakukan bersama, lalu kurangi bantuan sedikit demi sedikit.'),
  ]),
  mod('sd-man-10', 'SD', 'kemandirian', 10, '🧍', 'Anggota Tubuhku', 'Siswa mengenal anggota tubuh dan kegunaannya.', [
    kenal('Kenali Anggota Tubuh', [
      { emoji: '👁️', label: 'Mata untuk melihat', say: 'Mata. Mata untuk melihat.' },
      { emoji: '👂', label: 'Telinga untuk mendengar', say: 'Telinga. Telinga untuk mendengar.' },
      { emoji: '👃', label: 'Hidung untuk mencium', say: 'Hidung. Hidung untuk mencium bau.' },
      { emoji: '👄', label: 'Mulut untuk makan dan bicara', say: 'Mulut. Mulut untuk makan dan berbicara.' },
      { emoji: '✋', label: 'Tangan untuk memegang', say: 'Tangan. Tangan untuk memegang.' },
      { emoji: '🦶', label: 'Kaki untuk berjalan', say: 'Kaki. Kaki untuk berjalan.' },
    ], 'Minta siswa menunjuk anggota tubuhnya sendiri setiap kartu.'),
    pilih('Untuk Apa?', [
      { prompt: 'Untuk melihat, kita memakai…', options: [opsi('👁️', 'Mata'), opsi('👂', 'Telinga')] },
      { prompt: 'Untuk mendengar, kita memakai…', options: [opsi('👂', 'Telinga'), opsi('🦶', 'Kaki')] },
      { prompt: 'Untuk berjalan, kita memakai…', options: [opsi('🦶', 'Kaki'), opsi('👃', 'Hidung')] },
      { prompt: 'Untuk mencium bau bunga, kita memakai…', options: [opsi('👃', 'Hidung'), opsi('✋', 'Tangan')] },
    ], 'Mainkan "Simon berkata: pegang hidungmu!"'),
    cocok('Cocokkan Namanya', [
      { pairs: [{ emoji: '👁️', word: 'MATA' }, { emoji: '👃', word: 'HIDUNG' }, { emoji: '✋', word: 'TANGAN' }] },
    ], 'Bacakan bersama bila siswa belum lancar membaca.'),
  ]),
];

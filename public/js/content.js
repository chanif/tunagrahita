// =====================================================================
//  ISI MATERI
//  Cara menambah materi: salin satu objek modul, ganti id (harus unik),
//  level (SD/SMP/SMA), subject (literasi/numerasi/kemandirian), lalu isinya.
//
//  Jenis aktivitas:
//   kenal : { items: [kartu...] }
//   pilih : { questions: [{ prompt, say?, visual?, options: [kartu...], explain?, hint? }] }
//           >> OPSI PERTAMA = JAWABAN BENAR (urutan diacak otomatis saat tampil)
//   urut  : { prompt, steps: [kartu... dalam urutan benar] }  atau  { rounds: [ {prompt, steps}, ... ] }
//   bayar : { money: [nominal...], questions: [{ item: {emoji,label}, price }] }
//
//  "kartu" boleh berisi: emoji, big, label, text, sign+tone, money, count, say.
//  "say"  = kalimat yang dibacakan suara. Tulis huruf kecil agar tidak dieja per huruf.
// =====================================================================

import { range, kapital, terbilang, rupiah, sebutRupiah } from './util.js';

export const LEVELS = {
  SD: { label: 'SD', full: 'Sekolah Dasar', icon: '🎒' },
  SMP: { label: 'SMP', full: 'Sekolah Menengah Pertama', icon: '📘' },
  SMA: { label: 'SMA', full: 'Sekolah Menengah Atas', icon: '🎓' },
};

export const SUBJECTS = {
  literasi: { name: 'Literasi', icon: '📖', desc: 'Membaca & memahami tulisan', say: 'Literasi. Belajar membaca.' },
  numerasi: { name: 'Numerasi', icon: '🔢', desc: 'Angka, berhitung & uang', say: 'Numerasi. Belajar angka dan uang.' },
  kemandirian: { name: 'Kemandirian', icon: '🧺', desc: 'Merawat diri & kegiatan sehari-hari', say: 'Kemandirian. Belajar melakukan sendiri.' },
};

// ---------- pembantu penulisan ----------
const langkah = (steps) =>
  steps.map((s, i) => ({ ...s, label: `${i + 1}. ${s.label}`, say: `Langkah ${terbilang(i + 1)}. ${s.label}.` }));

const opsi = (emoji, label) => ({ emoji, label, say: label.toLowerCase() });

const BENDA = [
  ['🍎', 'apel'], ['⭐', 'bintang'], ['🐟', 'ikan'], ['🎈', 'balon'], ['🚗', 'mobil'],
  ['🌸', 'bunga'], ['🍌', 'pisang'], ['⚽', 'bola'], ['🐤', 'anak ayam'], ['🧁', 'kue'],
];

function pengecoh(n, max) {
  return [n - 1, n + 1, n + 2, n - 2].filter((x) => x >= 1 && x <= max + 1 && x !== n).slice(0, 2);
}

function modulAngka(id, dari, sampai, perbandingan) {
  const nums = range(dari, sampai);
  return {
    id,
    level: 'SD',
    subject: 'numerasi',
    icon: dari === 1 ? '🔢' : '🔟',
    title: `Angka ${dari} sampai ${sampai}`,
    goal: `Siswa mengenal lambang bilangan ${dari}–${sampai}, membilang benda, dan mencocokkan banyak benda dengan angkanya.`,
    activities: [
      {
        type: 'kenal',
        title: 'Kenali Angka',
        guide: 'Ajak siswa menghitung sambil menyentuh gambar satu per satu. Lanjutkan dengan benda nyata (kancing, sedotan, kelereng).',
        items: nums.map((n, i) => {
          const [e, nama] = BENDA[i % BENDA.length];
          return { emoji: e, count: n, big: String(n), say: `${kapital(terbilang(n))}. ${terbilang(n)} ${nama}.` };
        }),
      },
      {
        type: 'pilih',
        title: 'Ada Berapa?',
        acak: true,
        guide: 'Arahkan siswa menunjuk dan menghitung dengan jari sebelum memilih. Bantuan lisan: "Hitung pelan-pelan, satu… dua…".',
        questions: nums.map((n, i) => ({
          prompt: 'Ada berapa? Hitung, ya.',
          visual: { emoji: BENDA[(i + 3) % BENDA.length][0], count: n },
          options: [n, ...pengecoh(n, sampai)].map((x) => ({ big: String(x) })),
        })),
      },
      {
        type: 'pilih',
        title: 'Lebih Banyak, Lebih Sedikit',
        guide: 'Bila ragu, minta siswa menghitung kedua kelompok, lalu bandingkan angkanya.',
        questions: perbandingan.map(([a, b, e, banyak]) => ({
          prompt: banyak ? 'Mana yang lebih banyak?' : 'Mana yang lebih sedikit?',
          options: [{ emoji: e, count: a }, { emoji: e, count: b }],
        })),
      },
    ],
  };
}

const CUCI_TANGAN = [
  { emoji: '💧', label: 'Basahi tangan dengan air' },
  { emoji: '🧼', label: 'Pakai sabun' },
  { emoji: '👐', label: 'Gosok telapak dan sela jari' },
  { emoji: '🚰', label: 'Bilas dengan air bersih' },
  { emoji: '🧻', label: 'Keringkan dengan lap' },
];

const GOSOK_GIGI = [
  { emoji: '🪥', label: 'Ambil sikat gigi' },
  { emoji: '🧴', label: 'Beri pasta gigi sedikit' },
  { emoji: '😁', label: 'Sikat semua gigi pelan-pelan' },
  { emoji: '🥛', label: 'Berkumur dengan air' },
  { emoji: '✨', label: 'Cuci dan simpan sikat gigi' },
];

const PAGI = [
  { emoji: '⏰', label: 'Bangun tidur' },
  { emoji: '🛏️', label: 'Merapikan tempat tidur' },
  { emoji: '🚿', label: 'Mandi' },
  { emoji: '👕', label: 'Memakai seragam' },
  { emoji: '🍳', label: 'Sarapan' },
  { emoji: '🎒', label: 'Berangkat sekolah' },
];

const MASAK_MI = [
  { emoji: '🥘', label: 'Isi panci dengan air' },
  { emoji: '🔥', label: 'Nyalakan kompor hati-hati' },
  { emoji: '♨️', label: 'Tunggu air mendidih' },
  { emoji: '🍜', label: 'Masukkan mi' },
  { emoji: '⏲️', label: 'Masak 3 menit sambil diaduk' },
  { emoji: '🛑', label: 'Matikan kompor' },
  { emoji: '🥣', label: 'Tuang ke mangkuk dan beri bumbu' },
];

const TANDA = {
  toilet: { sign: 'TOILET', emoji: '🚻', tone: 'blue' },
  keluar: { sign: 'KELUAR', emoji: '🏃', tone: 'green' },
  licin: { sign: 'AWAS LICIN', emoji: '⚠️', tone: 'yellow' },
  dilarang: { sign: 'DILARANG MASUK', emoji: '⛔', tone: 'red' },
  sampah: { sign: 'BUANG SAMPAH DI SINI', emoji: '🗑️', tone: 'green' },
  tarik: { sign: 'TARIK', emoji: '🚪', tone: 'blue' },
  dorong: { sign: 'DORONG', emoji: '🚪', tone: 'blue' },
};

const UANG_SMP = [1000, 2000, 5000, 10000, 20000, 50000];
const WARNA_UANG = { 2000: 'abu-abu', 5000: 'cokelat', 10000: 'ungu', 20000: 'hijau', 50000: 'biru' };

// =====================================================================
export const MODULES = [
  // ======================= SD =======================
  {
    id: 'sd-lit-vokal',
    level: 'SD',
    subject: 'literasi',
    icon: '🔤',
    title: 'Huruf Vokal',
    goal: 'Siswa mengenal dan menunjuk huruf vokal A, I, U, E, O serta mengaitkannya dengan benda di sekitar.',
    activities: [
      {
        type: 'kenal',
        title: 'Kenali Huruf',
        guide: 'Tunjuk hurufnya, ucapkan bersama, lalu minta siswa menirukan. Kaitkan dengan benda nyata di kelas bila ada.',
        items: [
          { big: 'A', emoji: '🍎', label: 'A untuk Apel', say: 'A. A untuk apel.' },
          { big: 'I', emoji: '🐟', label: 'I untuk Ikan', say: 'I. I untuk ikan.' },
          { big: 'U', emoji: '🐍', label: 'U untuk Ular', say: 'U. U untuk ular.' },
          { big: 'E', emoji: '🍦', label: 'E untuk Es krim', say: 'E. E untuk es krim.' },
          { big: 'O', emoji: '💊', label: 'O untuk Obat', say: 'O. O untuk obat.' },
        ],
      },
      {
        type: 'pilih',
        title: 'Tunjuk Hurufnya',
        guide: 'Biarkan siswa memilih sendiri. Jika ragu, ucapkan ulang bunyi hurufnya; hindari langsung menunjuk jawabannya.',
        questions: [
          { prompt: 'Mana huruf A?', options: [{ big: 'A' }, { big: 'O' }] },
          { prompt: 'Mana huruf I?', options: [{ big: 'I' }, { big: 'U' }] },
          { prompt: 'Mana huruf U?', options: [{ big: 'U' }, { big: 'A' }, { big: 'E' }] },
          { prompt: 'Mana huruf E?', options: [{ big: 'E' }, { big: 'I' }, { big: 'O' }] },
          { prompt: 'Mana huruf O?', options: [{ big: 'O' }, { big: 'U' }, { big: 'A' }] },
        ],
      },
      {
        type: 'pilih',
        title: 'Huruf Awal',
        guide: 'Ucapkan nama benda pelan-pelan dengan menekankan bunyi awalnya: "aaa-pel".',
        questions: [
          { prompt: 'Apel dimulai dengan huruf apa?', visual: { emoji: '🍎', label: 'Apel' }, options: [{ big: 'A' }, { big: 'U' }] },
          { prompt: 'Ikan dimulai dengan huruf apa?', visual: { emoji: '🐟', label: 'Ikan' }, options: [{ big: 'I' }, { big: 'O' }] },
          { prompt: 'Ular dimulai dengan huruf apa?', visual: { emoji: '🐍', label: 'Ular' }, options: [{ big: 'U' }, { big: 'E' }, { big: 'A' }] },
          { prompt: 'Obat dimulai dengan huruf apa?', visual: { emoji: '💊', label: 'Obat' }, options: [{ big: 'O' }, { big: 'I' }, { big: 'U' }] },
        ],
      },
    ],
  },
  {
    id: 'sd-lit-sukukata',
    level: 'SD',
    subject: 'literasi',
    icon: '🧩',
    title: 'Menyusun Suku Kata',
    goal: 'Siswa membaca suku kata terbuka (konsonan-vokal) dan menyusunnya menjadi kata bermakna.',
    activities: [
      {
        type: 'kenal',
        title: 'Baca Suku Kata',
        guide: 'Bacakan per suku kata sambil bertepuk satu kali untuk setiap suku kata.',
        items: [
          { emoji: '⚽', big: 'BO - LA', label: 'bola', say: 'bo. la. bola.' },
          { emoji: '📖', big: 'BU - KU', label: 'buku', say: 'bu. ku. buku.' },
          { emoji: '🍞', big: 'RO - TI', label: 'roti', say: 'ro. ti. roti.' },
          { emoji: '🧹', big: 'SA - PU', label: 'sapu', say: 'sa. pu. sapu.' },
          { emoji: '👟', big: 'SE - PA - TU', label: 'sepatu', say: 'se. pa. tu. sepatu.' },
        ],
      },
      {
        type: 'urut',
        title: 'Susun Katanya',
        guide: 'Jika siswa kesulitan, tutup suku kata lain dengan tangan dan bacakan satu per satu.',
        rounds: [
          { prompt: 'Susun kata BOLA', say: 'Ayo susun kata bola.', visual: { emoji: '⚽' }, steps: [{ big: 'BO', say: 'bo' }, { big: 'LA', say: 'la' }], doneSay: 'Bola! Hebat!' },
          { prompt: 'Susun kata BUKU', say: 'Ayo susun kata buku.', visual: { emoji: '📖' }, steps: [{ big: 'BU', say: 'bu' }, { big: 'KU', say: 'ku' }], doneSay: 'Buku! Pintar!' },
          { prompt: 'Susun kata ROTI', say: 'Ayo susun kata roti.', visual: { emoji: '🍞' }, steps: [{ big: 'RO', say: 'ro' }, { big: 'TI', say: 'ti' }], doneSay: 'Roti! Bagus!' },
          { prompt: 'Susun kata SAPU', say: 'Ayo susun kata sapu.', visual: { emoji: '🧹' }, steps: [{ big: 'SA', say: 'sa' }, { big: 'PU', say: 'pu' }], doneSay: 'Sapu! Hebat!' },
          { prompt: 'Susun kata SEPATU', say: 'Ayo susun kata sepatu.', visual: { emoji: '👟' }, steps: [{ big: 'SE', say: 'se' }, { big: 'PA', say: 'pa' }, { big: 'TU', say: 'tu' }], doneSay: 'Sepatu! Luar biasa!' },
        ],
      },
    ],
  },
  modulAngka('sd-num-1-5', 1, 5, [
    [4, 1, '🍎', true],
    [5, 2, '🎈', true],
    [1, 3, '🐟', false],
    [2, 5, '⭐', false],
  ]),
  modulAngka('sd-num-6-10', 6, 10, [
    [9, 6, '🍌', true],
    [10, 7, '🌸', true],
    [6, 8, '🚗', false],
    [7, 10, '🧁', false],
  ]),
  {
    id: 'sd-mandiri-cucitangan',
    level: 'SD',
    subject: 'kemandirian',
    icon: '🧼',
    title: 'Mencuci Tangan',
    goal: 'Siswa melakukan urutan mencuci tangan dengan sabun dan mengetahui kapan harus mencuci tangan.',
    activities: [
      {
        type: 'kenal',
        title: 'Langkah Mencuci Tangan',
        guide: 'Setelah melihat di layar, praktikkan langsung di wastafel. Ucapkan setiap langkah bersama siswa.',
        items: langkah(CUCI_TANGAN),
      },
      { type: 'urut', title: 'Susun Langkahnya', guide: 'Tanyakan: "Kalau mau cuci tangan, apa yang dilakukan dulu?"', prompt: 'Susun langkah mencuci tangan.', steps: CUCI_TANGAN },
      {
        type: 'pilih',
        title: 'Kapan Cuci Tangan?',
        guide: 'Hubungkan dengan kegiatan siswa hari ini, misalnya sebelum makan siang.',
        questions: [
          { prompt: 'Kapan kita mencuci tangan?', options: [opsi('🍽️', 'Sebelum makan'), opsi('😴', 'Saat tidur')] },
          { prompt: 'Sesudah dari toilet, kita…', options: [opsi('🧼', 'Cuci tangan'), opsi('📺', 'Menonton TV')] },
          { prompt: 'Tangan kotor sesudah bermain. Apa yang kamu lakukan?', options: [opsi('🧼', 'Cuci tangan pakai sabun'), opsi('🍪', 'Langsung makan kue')] },
        ],
      },
    ],
  },
  {
    id: 'sd-mandiri-gosokgigi',
    level: 'SD',
    subject: 'kemandirian',
    icon: '🪥',
    title: 'Menggosok Gigi',
    goal: 'Siswa melakukan urutan menggosok gigi dan mengetahui waktu menggosok gigi.',
    activities: [
      { type: 'kenal', title: 'Langkah Menggosok Gigi', guide: 'Gunakan sikat gigi asli sebagai contoh. Peragakan gerakan menyikat pelan-pelan.', items: langkah(GOSOK_GIGI) },
      { type: 'urut', title: 'Susun Langkahnya', guide: 'Bila siswa salah urutan, peragakan ulang langkah sebelumnya.', prompt: 'Susun langkah menggosok gigi.', steps: GOSOK_GIGI },
      {
        type: 'pilih',
        title: 'Kapan Gosok Gigi?',
        guide: 'Buat jadwal gosok gigi bergambar untuk ditempel di rumah.',
        questions: [
          { prompt: 'Kapan kita menggosok gigi?', options: [opsi('🌙', 'Sebelum tidur malam'), opsi('⚽', 'Saat bermain bola')] },
          { prompt: 'Berapa kali sehari kita menggosok gigi?', options: [{ big: '2', label: 'Dua kali', say: 'dua kali' }, { big: '0', label: 'Tidak pernah', say: 'tidak pernah' }], explain: 'Kita menggosok gigi dua kali sehari: pagi dan sebelum tidur.' },
        ],
      },
    ],
  },

  // ======================= SMP =======================
  {
    id: 'smp-lit-tanda',
    level: 'SMP',
    subject: 'literasi',
    icon: '🚻',
    title: 'Membaca Tanda di Sekitar',
    goal: 'Siswa membaca dan memahami tanda/tulisan umum di sekolah dan tempat umum, serta bertindak sesuai tanda.',
    activities: [
      {
        type: 'kenal',
        title: 'Kenali Tandanya',
        guide: 'Ajak siswa berkeliling sekolah mencari tanda yang sama setelah kegiatan ini.',
        items: [
          { ...TANDA.toilet, label: 'Tempat buang air', say: 'Toilet. Tempat buang air.' },
          { ...TANDA.keluar, label: 'Pintu untuk keluar gedung', say: 'Keluar. Pintu untuk keluar gedung.' },
          { ...TANDA.licin, label: 'Hati-hati, lantai licin', say: 'Awas licin. Hati-hati, berjalan pelan-pelan.' },
          { ...TANDA.dilarang, label: 'Kita tidak boleh masuk', say: 'Dilarang masuk. Kita tidak boleh masuk.' },
          { ...TANDA.sampah, label: 'Tempat membuang sampah', say: 'Buang sampah di sini. Tempat membuang sampah.' },
          { ...TANDA.dorong, label: 'Pintu didorong', say: 'Dorong. Pintu ini didorong.' },
          { ...TANDA.tarik, label: 'Pintu ditarik', say: 'Tarik. Pintu ini ditarik.' },
        ],
      },
      {
        type: 'pilih',
        title: 'Cari Tandanya',
        guide: 'Ini latihan membaca: tulisan pada pilihan sengaja tidak dibacakan. Bantu dengan mengeja bila perlu.',
        questions: [
          { prompt: 'Kamu ingin buang air kecil. Cari tandanya!', options: [TANDA.toilet, TANDA.keluar] },
          { prompt: 'Ada bahaya. Kamu harus keluar gedung. Cari tandanya!', options: [TANDA.keluar, TANDA.dilarang] },
          { prompt: 'Kamu punya bungkus permen. Di mana membuangnya?', options: [TANDA.sampah, TANDA.toilet] },
        ],
      },
      {
        type: 'pilih',
        title: 'Apa yang Kamu Lakukan?',
        guide: 'Tanyakan alasan pilihan siswa agar pemahaman tanda lebih kuat.',
        questions: [
          { prompt: 'Ada tanda ini. Apa yang kamu lakukan?', visual: TANDA.licin, options: [opsi('🚶', 'Jalan pelan-pelan'), opsi('🏃', 'Berlari')] },
          { prompt: 'Ada tanda ini di pintu. Bolehkah kamu masuk?', visual: TANDA.dilarang, options: [opsi('🙅', 'Tidak boleh masuk'), opsi('🙆', 'Boleh masuk')] },
          { prompt: 'Di pintu ada tulisan ini. Apa yang kamu lakukan?', say: 'Baca tulisan di pintu. Apa yang kamu lakukan?', visual: TANDA.tarik, options: [opsi('⬅️', 'Tarik pintunya'), opsi('➡️', 'Dorong pintunya')] },
        ],
      },
    ],
  },
  {
    id: 'smp-num-uang',
    level: 'SMP',
    subject: 'numerasi',
    icon: '💵',
    title: 'Mengenal Uang',
    goal: 'Siswa mengenal nilai uang koin dan kertas Rp1.000–Rp50.000 serta membandingkan nilainya.',
    activities: [
      {
        type: 'kenal',
        title: 'Kenali Uang',
        guide: 'Gunakan uang asli (atau mainan) di samping layar. Tunjukkan angka dan warna pada uang.',
        items: UANG_SMP.map((v) => ({
          money: v,
          label: rupiah(v),
          say: `${kapital(sebutRupiah(v))}.${WARNA_UANG[v] ? ` Warnanya ${WARNA_UANG[v]}.` : ' Ini uang koin.'}`,
        })),
      },
      {
        type: 'pilih',
        title: 'Mana Uangnya?',
        acak: true,
        guide: 'Arahkan siswa melihat angka pada uang, bukan hanya warnanya.',
        questions: [
          { prompt: 'Mana uang lima ribu?', options: [{ money: 5000 }, { money: 2000 }, { money: 10000 }] },
          { prompt: 'Mana uang dua ribu?', options: [{ money: 2000 }, { money: 20000 }, { money: 5000 }] },
          { prompt: 'Mana uang sepuluh ribu?', options: [{ money: 10000 }, { money: 1000 }, { money: 50000 }] },
          { prompt: 'Mana uang lima puluh ribu?', options: [{ money: 50000 }, { money: 5000 }, { money: 20000 }] },
          { prompt: 'Mana uang dua puluh ribu?', options: [{ money: 20000 }, { money: 2000 }, { money: 10000 }] },
        ],
      },
      {
        type: 'pilih',
        title: 'Mana Lebih Besar?',
        guide: 'Bandingkan dengan pertanyaan: "Kalau beli permen, uang mana yang bisa dapat lebih banyak?"',
        questions: [
          { prompt: 'Mana yang nilainya lebih besar?', options: [{ money: 10000 }, { money: 2000 }] },
          { prompt: 'Mana yang nilainya lebih besar?', options: [{ money: 50000 }, { money: 20000 }] },
          { prompt: 'Mana yang nilainya lebih kecil?', options: [{ money: 1000 }, { money: 5000 }] },
        ],
      },
    ],
  },
  {
    id: 'smp-num-bayar',
    level: 'SMP',
    subject: 'numerasi',
    icon: '🛒',
    title: 'Membayar dengan Uang Pas',
    goal: 'Siswa menggabungkan beberapa uang untuk membayar barang dengan uang pas.',
    activities: [
      {
        type: 'bayar',
        title: 'Belanja di Kantin',
        money: [1000, 2000, 5000],
        guide: 'Mulai dari harga kecil. Ajak siswa menyebut jumlah uang setiap kali menambah uang.',
        questions: [
          { item: { emoji: '🍬', label: 'Permen' }, price: 1000 },
          { item: { emoji: '✏️', label: 'Pensil' }, price: 2000 },
          { item: { emoji: '🍞', label: 'Roti' }, price: 3000 },
          { item: { emoji: '📒', label: 'Buku tulis' }, price: 5000 },
          { item: { emoji: '🧃', label: 'Jus kotak' }, price: 7000 },
        ],
      },
      {
        type: 'bayar',
        title: 'Belanja di Toko',
        money: [1000, 2000, 5000, 10000],
        guide: 'Dorong siswa memakai uang yang lebih besar terlebih dahulu, lalu menambah uang kecil.',
        questions: [
          { item: { emoji: '🍱', label: 'Nasi kotak' }, price: 10000 },
          { item: { emoji: '🧦', label: 'Kaus kaki' }, price: 12000 },
          { item: { emoji: '🧢', label: 'Topi' }, price: 15000 },
        ],
      },
    ],
  },
  {
    id: 'smp-mandiri-pagi',
    level: 'SMP',
    subject: 'kemandirian',
    icon: '🌅',
    title: 'Kegiatan Pagi Hari',
    goal: 'Siswa mengurutkan kegiatan rutin pagi hari dan mengenal waktu pagi, siang, dan malam.',
    activities: [
      { type: 'kenal', title: 'Kegiatan Pagi', guide: 'Tanyakan kegiatan pagi siswa hari ini dan cocokkan dengan gambar.', items: langkah(PAGI) },
      { type: 'urut', title: 'Susun Kegiatannya', guide: 'Bila keliru, tanyakan: "Sebelum sarapan, kamu sudah mandi belum?"', prompt: 'Susun kegiatan pagi hari.', steps: PAGI },
      {
        type: 'pilih',
        title: 'Pagi, Siang, atau Malam?',
        guide: 'Hubungkan dengan tanda alam: matahari terbit, matahari terik, langit gelap.',
        questions: [
          { prompt: 'Kapan kita sarapan?', options: [opsi('🌅', 'Pagi'), opsi('🌙', 'Malam')] },
          { prompt: 'Kapan kita tidur malam?', options: [opsi('🌙', 'Malam'), opsi('☀️', 'Siang')] },
          { prompt: 'Matahari terbit. Ini waktu…', visual: { emoji: '🌅' }, options: [opsi('🌅', 'Pagi'), opsi('🌙', 'Malam')] },
          { prompt: 'Sebelum berangkat sekolah, kita…', options: [opsi('🎒', 'Memeriksa isi tas'), opsi('🛌', 'Tidur lagi')] },
        ],
      },
    ],
  },

  // ======================= SMA =======================
  {
    id: 'sma-lit-label',
    level: 'SMA',
    subject: 'literasi',
    icon: '🏷️',
    title: 'Membaca Label & Petunjuk',
    goal: 'Siswa membaca label kemasan, aturan minum obat, tanda bahaya, dan petunjuk sederhana untuk kehidupan sehari-hari.',
    activities: [
      {
        type: 'kenal',
        title: 'Kenali Label',
        guide: 'Bawa kemasan asli (obat, susu, mi instan). Minta siswa mencari tulisan yang sama di kemasan.',
        items: [
          { emoji: '🥫', text: 'Baik digunakan sebelum:\n10-05-2027', label: 'Tanggal kedaluwarsa', say: 'Tanggal kedaluwarsa. Makanan hanya boleh dimakan sebelum tanggal ini.' },
          { emoji: '💊', text: '3 x 1 sehari', label: 'Aturan minum obat', say: 'Tiga kali satu sehari. Artinya, obat diminum tiga kali dalam sehari, setiap kali satu.' },
          { emoji: '🥛', text: 'Simpan di kulkas', label: 'Cara menyimpan', say: 'Simpan di kulkas. Barang ini harus disimpan di tempat dingin.' },
          { sign: 'MUDAH TERBAKAR', emoji: '🔥', tone: 'red', label: 'Jauhkan dari api', say: 'Mudah terbakar. Jauhkan dari api.' },
          { emoji: '🍜', text: 'Rebus mi selama 3 menit', label: 'Petunjuk memasak', say: 'Petunjuk memasak. Rebus mi selama tiga menit.' },
        ],
      },
      {
        type: 'pilih',
        title: 'Pahami Labelnya',
        guide: 'Minta siswa membaca label dengan suara keras sebelum menjawab. Pilihan jawaban dibacakan untuk membantu.',
        questions: [
          {
            prompt: 'Baca label obat ini. Berapa kali obat diminum dalam sehari?',
            visual: { emoji: '💊', text: '3 x 1 sehari' },
            options: [{ big: '3', label: 'Tiga kali', say: 'tiga kali' }, { big: '1', label: 'Satu kali', say: 'satu kali' }],
            explain: '3 x 1 artinya tiga kali sehari, setiap kali satu tablet.',
          },
          {
            prompt: 'Baca labelnya. Di mana susu ini disimpan?',
            visual: { emoji: '🥛', text: 'Simpan di kulkas' },
            options: [opsi('🧊', 'Di kulkas'), opsi('☀️', 'Di bawah matahari')],
          },
          {
            prompt: 'Ada tanda ini pada botol. Apa yang harus dijauhkan?',
            visual: { sign: 'MUDAH TERBAKAR', emoji: '🔥', tone: 'red' },
            options: [opsi('🔥', 'Api'), opsi('💧', 'Air')],
          },
          {
            prompt: 'Hari ini tanggal 5 Juni 2026. Bolehkah roti ini dimakan?',
            visual: { emoji: '🍞', text: 'Baik digunakan sebelum:\n01-06-2026' },
            options: [opsi('🙅', 'Tidak, sudah kedaluwarsa'), opsi('😋', 'Boleh dimakan')],
            explain: 'Tanggalnya sudah lewat. Makanan kedaluwarsa bisa membuat sakit perut.',
          },
          {
            prompt: 'Baca petunjuknya. Berapa menit mi direbus?',
            visual: { emoji: '🍜', text: 'Rebus mi selama 3 menit' },
            options: [{ big: '3', label: '3 menit', say: 'tiga menit' }, { big: '10', label: '10 menit', say: 'sepuluh menit' }],
          },
        ],
      },
    ],
  },
  {
    id: 'sma-num-belanja',
    level: 'SMA',
    subject: 'numerasi',
    icon: '🧾',
    title: 'Belanja & Uang Kembalian',
    goal: 'Siswa membayar belanja kebutuhan sehari-hari, menentukan cukup tidaknya uang, dan menghitung uang kembalian sederhana.',
    activities: [
      {
        type: 'bayar',
        title: 'Bayar dengan Uang Pas',
        money: [1000, 2000, 5000, 10000, 20000, 50000],
        guide: 'Ajak siswa memilih uang terbesar yang tidak melebihi harga, lalu melengkapinya.',
        questions: [
          { item: { emoji: '🧼', label: 'Sabun mandi' }, price: 4000 },
          { item: { emoji: '🥚', label: 'Telur' }, price: 12000 },
          { item: { emoji: '🍚', label: 'Beras' }, price: 15000 },
          { item: { emoji: '👕', label: 'Kaos' }, price: 35000 },
        ],
      },
      {
        type: 'pilih',
        title: 'Uangnya Cukup?',
        guide: 'Gunakan uang asli/mainan: letakkan uang siswa di samping harga lalu bandingkan.',
        questions: [
          {
            prompt: 'Uangmu Rp20.000. Cukupkah untuk membeli beras Rp15.000?',
            say: `Uangmu ${sebutRupiah(20000)}. Cukupkah untuk membeli beras seharga ${sebutRupiah(15000)}?`,
            visual: { emoji: '🍚', text: 'Harga Rp15.000\nUangmu Rp20.000' },
            options: [opsi('✅', 'Cukup'), opsi('❌', 'Tidak cukup')],
            explain: 'Dua puluh ribu lebih besar dari lima belas ribu. Uangnya cukup.',
          },
          {
            prompt: 'Uangmu Rp10.000. Cukupkah untuk membeli kaos Rp35.000?',
            say: `Uangmu ${sebutRupiah(10000)}. Cukupkah untuk membeli kaos seharga ${sebutRupiah(35000)}?`,
            visual: { emoji: '👕', text: 'Harga Rp35.000\nUangmu Rp10.000' },
            options: [opsi('❌', 'Tidak cukup'), opsi('✅', 'Cukup')],
            explain: 'Sepuluh ribu lebih kecil dari tiga puluh lima ribu. Uangnya tidak cukup.',
          },
        ],
      },
      {
        type: 'pilih',
        title: 'Berapa Kembaliannya?',
        guide: 'Peragakan dengan uang mainan: kasir mengembalikan selisih uang. Boleh menghitung maju dari harga ke uang yang dibayar.',
        questions: [
          {
            prompt: 'Harga roti Rp7.000. Kamu membayar Rp10.000. Berapa kembaliannya?',
            say: `Harga roti ${sebutRupiah(7000)}. Kamu membayar ${sebutRupiah(10000)}. Berapa kembaliannya?`,
            visual: { emoji: '🍞', text: 'Harga Rp7.000\nBayar Rp10.000' },
            options: [
              { emoji: '💵', label: 'Rp3.000', say: 'tiga ribu' },
              { emoji: '💵', label: 'Rp7.000', say: 'tujuh ribu' },
              { emoji: '💵', label: 'Rp17.000', say: 'tujuh belas ribu' },
            ],
            explain: 'Sepuluh ribu dikurangi tujuh ribu sama dengan tiga ribu.',
          },
          {
            prompt: 'Harga beras Rp15.000. Kamu membayar Rp20.000. Berapa kembaliannya?',
            say: `Harga beras ${sebutRupiah(15000)}. Kamu membayar ${sebutRupiah(20000)}. Berapa kembaliannya?`,
            visual: { emoji: '🍚', text: 'Harga Rp15.000\nBayar Rp20.000' },
            options: [
              { emoji: '💵', label: 'Rp5.000', say: 'lima ribu' },
              { emoji: '💵', label: 'Rp15.000', say: 'lima belas ribu' },
              { emoji: '💵', label: 'Rp10.000', say: 'sepuluh ribu' },
            ],
            explain: 'Dua puluh ribu dikurangi lima belas ribu sama dengan lima ribu.',
          },
          {
            prompt: 'Harga kaos Rp35.000. Kamu membayar Rp50.000. Berapa kembaliannya?',
            say: `Harga kaos ${sebutRupiah(35000)}. Kamu membayar ${sebutRupiah(50000)}. Berapa kembaliannya?`,
            visual: { emoji: '👕', text: 'Harga Rp35.000\nBayar Rp50.000' },
            options: [
              { emoji: '💵', label: 'Rp15.000', say: 'lima belas ribu' },
              { emoji: '💵', label: 'Rp25.000', say: 'dua puluh lima ribu' },
              { emoji: '💵', label: 'Rp5.000', say: 'lima ribu' },
            ],
            explain: 'Lima puluh ribu dikurangi tiga puluh lima ribu sama dengan lima belas ribu.',
          },
        ],
      },
    ],
  },
  {
    id: 'sma-mandiri-masak',
    level: 'SMA',
    subject: 'kemandirian',
    icon: '🍜',
    title: 'Memasak Mi Instan',
    goal: 'Siswa mengurutkan langkah memasak mi instan dan menerapkan keselamatan di dapur.',
    activities: [
      { type: 'kenal', title: 'Langkah Memasak', guide: 'Setelah di layar, praktikkan di dapur sekolah dengan pengawasan.', items: langkah(MASAK_MI) },
      { type: 'urut', title: 'Susun Langkahnya', guide: 'Tekankan langkah keselamatan: menyalakan dan mematikan kompor.', prompt: 'Susun langkah memasak mi instan.', steps: MASAK_MI },
      {
        type: 'pilih',
        title: 'Aman di Dapur',
        guide: 'Diskusikan apa yang terjadi bila aturan keselamatan dilanggar.',
        questions: [
          { prompt: 'Panci panas! Apa yang kamu pakai untuk memegangnya?', options: [opsi('🧤', 'Kain lap atau sarung tangan'), opsi('✋', 'Tangan langsung')] },
          { prompt: 'Selesai memasak. Kompornya…', options: [opsi('🛑', 'Dimatikan'), opsi('🔥', 'Dibiarkan menyala')] },
          {
            prompt: 'Tercium bau gas di dapur. Apa yang kamu lakukan?',
            options: [opsi('📢', 'Jangan nyalakan api, panggil orang dewasa'), opsi('🔥', 'Nyalakan kompor')],
            explain: 'Bau gas berbahaya. Jangan menyalakan api atau sakelar, buka jendela, dan segera panggil orang dewasa.',
          },
        ],
      },
    ],
  },
  {
    id: 'sma-mandiri-aman',
    level: 'SMA',
    subject: 'kemandirian',
    icon: '🛡️',
    title: 'Aman di Jalan & Internet',
    goal: 'Siswa mengetahui cara menjaga keselamatan diri di jalan raya dan saat menggunakan ponsel/internet.',
    activities: [
      {
        type: 'kenal',
        title: 'Aturan Aman',
        guide: 'Gunakan contoh nyata: rute siswa dari rumah ke sekolah dan aplikasi yang sering dipakai siswa.',
        items: [
          { emoji: '🚦', label: 'Lampu merah: berhenti dan tunggu', say: 'Lampu merah. Berhenti dan tunggu.' },
          { emoji: '🦓', label: 'Menyeberang di zebra cross', say: 'Menyeberang jalan di zebra cross. Lihat kanan dan kiri dulu.' },
          { emoji: '👮', label: 'Tersesat? Minta tolong petugas', say: 'Kalau tersesat, minta tolong polisi atau petugas.' },
          { emoji: '🔒', label: 'Rahasiakan PIN dan kata sandi', say: 'PIN dan kata sandi itu rahasia. Jangan berikan kepada siapa pun.' },
          { emoji: '🏠', label: 'Jangan beri alamat ke orang asing', say: 'Jangan memberikan alamat rumah kepada orang asing di internet.' },
        ],
      },
      {
        type: 'pilih',
        title: 'Apa yang Kamu Lakukan?',
        acak: true,
        guide: 'Lanjutkan dengan bermain peran: guru menjadi "orang asing" dan siswa berlatih menolak.',
        questions: [
          { prompt: 'Lampu untuk pejalan kaki berwarna merah. Kamu…', visual: { emoji: '🚦' }, options: [opsi('🧍', 'Berhenti dan tunggu'), opsi('🏃', 'Langsung menyeberang')] },
          { prompt: 'Kamu mau menyeberang jalan. Di mana yang aman?', options: [opsi('🦓', 'Di zebra cross'), opsi('🚗', 'Di antara mobil')] },
          { prompt: 'Kamu tersesat di jalan. Siapa yang kamu mintai tolong?', options: [opsi('👮', 'Polisi atau petugas'), opsi('🚐', 'Orang asing yang mengajak naik mobil')] },
          {
            prompt: 'Ada orang tidak dikenal di internet meminta PIN-mu. Kamu…',
            options: [opsi('🙅', 'Tidak memberi, lalu cerita ke guru atau orang tua'), opsi('📱', 'Memberikan PIN')],
            explain: 'PIN itu rahasia. Ceritakan kepada guru atau orang tua jika ada yang memintanya.',
          },
          {
            prompt: 'Ada pesan: "Kamu menang hadiah! Kirim alamat rumahmu." Kamu…',
            options: [opsi('🙅', 'Abaikan dan tanya orang tua'), opsi('🏠', 'Kirim alamat rumah')],
            explain: 'Pesan hadiah dari orang tidak dikenal biasanya penipuan. Jangan kirim data pribadi.',
          },
        ],
      },
    ],
  },
];

export const moduleById = (id) => MODULES.find((m) => m.id === id) || null;
export const modulesFor = (level, subject) =>
  MODULES.filter((m) => m.level === level && (!subject || m.subject === subject));

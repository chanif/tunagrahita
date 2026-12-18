// ===================== MATERI SMP (30 level) =====================
import {
  mod, kenal, fc, pilih, urut, urutRonde, kelompok, kelompokRonde, cocok, bayar,
  langkah, opsi, teks, keping, angka, pengecoh, kartuUang, UANG, rupiah, sebutRupiah, terbilang, kapital,
} from './lib.js';

const TANDA = {
  toilet: { sign: 'TOILET', emoji: '🚻', tone: 'blue', say: 'Toilet. Tempat buang air.' },
  kantin: { sign: 'KANTIN', emoji: '🍱', tone: 'green', say: 'Kantin. Tempat membeli makanan.' },
  perpus: { sign: 'PERPUSTAKAAN', emoji: '📚', tone: 'blue', say: 'Perpustakaan. Tempat membaca dan meminjam buku.' },
  uks: { sign: 'UKS', emoji: '🩹', tone: 'red', say: 'U K S. Tempat berobat di sekolah kalau sakit.' },
  kantor: { sign: 'RUANG GURU', emoji: '🧑‍🏫', tone: 'green', say: 'Ruang guru. Tempat bapak dan ibu guru.' },
  keluar: { sign: 'KELUAR', emoji: '🏃', tone: 'green', say: 'Keluar. Pintu untuk keluar gedung.' },
  licin: { sign: 'AWAS LICIN', emoji: '⚠️', tone: 'yellow', say: 'Awas licin. Hati-hati, berjalan pelan-pelan.' },
  dilarang: { sign: 'DILARANG MASUK', emoji: '⛔', tone: 'red', say: 'Dilarang masuk. Kita tidak boleh masuk.' },
  rokok: { sign: 'DILARANG MEROKOK', emoji: '🚭', tone: 'red', say: 'Dilarang merokok.' },
  sampah: { sign: 'BUANG SAMPAH DI SINI', emoji: '🗑️', tone: 'green', say: 'Buang sampah di sini.' },
  tarik: { sign: 'TARIK', emoji: '🚪', tone: 'blue', say: 'Tarik. Pintu ini ditarik.' },
  dorong: { sign: 'DORONG', emoji: '🚪', tone: 'blue', say: 'Dorong. Pintu ini didorong.' },
};
const tanda = (t) => {
  const { say, ...v } = t;
  return v;
};

const HARI = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU', 'MINGGU'];
const word = (w) => ({ big: w, say: w.toLowerCase() });

const jamKata = (h, m = 0) => {
  const jam = terbilang(h % 12 === 0 ? 12 : h % 12);
  return m === 0 ? `jam ${jam}` : `jam ${jam} lewat ${terbilang(m)} menit`;
};
const jamStr = (h, m = 0) => `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
const labelJam = (h, m = 0) => `Jam ${h % 12 === 0 ? 12 : h % 12}${m ? '.' + String(m).padStart(2, '0') : ''}`;

const PAGI = [
  { emoji: '⏰', label: 'Bangun tidur' },
  { emoji: '🛏️', label: 'Merapikan tempat tidur' },
  { emoji: '🚿', label: 'Mandi' },
  { emoji: '👕', label: 'Memakai seragam' },
  { emoji: '🍳', label: 'Sarapan' },
  { emoji: '🎒', label: 'Berangkat sekolah' },
];
const MALAM = [
  { emoji: '🍛', label: 'Makan malam' },
  { emoji: '📚', label: 'Belajar dan siapkan tas' },
  { emoji: '🪥', label: 'Gosok gigi' },
  { emoji: '🛌', label: 'Pakai piyama' },
  { emoji: '🤲', label: 'Berdoa' },
  { emoji: '😴', label: 'Tidur' },
];
const KASUR = [
  { emoji: '🛏️', label: 'Bangun dan turun dari kasur' },
  { emoji: '🧺', label: 'Kibaskan seprai' },
  { emoji: '🫳', label: 'Tarik seprai sampai rapi' },
  { emoji: '🛋️', label: 'Taruh bantal di atas' },
  { emoji: '🧣', label: 'Lipat selimut' },
];
const SAPU = [
  { emoji: '🧹', label: 'Ambil sapu' },
  { emoji: '🪑', label: 'Pindahkan kursi' },
  { emoji: '↘️', label: 'Sapu dari sudut ke tengah' },
  { emoji: '🫗', label: 'Kumpulkan sampah ke pengki' },
  { emoji: '🗑️', label: 'Buang ke tempat sampah' },
  { emoji: '✅', label: 'Kembalikan sapu dan kursi' },
];
const KUKU = [
  { svg: 'guntingkuku', label: 'Siapkan gunting kuku' },
  { emoji: '🧻', label: 'Alasi dengan tisu atau kertas' },
  { emoji: '✂️', label: 'Potong kuku pelan-pelan' },
  { emoji: '💅', label: 'Rapikan ujung kuku' },
  { emoji: '🗑️', label: 'Buang potongan kuku' },
  { emoji: '🧼', label: 'Cuci tangan' },
];
const LIPAT = [
  { emoji: '👕', label: 'Bentangkan baju di meja' },
  { emoji: '⬅️', label: 'Lipat sisi kiri ke tengah' },
  { emoji: '➡️', label: 'Lipat sisi kanan ke tengah' },
  { emoji: '⬆️', label: 'Lipat dari bawah ke atas' },
  { svg: 'lemari', label: 'Simpan di lemari' },
];

const organik = { id: 'organik', emoji: '🍂', label: 'Organik (mudah busuk)', tone: 'green' };
const anorganik = { id: 'anorganik', emoji: '🥤', label: 'Anorganik (plastik, kaleng)' };

export const SMP = [
  // ======================= LITERASI =======================
  mod('smp-lit-1', 'SMP', 'literasi', 1, '🏫', 'Tanda di Sekolah', 'Siswa membaca tanda ruangan di sekolah dan menggunakannya untuk mencari tempat.', [
    kenal('Kenali Tandanya', [TANDA.toilet, TANDA.kantin, TANDA.perpus, TANDA.uks, TANDA.kantor].map((t) => ({ ...t, label: t.say.split('. ')[1] })),
      'Setelah kegiatan, ajak siswa berkeliling sekolah mencari tanda-tanda ini.'),
    pilih('Cari Tandanya', [
      { prompt: 'Kamu lapar dan ingin membeli makanan. Cari tandanya!', options: [tanda(TANDA.kantin), tanda(TANDA.perpus)] },
      { prompt: 'Kamu sakit kepala di sekolah. Ke mana kamu pergi?', options: [tanda(TANDA.uks), tanda(TANDA.kantin)] },
      { prompt: 'Kamu ingin meminjam buku cerita. Cari tandanya!', options: [tanda(TANDA.perpus), tanda(TANDA.toilet)] },
      { prompt: 'Kamu ingin buang air kecil. Cari tandanya!', options: [tanda(TANDA.toilet), tanda(TANDA.kantor)] },
    ], 'Tulisan pada pilihan sengaja tidak dibacakan: ini latihan membaca.'),
  ]),
  mod('smp-lit-2', 'SMP', 'literasi', 2, '🚪', 'Tanda di Tempat Umum', 'Siswa membaca tanda di tempat umum dan bertindak sesuai tanda.', [
    kenal('Kenali Tandanya', [TANDA.keluar, TANDA.licin, TANDA.dilarang, TANDA.rokok, TANDA.sampah, TANDA.dorong, TANDA.tarik].map((t) => ({ ...t, label: t.say.split('. ')[1] || '' })),
      'Foto tanda-tanda serupa di mal, pasar, atau stasiun dekat rumah siswa.'),
    pilih('Apa yang Kamu Lakukan?', [
      { prompt: 'Ada tanda ini. Apa yang kamu lakukan?', visual: tanda(TANDA.licin), options: [opsi('🚶', 'Jalan pelan-pelan'), opsi('🏃', 'Berlari')] },
      { prompt: 'Ada tanda ini di pintu. Bolehkah kamu masuk?', visual: tanda(TANDA.dilarang), options: [opsi('🙅', 'Tidak boleh masuk'), opsi('🙆', 'Boleh masuk')] },
      { prompt: 'Di pintu ada tulisan ini. Apa yang kamu lakukan?', say: 'Baca tulisan di pintu. Apa yang kamu lakukan?', visual: tanda(TANDA.tarik), options: [opsi('⬅️', 'Tarik pintunya'), opsi('➡️', 'Dorong pintunya')] },
      { prompt: 'Ada bahaya. Kamu harus keluar gedung. Cari tandanya!', options: [tanda(TANDA.keluar), tanda(TANDA.dilarang)] },
    ], 'Tanyakan alasan pilihan siswa agar pemahaman tanda lebih kuat.'),
  ]),
  mod('smp-lit-3', 'SMP', 'literasi', 3, '🛋️', 'Benda di Rumah', 'Siswa membaca nama benda di rumah dan mencocokkannya dengan gambar.', [
    fc('Kartu Benda', [
      ['KASUR', '🛏️'], ['KURSI', '🪑'], ['PINTU', '🚪'], ['JENDELA', '🪟'], ['LAMPU', '💡'], ['TELEVISI', '📺'], ['PIRING', '🍽️'], ['GELAS', '🥛'],
    ].map(([w, e]) => ({ emoji: e, word: w, say: `${w.toLowerCase()}!` })).concat([{ svg: 'lemari', word: 'LEMARI', say: 'lemari!' }, { svg: 'meja', word: 'MEJA', say: 'meja!' }]),
    'Tempel kartu nama pada benda asli di kelas.'),
    cocok('Cocokkan Kata dan Gambar', [
      { pairs: [{ emoji: '🛏️', word: 'KASUR' }, { emoji: '🚪', word: 'PINTU' }, { emoji: '💡', word: 'LAMPU' }] },
      { pairs: [{ emoji: '🪑', word: 'KURSI' }, { emoji: '📺', word: 'TELEVISI' }, { svg: 'lemari', word: 'LEMARI' }] },
      { pairs: [{ emoji: '🪟', word: 'JENDELA' }, { emoji: '🍽️', word: 'PIRING' }, { emoji: '🥛', word: 'GELAS' }] },
    ], 'Biarkan siswa membaca sendiri, bantu mengeja bila perlu.'),
  ]),
  mod('smp-lit-4', 'SMP', 'literasi', 4, '🏃', 'Kata Kerja Sehari-hari', 'Siswa membaca kata kerja sehari-hari dan memahami artinya.', [
    fc('Kartu Kata Kerja', [
      ['MAKAN', '🍛'], ['MINUM', '🥤'], ['TIDUR', '😴'], ['MANDI', '🚿'], ['MENULIS', '✍️'], ['MEMBACA', '📖'], ['BERLARI', '🏃'], ['MENYAPU', '🧹'],
    ].map(([w, e]) => ({ emoji: e, word: w, say: `${w.toLowerCase()}!` })), 'Peragakan setiap kata kerja dan minta siswa menirukan.'),
    cocok('Cocokkan Kata dan Gambar', [
      { pairs: [{ emoji: '🍛', word: 'MAKAN' }, { emoji: '😴', word: 'TIDUR' }, { emoji: '✍️', word: 'MENULIS' }] },
      { pairs: [{ emoji: '🥤', word: 'MINUM' }, { emoji: '🏃', word: 'BERLARI' }, { emoji: '🧹', word: 'MENYAPU' }] },
    ], 'Setelah mencocokkan, minta siswa memperagakan katanya.'),
  ]),
  mod('smp-lit-5', 'SMP', 'literasi', 5, '📝', 'Membaca Kalimat', 'Siswa membaca kalimat sederhana dan memahami maknanya.', [
    pilih('Baca, Lalu Pilih Gambarnya', [
      ['Adik minum susu.', '🥛', '🍞', '⚽'],
      ['Ibu memasak nasi.', '🍚', '🧹', '📺'],
      ['Ayah membaca koran.', '📰', '🚲', '🍌'],
      ['Kakak bermain bola.', '⚽', '📖', '🛏️'],
      ['Saya naik sepeda.', '🚲', '🚌', '🛶'],
    ].map(([k, ...e]) => ({ prompt: 'Baca kalimatnya. Mana gambar yang cocok?', visual: { kertas: k }, options: e.map((x) => ({ emoji: x })) })),
    'Minta siswa membaca keras-keras sebelum memilih. Kalimat sengaja tidak dibacakan.'),
  ]),
  mod('smp-lit-6', 'SMP', 'literasi', 6, '🧩', 'Puzzle Kalimat', 'Siswa menyusun kata menjadi kalimat sederhana (S-P-O).', [
    urutRonde('Susun Kalimatnya', [
      ['Saya makan nasi', '🍚'], ['Ibu memasak sayur', '🥬'], ['Ayah membaca koran', '📰'], ['Adik bermain bola', '⚽'], ['Kakak menyapu lantai', '🧹'],
    ].map(([k, e]) => ({ prompt: 'Geser kata menjadi kalimat yang benar!', say: `Ayo susun kalimat: ${k.toLowerCase()}.`, visual: { emoji: e }, steps: keping(k, ' '), doneSay: `${k}. Hebat!` })),
    'Ingatkan: kalimat dimulai dari siapa, lalu melakukan apa, lalu apa.'),
  ]),
  mod('smp-lit-7', 'SMP', 'literasi', 7, '📅', 'Nama Hari', 'Siswa membaca dan mengurutkan nama hari dalam seminggu.', [
    kenal('Nama Hari', HARI.map((d, i) => ({ big: d, emoji: i < 5 ? '🎒' : i === 5 ? '🧺' : '🏖️', label: i < 5 ? 'Hari sekolah' : 'Hari libur', say: `${kapital(d.toLowerCase())}. ${i < 5 ? 'Hari sekolah.' : 'Hari libur.'}` })),
      'Nyanyikan lagu nama-nama hari bersama.'),
    urutRonde('Puzzle Urutan Hari', [
      { prompt: 'Urutkan nama hari!', steps: HARI.slice(0, 4).map(word) },
      { prompt: 'Urutkan nama hari!', steps: HARI.slice(3).map(word) },
    ], 'Bila ragu, nyanyikan lagu nama hari.'),
    pilih('Hari Apa?', [
      { prompt: 'Sesudah hari Senin adalah hari…', options: ['SELASA', 'MINGGU', 'KAMIS'].map(word) },
      { prompt: 'Sesudah hari Kamis adalah hari…', options: ['JUMAT', 'RABU', 'SENIN'].map(word) },
      { prompt: 'Sebelum hari Senin adalah hari…', options: ['MINGGU', 'SELASA', 'SABTU'].map(word) },
    ], 'Gunakan kalender kelas.'),
  ]),
  mod('smp-lit-8', 'SMP', 'literasi', 8, '🛒', 'Membaca Daftar Belanja', 'Siswa membaca daftar belanja dan memilih barang yang sesuai.', [
    kelompokRonde('Belanja Sesuai Daftar', [
      { prompt: 'Baca daftar belanja. Geser barang yang ada di daftar ke keranjang!', groups: [
        { id: 'ya', emoji: '🧺', label: 'Keranjang', kertas: 'Daftar belanja:\n• telur\n• roti\n• susu' }, { id: 'tidak', emoji: '🚫', label: 'Tidak dibeli' }],
        items: [
          { emoji: '🥚', label: 'TELUR', group: 'ya' }, { emoji: '🍞', label: 'ROTI', group: 'ya' }, { emoji: '🥛', label: 'SUSU', group: 'ya' },
          { emoji: '🍭', label: 'PERMEN', group: 'tidak' }, { emoji: '🧸', label: 'BONEKA', group: 'tidak' },
        ] },
    ], 'Bawa daftar belanja nyata dan praktikkan di koperasi sekolah.'),
    pilih('Baca Daftarnya', [
      { prompt: 'Apa yang dibeli di toko buah?', visual: { kertas: 'Toko buah:\n• pisang\n• jeruk' }, options: [opsi('🍌', 'Pisang'), opsi('🍗', 'Ayam goreng')] },
      { prompt: 'Berapa telur yang dibeli?', visual: { kertas: 'Daftar belanja:\n• telur 5 butir\n• gula 1 kg' }, options: [teks('5 butir', 'lima butir'), teks('1 butir', 'satu butir')] },
    ], 'Minta siswa menunjuk tulisan di daftar saat menjawab.'),
  ]),
  mod('smp-lit-9', 'SMP', 'literasi', 9, '💬', 'Membaca Pesan Singkat', 'Siswa membaca pesan singkat (SMS/WhatsApp) dan memahami isinya.', [
    pilih('Baca Pesannya', [
      { prompt: 'Jam berapa ibu menjemput?', visual: { chat: [{ dari: 'Ibu', isi: 'Nak, ibu jemput jam 2 siang ya.' }] }, options: [teks('Jam 2 siang', 'jam dua siang'), teks('Jam 7 pagi', 'jam tujuh pagi')] },
      { prompt: 'Apa yang harus dibawa besok?', visual: { chat: [{ dari: 'Bu Guru', isi: 'Besok bawa baju olahraga.' }] }, options: [opsi('👕', 'Baju olahraga'), opsi('🧸', 'Boneka')] },
      { prompt: 'Di mana kakak menunggu?', visual: { chat: [{ dari: 'Kakak', isi: 'Kakak tunggu di depan gerbang sekolah.' }] }, options: [opsi('🏫', 'Depan gerbang sekolah'), opsi('🏠', 'Di rumah')] },
      { prompt: 'Apa yang harus kamu balas?', visual: { chat: [{ dari: 'Ayah', isi: 'Sudah sampai rumah?' }] }, options: [teks('Sudah, Yah.'), teks('Saya suka bola.')] },
    ], 'Latih membalas pesan dengan kalimat pendek dan sopan.'),
  ]),
  mod('smp-lit-10', 'SMP', 'literasi', 10, '🗓️', 'Membaca Jadwal Pelajaran', 'Siswa membaca jadwal pelajaran sederhana.', [
    pilih('Baca Jadwalnya', [
      { prompt: 'Hari apa ada pelajaran olahraga?', visual: { kertas: 'JADWAL\nSenin: Matematika\nSelasa: Olahraga\nRabu: Menggambar' }, options: ['SELASA', 'SENIN', 'RABU'].map(word) },
      { prompt: 'Pelajaran apa pada hari Rabu?', visual: { kertas: 'JADWAL\nSenin: Matematika\nSelasa: Olahraga\nRabu: Menggambar' }, options: [opsi('🎨', 'Menggambar'), opsi('⚽', 'Olahraga')] },
      { prompt: 'Jam berapa istirahat?', visual: { kertas: 'Masuk: 07.00\nIstirahat: 09.30\nPulang: 12.00' }, options: [teks('09.30', 'jam sembilan lewat tiga puluh'), teks('12.00', 'jam dua belas')] },
    ], 'Gunakan jadwal pelajaran kelas yang sebenarnya.'),
  ]),

  // ======================= NUMERASI =======================
  mod('smp-num-1', 'SMP', 'numerasi', 1, '🪙', 'Mengenal Uang Koin', 'Siswa mengenal uang koin Rp100, Rp200, Rp500, dan Rp1.000.', [
    kenal('Kenali Koin', UANG.koin.map(kartuUang), 'Gunakan koin asli. Minta siswa meraba dan melihat angka pada koin.'),
    pilih('Mana Koinnya?', [
      { prompt: 'Mana koin lima ratus?', options: ['c500', 'c100', 'c1000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana koin seribu?', options: ['c1000', 'c200', 'c500'].map((u) => ({ uang: u })) },
      { prompt: 'Mana koin seratus?', options: ['c100', 'c500', 'c200'].map((u) => ({ uang: u })) },
      { prompt: 'Mana koin dua ratus?', options: ['c200', 'c1000', 'c100'].map((u) => ({ uang: u })) },
    ], 'Arahkan siswa membaca angka pada koin.', { acak: true }),
  ]),
  mod('smp-num-2', 'SMP', 'numerasi', 2, '💵', 'Uang Kertas Kecil', 'Siswa mengenal uang kertas Rp1.000, Rp2.000, Rp5.000, dan Rp10.000.', [
    kenal('Kenali Uang Kertas', ['k1000', 'k2000', 'k5000', 'k10000'].map(kartuUang), 'Gunakan uang asli di samping layar. Tunjukkan angka dan warnanya.'),
    pilih('Mana Uangnya?', [
      { prompt: 'Mana uang lima ribu?', options: ['k5000', 'k2000', 'k10000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana uang dua ribu?', options: ['k2000', 'k1000', 'k5000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana uang sepuluh ribu?', options: ['k10000', 'k1000', 'k5000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana uang seribu?', options: ['k1000', 'k10000', 'k2000'].map((u) => ({ uang: u })) },
    ], 'Arahkan siswa melihat angka, bukan hanya warnanya.', { acak: true }),
  ]),
  mod('smp-num-3', 'SMP', 'numerasi', 3, '💴', 'Uang Kertas Besar', 'Siswa mengenal uang kertas Rp20.000, Rp50.000, dan Rp100.000.', [
    kenal('Kenali Uang Kertas', ['k20000', 'k50000', 'k100000'].map(kartuUang), 'Jelaskan bahwa uang besar harus disimpan dengan hati-hati.'),
    pilih('Mana Uangnya?', [
      { prompt: 'Mana uang seratus ribu?', options: ['k100000', 'k10000', 'k50000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana uang dua puluh ribu?', options: ['k20000', 'k2000', 'k50000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana uang lima puluh ribu?', options: ['k50000', 'k5000', 'k100000'].map((u) => ({ uang: u })) },
    ], 'Bedakan 20.000 dengan 2.000 dan 50.000 dengan 5.000: hitung angka nolnya.', { acak: true }),
  ]),
  mod('smp-num-4', 'SMP', 'numerasi', 4, '⚖️', 'Membandingkan Nilai Uang', 'Siswa membandingkan dan mengurutkan nilai uang.', [
    pilih('Mana Lebih Besar?', [
      ['k10000', 'k2000'], ['k50000', 'k20000'], ['c1000', 'c500'], ['k100000', 'k10000'],
    ].map(([a, b]) => ({ prompt: 'Mana yang nilainya lebih besar?', options: [{ uang: a }, { uang: b }] })), 'Bandingkan angka pada uang.'),
    urutRonde('Urutkan Uangnya', [
      { prompt: 'Urutkan dari yang paling kecil!', steps: ['c500', 'k1000', 'k2000', 'k5000'].map((u) => ({ uang: u, say: sebutRupiah(Number(u.slice(1))) })) },
      { prompt: 'Urutkan dari yang paling kecil!', steps: ['k10000', 'k20000', 'k50000', 'k100000'].map((u) => ({ uang: u, say: sebutRupiah(Number(u.slice(1))) })) },
    ], 'Sebutkan nilai setiap uang sebelum digeser.'),
  ]),
  mod('smp-num-5', 'SMP', 'numerasi', 5, '🧮', 'Menghitung Jumlah Uang', 'Siswa menghitung jumlah beberapa lembar/keping uang.', [
    pilih('Berapa Jumlahnya?', [
      [['k1000', 'k1000'], 2000], [['k2000', 'k1000'], 3000], [['k5000', 'k1000'], 6000], [['k5000', 'k2000', 'k1000'], 8000], [['k10000', 'k5000'], 15000],
    ].map(([list, total]) => ({
      prompt: 'Berapa jumlah uang ini?', visual: { uangList: list },
      options: [total, total + 1000, total - 1000 > 0 ? total - 1000 : total + 2000].map((v) => teks(rupiah(v), sebutRupiah(v))),
      explain: `${list.map((t) => terbilang(Number(t.slice(1)))).join(' tambah ')}, sama dengan ${sebutRupiah(total)}.`,
    })), 'Hitung mulai dari uang yang paling besar.'),
  ]),
  mod('smp-num-6', 'SMP', 'numerasi', 6, '🛒', 'Bayar Uang Pas (Kecil)', 'Siswa menggabungkan uang untuk membayar dengan uang pas sampai Rp10.000.', [
    bayar('Belanja di Kantin', ['c500', 'k1000', 'k2000', 'k5000'], [
      { item: { emoji: '🍬', label: 'Permen' }, price: 500 },
      { item: { emoji: '✏️', label: 'Pensil' }, price: 2000 },
      { item: { emoji: '🍞', label: 'Roti' }, price: 3500 },
      { item: { emoji: '🧃', label: 'Jus kotak' }, price: 6000 },
      { item: { emoji: '📒', label: 'Buku tulis' }, price: 7000 },
    ], 'Ajak siswa menyebut jumlah uang setiap kali menambah uang.'),
  ]),
  mod('smp-num-7', 'SMP', 'numerasi', 7, '🏪', 'Bayar Uang Pas (Besar)', 'Siswa membayar barang dengan uang pas sampai Rp50.000.', [
    bayar('Belanja di Toko', ['k1000', 'k2000', 'k5000', 'k10000', 'k20000'], [
      { item: { emoji: '🍱', label: 'Nasi kotak' }, price: 12000 },
      { item: { emoji: '🧦', label: 'Kaus kaki' }, price: 15000 },
      { item: { emoji: '🧢', label: 'Topi' }, price: 25000 },
      { item: { emoji: '👟', label: 'Sandal' }, price: 37000 },
    ], 'Dorong siswa memakai uang yang lebih besar dulu, lalu menambah uang kecil.'),
  ]),
  mod('smp-num-8', 'SMP', 'numerasi', 8, '🕗', 'Mengenal Jam (Tepat)', 'Siswa membaca jam tepat pada jam dinding dan menghubungkannya dengan kegiatan.', [
    kenal('Jam dan Kegiatan', [[6, '⏰', 'Bangun tidur'], [7, '🏫', 'Masuk sekolah'], [12, '🍛', 'Makan siang'], [15, '⚽', 'Bermain'], [21, '😴', 'Tidur malam']].map(([h, e, k]) => ({
      jam: jamStr(h), emoji: e, label: `${labelJam(h)} — ${k}`, say: `${kapital(jamKata(h))}. ${k}.`,
    })), 'Jarum pendek menunjukkan jam. Jarum panjang di angka 12 artinya jam tepat.'),
    pilih('Jam Berapa?', [3, 7, 9, 12, 5].map((h) => ({
      prompt: 'Jam berapa sekarang?', visual: { jam: jamStr(h) },
      options: [h, h === 12 ? 6 : h + 1, h === 3 ? 9 : h - 2].map((x) => teks(labelJam(x), jamKata(x))),
    })), 'Lihat jarum pendek dulu (merah), jarum panjang (biru) harus di angka 12.'),
  ]),
  mod('smp-num-9', 'SMP', 'numerasi', 9, '🕢', 'Jam Setengah', 'Siswa membaca jam lewat tiga puluh menit (setengah).', [
    kenal('Jam Lewat 30 Menit', [[7, 30], [9, 30], [12, 30], [4, 30]].map(([h, m]) => ({
      jam: jamStr(h, m), digital: `${String(h).padStart(2, '0')}.30`,
      say: `${kapital(jamKata(h, m))}. Sama dengan setengah ${terbilang(h + 1 > 12 ? 1 : h + 1)}.`,
    })), 'Jarum panjang di angka 6 artinya lewat tiga puluh menit.'),
    pilih('Jam Berapa?', [[8, 30], [10, 0], [2, 30], [6, 30]].map(([h, m]) => ({
      prompt: 'Jam berapa ini?', visual: { jam: jamStr(h, m) },
      options: [[h, m], [h, m ? 0 : 30], [h + 1, m]].map(([a, b]) => teks(`${String(a).padStart(2, '0')}.${String(b).padStart(2, '0')}`, jamKata(a, b))),
    })), 'Perhatikan jarum panjang: di angka 12 atau di angka 6?'),
  ]),
  mod('smp-num-10', 'SMP', 'numerasi', 10, '🧮', 'Tambah dan Kurang sampai 20', 'Siswa menjumlahkan dan mengurangkan bilangan sampai 20.', [
    pilih('Ayo Berhitung', [[8, 5, '+'], [9, 6, '+'], [12, 4, '-'], [15, 7, '-'], [11, 9, '+'], [20, 5, '-']].map(([a, b, op]) => {
      const r = op === '+' ? a + b : a - b;
      return {
        prompt: `${a} ${op === '+' ? '+' : '−'} ${b} = ?`,
        say: `${kapital(terbilang(a))} ${op === '+' ? 'ditambah' : 'dikurangi'} ${terbilang(b)}, sama dengan berapa?`,
        visual: { blok: a },
        options: [r, ...pengecoh(r, 0, 25)].map(angka),
        explain: `${kapital(terbilang(a))} ${op === '+' ? 'tambah' : 'kurang'} ${terbilang(b)} sama dengan ${terbilang(r)}.`,
      };
    }), 'Boleh memakai jari, lidi, atau garis bilangan.'),
  ]),

  // ======================= KEMANDIRIAN =======================
  mod('smp-man-1', 'SMP', 'kemandirian', 1, '🌅', 'Kegiatan Pagi Hari', 'Siswa mengurutkan kegiatan rutin pagi hari.', [
    kenal('Kegiatan Pagi', langkah(PAGI), 'Tanyakan kegiatan pagi siswa hari ini.'),
    urut('Puzzle Kegiatan Pagi', 'Geser kegiatan pagi ke urutan yang benar!', PAGI, 'Bila keliru, tanyakan: "Sebelum sarapan, kamu sudah mandi belum?"'),
    pilih('Pagi, Siang, atau Malam?', [
      { prompt: 'Kapan kita sarapan?', options: [opsi('🌅', 'Pagi'), opsi('🌙', 'Malam')] },
      { prompt: 'Matahari terbit. Ini waktu…', visual: { emoji: '🌅' }, options: [opsi('🌅', 'Pagi'), opsi('🌙', 'Malam')] },
    ], 'Hubungkan dengan tanda alam: matahari terbit, terik, langit gelap.'),
  ]),
  mod('smp-man-2', 'SMP', 'kemandirian', 2, '🌙', 'Kegiatan Malam Hari', 'Siswa mengurutkan kegiatan rutin malam hari sebelum tidur.', [
    kenal('Kegiatan Malam', langkah(MALAM), 'Buat jadwal malam bergambar untuk di rumah.'),
    urut('Puzzle Kegiatan Malam', 'Geser kegiatan malam ke urutan yang benar!', MALAM, 'Ingatkan untuk menyiapkan tas sebelum tidur.'),
    pilih('Ayo Jawab', [
      { prompt: 'Sebelum tidur, kita…', options: [opsi('🪥', 'Gosok gigi'), opsi('🍬', 'Makan permen')] },
      { prompt: 'Sudah malam dan mengantuk. Kamu…', options: [opsi('😴', 'Tidur'), opsi('📱', 'Main HP sampai larut')] },
    ], 'Diskusikan pentingnya tidur cukup.'),
  ]),
  mod('smp-man-3', 'SMP', 'kemandirian', 3, '🛏️', 'Merapikan Tempat Tidur', 'Siswa merapikan tempat tidur sendiri setelah bangun.', [
    kenal('Langkah Merapikan', langkah(KASUR), 'Praktikkan di kasur UKS atau di rumah bersama orang tua.'),
    urut('Puzzle Langkah', 'Geser langkah merapikan tempat tidur ke urutan yang benar!', KASUR, 'Kurangi bantuan sedikit demi sedikit.'),
  ]),
  mod('smp-man-4', 'SMP', 'kemandirian', 4, '🧹', 'Menyapu Lantai', 'Siswa menyapu lantai dengan langkah yang benar.', [
    kenal('Langkah Menyapu', langkah(SAPU), 'Peragakan arah menyapu dari sudut ke tengah.'),
    urut('Puzzle Langkah', 'Geser langkah menyapu ke urutan yang benar!', SAPU, 'Buat jadwal piket kelas.'),
    pilih('Alat yang Tepat', [
      { prompt: 'Untuk menyapu lantai, kita memakai…', options: [opsi('🧹', 'Sapu'), opsi('🍳', 'Wajan')] },
      { prompt: 'Sampah yang sudah disapu dibuang ke…', options: [opsi('🗑️', 'Tempat sampah'), opsi('🛏️', 'Kolong kasur')] },
    ], 'Siapkan sapu dan pengki yang ukurannya sesuai siswa.'),
  ]),
  mod('smp-man-5', 'SMP', 'kemandirian', 5, '🎒', 'Menyiapkan Tas Sekolah', 'Siswa memilih barang yang perlu dibawa ke sekolah.', [
    kelompok('Masukkan ke Tas', 'Geser barang yang dibawa ke sekolah ke dalam tas!', [
      { id: 'tas', emoji: '🎒', label: 'Masuk Tas' }, { id: 'rumah', emoji: '🏠', label: 'Tinggal di Rumah' },
    ], [
      { emoji: '📒', label: 'Buku tulis', group: 'tas' }, { emoji: '✏️', label: 'Pensil', group: 'tas' }, { emoji: '🥤', label: 'Botol minum', group: 'tas' },
      { emoji: '🍱', label: 'Bekal', group: 'tas' }, { emoji: '🧸', label: 'Boneka besar', group: 'rumah' }, { emoji: '🛏️', label: 'Bantal', group: 'rumah' },
    ], 'Siapkan daftar barang bergambar yang ditempel di pintu kamar.'),
  ]),
  mod('smp-man-6', 'SMP', 'kemandirian', 6, '✂️', 'Memotong Kuku Sendiri', 'Siswa memotong kuku sendiri dengan aman.', [
    kenal('Langkah Memotong Kuku', langkah(KUKU), 'Awasi saat siswa pertama kali memotong kuku sendiri.'),
    urut('Puzzle Langkah', 'Geser langkah memotong kuku ke urutan yang benar!', KUKU, 'Tekankan memotong pelan-pelan.'),
    pilih('Ayo Jawab', [
      { prompt: 'Mengapa kuku harus dipotong?', options: [teks('Supaya bersih dan tidak ada kuman'), teks('Supaya bisa mencakar')] },
      { prompt: 'Kuku dipotong…', options: [teks('Pelan-pelan dan hati-hati'), teks('Cepat-cepat sampai berdarah')] },
    ], 'Cek kebersihan kuku setiap Senin.'),
  ]),
  mod('smp-man-7', 'SMP', 'kemandirian', 7, '😷', 'Batuk, Bersin & Masker', 'Siswa menerapkan etika batuk/bersin dan memakai masker saat sakit.', [
    kenal('Etika Batuk & Bersin', [
      { emoji: '🧻', label: 'Tutup dengan tisu', say: 'Saat batuk atau bersin, tutup mulut dan hidung dengan tisu.' },
      { emoji: '💪', label: 'Atau dengan lengan atas', say: 'Kalau tidak ada tisu, tutup dengan lengan atas.' },
      { emoji: '🗑️', label: 'Buang tisu ke tempat sampah', say: 'Buang tisu ke tempat sampah.' },
      { emoji: '🧼', label: 'Cuci tangan', say: 'Lalu cuci tangan dengan sabun.' },
      { svg: 'masker', label: 'Pakai masker saat sakit', say: 'Kalau sedang batuk pilek, pakai masker supaya teman tidak tertular.' },
    ], 'Peragakan cara memakai masker yang benar: menutup hidung dan mulut.'),
    kelompok('Baik atau Tidak Baik?', 'Geser gambar ke tempat yang benar!', [
      { id: 'baik', emoji: '👍', label: 'Baik' }, { id: 'tidak', emoji: '🙅', label: 'Tidak baik' },
    ], [
      { svg: 'masker', label: 'Pakai masker saat pilek', group: 'baik' }, { emoji: '💪', label: 'Bersin ke lengan', group: 'baik' },
      { emoji: '🧼', label: 'Cuci tangan sesudah bersin', group: 'baik' }, { emoji: '😮‍💨', label: 'Batuk ke wajah teman', group: 'tidak' },
      { emoji: '🚮', label: 'Buang tisu di lantai', group: 'tidak' },
    ], 'Tanyakan alasan setiap pilihan.'),
  ]),
  mod('smp-man-8', 'SMP', 'kemandirian', 8, '♻️', 'Memilah Sampah', 'Siswa membedakan sampah organik dan anorganik.', [
    kenal('Jenis Sampah', [
      { emoji: '🍂', label: 'Organik: daun, sisa makanan', say: 'Sampah organik mudah busuk. Contohnya daun dan sisa makanan.' },
      { emoji: '🥤', label: 'Anorganik: plastik, kaleng, botol', say: 'Sampah anorganik sulit busuk. Contohnya plastik, kaleng, dan botol.' },
    ], 'Siapkan dua tempat sampah berbeda warna di kelas.'),
    kelompok('Pilah Sampahnya', 'Geser sampah ke tempat yang benar!', [organik, anorganik], [
      { emoji: '🍌', label: 'Kulit pisang', group: 'organik' }, { emoji: '🍂', label: 'Daun kering', group: 'organik' }, { emoji: '🍚', label: 'Sisa nasi', group: 'organik' },
      { emoji: '🥤', label: 'Gelas plastik', group: 'anorganik' }, { emoji: '🥫', label: 'Kaleng', group: 'anorganik' }, { emoji: '🛍️', label: 'Kantong plastik', group: 'anorganik' },
    ], 'Ajak siswa memilah sampah kelas setiap hari.'),
  ]),
  mod('smp-man-9', 'SMP', 'kemandirian', 9, '👕', 'Melipat Baju', 'Siswa melipat baju dan menyimpannya di lemari.', [
    kenal('Langkah Melipat Baju', langkah(LIPAT), 'Gunakan kaos asli untuk berlatih.'),
    urut('Puzzle Langkah', 'Geser langkah melipat baju ke urutan yang benar!', LIPAT, 'Praktikkan langsung sesudahnya.'),
    kelompok('Simpan di Tempatnya', 'Geser barang ke tempat yang benar!', [
      { id: 'lemari', svg: 'lemari', label: 'Lemari' }, { id: 'cuci', emoji: '🧺', label: 'Keranjang Cucian' },
    ], [
      { emoji: '👕', label: 'Baju bersih terlipat', group: 'lemari' }, { emoji: '👖', label: 'Celana bersih', group: 'lemari' },
      { emoji: '🧦', label: 'Kaus kaki kotor', group: 'cuci' }, { emoji: '🎽', label: 'Baju bekas olahraga', group: 'cuci' },
    ], 'Tanyakan: "Bajunya bersih atau kotor?"'),
  ]),
  mod('smp-man-10', 'SMP', 'kemandirian', 10, '🔒', 'Aman di Rumah', 'Siswa menjaga keamanan diri di rumah.', [
    pilih('Apa yang Kamu Lakukan?', [
      { prompt: 'Ada orang tidak dikenal mengetuk pintu. Kamu sendirian di rumah. Kamu…', options: [opsi('🚪', 'Tidak membuka pintu, telepon orang tua'), opsi('🙆', 'Langsung membuka pintu')] },
      { prompt: 'Ada kabel listrik yang terkelupas. Kamu…', options: [opsi('📢', 'Tidak menyentuh, beri tahu orang dewasa'), opsi('✋', 'Memegangnya')] },
      { prompt: 'Kompor masih menyala dan tidak ada yang memasak. Kamu…', options: [opsi('📢', 'Panggil orang dewasa'), opsi('🙈', 'Membiarkannya')] },
      { prompt: 'Ada obat di meja. Bolehkah kamu meminumnya sendiri?', options: [opsi('🙅', 'Tidak, tanya orang tua dulu'), opsi('💊', 'Boleh, langsung minum')] },
    ], 'Hafalkan nomor telepon orang tua bersama siswa.', { acak: true }),
  ]),
];

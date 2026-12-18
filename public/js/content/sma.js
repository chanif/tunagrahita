// ===================== MATERI SMA (30 level) =====================
import {
  mod, kenal, pilih, urut, kelompok, cocok, bayar,
  langkah, opsi, teks, kartuUang, UANG, rupiah, sebutRupiah, terbilang, kapital,
} from './lib.js';

const rp = (v) => teks(rupiah(v), sebutRupiah(v));
const jam = (s) => s.replace(':', '.');
const sebutJam = (h, m) => `jam ${terbilang(h)}${m ? ` lewat ${terbilang(m)} menit` : ''}`;
const opsiJam = (h, m) => teks(`${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`, sebutJam(h, m));

const MI = [
  { emoji: '🥘', label: 'Isi panci dengan air' },
  { emoji: '🔥', label: 'Nyalakan kompor hati-hati' },
  { emoji: '♨️', label: 'Tunggu air mendidih' },
  { emoji: '🍜', label: 'Masukkan mi' },
  { emoji: '⏲️', label: 'Masak 3 menit sambil diaduk' },
  { emoji: '🛑', label: 'Matikan kompor' },
  { emoji: '🥣', label: 'Tuang ke mangkuk dan beri bumbu' },
];
const NASI = [
  { emoji: '🍚', label: 'Takar beras dengan gelas takar' },
  { emoji: '💧', label: 'Cuci beras 2–3 kali' },
  { emoji: '🫗', label: 'Tambahkan air secukupnya' },
  { emoji: '🍲', label: 'Masukkan panci ke rice cooker' },
  { emoji: '🔌', label: 'Colokkan dan tekan tombol MASAK' },
  { emoji: '⏳', label: 'Tunggu sampai lampu HANGAT menyala' },
];
const CUCI_BAJU = [
  { emoji: '🧺', label: 'Pisahkan baju putih dan berwarna' },
  { emoji: '🪣', label: 'Rendam dengan air dan sabun' },
  { emoji: '👐', label: 'Kucek bagian yang kotor' },
  { emoji: '💦', label: 'Bilas sampai bersih' },
  { emoji: '🫳', label: 'Peras baju' },
  { emoji: '☀️', label: 'Jemur di bawah matahari' },
];
const CUCI_PIRING = [
  { emoji: '🍽️', label: 'Buang sisa makanan' },
  { emoji: '🧽', label: 'Gosok dengan spons dan sabun' },
  { emoji: '🚰', label: 'Bilas dengan air bersih' },
  { emoji: '🧺', label: 'Tiriskan di rak piring' },
  { emoji: '✅', label: 'Simpan di lemari piring' },
];
const BERSIH = [
  { emoji: '🪟', label: 'Buka jendela' },
  { emoji: '🧽', label: 'Lap meja dan perabot' },
  { emoji: '🧹', label: 'Sapu lantai' },
  { emoji: '🪣', label: 'Pel lantai' },
  { emoji: '🗑️', label: 'Buang sampah' },
];
const ANGKOT = [
  { emoji: '🚏', label: 'Tunggu di halte' },
  { emoji: '🔎', label: 'Baca tujuan di kaca bus' },
  { emoji: '🚌', label: 'Naik dan cari tempat duduk' },
  { emoji: '💳', label: 'Bayar ongkos' },
  { emoji: '🛎️', label: 'Beri tahu sopir tempat turun' },
  { emoji: '🚶', label: 'Turun hati-hati' },
];

export const SMA = [
  // ======================= LITERASI =======================
  mod('sma-lit-1', 'SMA', 'literasi', 1, '🥫', 'Label Kedaluwarsa', 'Siswa membaca tanggal kedaluwarsa dan menentukan apakah makanan masih aman.', [
    kenal('Kenali Label', [
      { emoji: '🥫', text: 'Baik digunakan sebelum:\n10-05-2027', label: 'Tanggal kedaluwarsa', say: 'Tanggal kedaluwarsa. Makanan hanya boleh dimakan sebelum tanggal ini.' },
      { emoji: '🥛', text: 'Simpan di kulkas', label: 'Cara menyimpan', say: 'Simpan di kulkas. Barang ini harus disimpan di tempat dingin.' },
      { emoji: '🍞', text: 'Exp: 01-06-2026', label: 'Exp = kedaluwarsa', say: 'Tulisan E X P juga berarti tanggal kedaluwarsa.' },
    ], 'Bawa kemasan asli dan minta siswa mencari tanggalnya.'),
    pilih('Masih Boleh Dimakan?', [
      { prompt: 'Hari ini 5 Juni 2026. Bolehkah roti ini dimakan?', visual: { emoji: '🍞', text: 'Baik digunakan sebelum:\n01-06-2026' }, options: [opsi('🙅', 'Tidak, sudah kedaluwarsa'), opsi('😋', 'Boleh dimakan')], explain: 'Tanggalnya sudah lewat. Makanan kedaluwarsa bisa membuat sakit perut.' },
      { prompt: 'Hari ini 5 Juni 2026. Bolehkah susu ini diminum?', visual: { emoji: '🥛', text: 'Exp: 20-08-2026' }, options: [opsi('😋', 'Boleh diminum'), opsi('🙅', 'Tidak boleh')], explain: 'Tanggal kedaluwarsanya belum lewat, jadi masih boleh diminum.' },
      { prompt: 'Baca labelnya. Di mana susu ini disimpan?', visual: { emoji: '🥛', text: 'Simpan di kulkas' }, options: [{ svg: 'kulkas', label: 'Di kulkas', say: 'di kulkas' }, opsi('☀️', 'Di bawah matahari')] },
    ], 'Latih membaca tanggal: hari, bulan, tahun.'),
  ]),
  mod('sma-lit-2', 'SMA', 'literasi', 2, '💊', 'Aturan Minum Obat', 'Siswa membaca aturan pakai obat dengan benar.', [
    kenal('Kenali Aturan Obat', [
      { emoji: '💊', text: '3 x 1 sehari', label: 'Tiga kali sehari, satu tablet', say: 'Tiga kali satu sehari. Artinya, diminum tiga kali sehari, setiap kali satu tablet.' },
      { emoji: '🍽️', text: 'Sesudah makan', label: 'Diminum setelah makan', say: 'Sesudah makan. Obat diminum setelah makan.' },
      { emoji: '👶', text: 'Jauhkan dari jangkauan anak', label: 'Simpan di tempat tinggi', say: 'Jauhkan dari jangkauan anak-anak.' },
    ], 'Tekankan: minum obat hanya dengan izin orang tua atau dokter.'),
    pilih('Pahami Aturannya', [
      { prompt: 'Baca label obat ini. Berapa kali obat diminum dalam sehari?', visual: { emoji: '💊', text: '3 x 1 sehari' }, options: [{ big: '3', label: 'Tiga kali', say: 'tiga kali' }, { big: '1', label: 'Satu kali', say: 'satu kali' }], explain: '3 x 1 artinya tiga kali sehari, setiap kali satu tablet.' },
      { prompt: 'Berapa tablet sekali minum?', visual: { emoji: '💊', text: '2 x 1 sehari' }, options: [{ big: '1', label: 'Satu tablet', say: 'satu tablet' }, { big: '2', label: 'Dua tablet', say: 'dua tablet' }], explain: '2 x 1 artinya dua kali sehari, setiap kali satu tablet.' },
      { prompt: 'Kapan obat ini diminum?', visual: { emoji: '💊', text: 'Diminum sesudah makan' }, options: [opsi('🍽️', 'Sesudah makan'), opsi('😴', 'Saat bangun tidur tanpa makan')] },
    ], 'Gunakan kemasan obat kosong sebagai alat peraga.'),
  ]),
  mod('sma-lit-3', 'SMA', 'literasi', 3, '📋', 'Membaca Petunjuk', 'Siswa membaca petunjuk tertulis dan mengikutinya secara berurutan.', [
    urut('Ikuti Petunjuk Membuat Teh', 'Baca petunjuknya, lalu susun urutannya!', [
      { emoji: '🫖', label: 'Panaskan air' }, { emoji: '🍵', label: 'Masukkan teh celup ke gelas' }, { emoji: '💧', label: 'Tuang air panas' },
      { emoji: '🥄', label: 'Tambahkan gula dan aduk' }, { emoji: '😋', label: 'Teh siap diminum' },
    ], 'Praktikkan langsung di dapur sekolah.'),
    pilih('Baca Petunjuknya', [
      { prompt: 'Berapa menit mi direbus?', visual: { emoji: '🍜', text: 'Rebus mi selama 3 menit' }, options: [{ big: '3', label: '3 menit', say: 'tiga menit' }, { big: '10', label: '10 menit', say: 'sepuluh menit' }] },
      { prompt: 'Berapa sendok gula?', visual: { emoji: '🥤', kertas: 'Es teh:\n• 1 teh celup\n• 2 sendok gula\n• es batu' }, options: [{ big: '2', label: '2 sendok', say: 'dua sendok' }, { big: '5', label: '5 sendok', say: 'lima sendok' }] },
    ], 'Minta siswa menunjuk kalimat petunjuk yang dibaca.'),
  ]),
  mod('sma-lit-4', 'SMA', 'literasi', 4, '🚸', 'Rambu Lalu Lintas', 'Siswa membaca rambu lalu lintas dan memahami artinya.', [
    kenal('Kenali Rambu', [
      { sign: 'STOP', emoji: '🛑', tone: 'red', label: 'Berhenti', say: 'Stop. Kendaraan harus berhenti.' },
      { sign: 'DILARANG PARKIR', emoji: '🚫', tone: 'red', label: 'Tidak boleh parkir', say: 'Dilarang parkir.' },
      { sign: 'HALTE', emoji: '🚏', tone: 'blue', label: 'Tempat menunggu bus', say: 'Halte. Tempat menunggu bus.' },
      { sign: 'HATI-HATI ANAK SEKOLAH', emoji: '🚸', tone: 'yellow', label: 'Pelan-pelan, ada anak sekolah', say: 'Hati-hati, ada anak sekolah.' },
      { sign: 'ZEBRA CROSS', emoji: '🦓', tone: 'blue', label: 'Tempat menyeberang', say: 'Zebra cross. Tempat menyeberang jalan.' },
    ], 'Foto rambu di sekitar sekolah, lalu bandingkan.'),
    pilih('Apa Artinya?', [
      { prompt: 'Kamu mau naik bus. Tunggu di mana?', options: [{ sign: 'HALTE', emoji: '🚏', tone: 'blue' }, { sign: 'DILARANG PARKIR', emoji: '🚫', tone: 'red' }] },
      { prompt: 'Kamu mau menyeberang jalan. Cari rambunya!', options: [{ sign: 'ZEBRA CROSS', emoji: '🦓', tone: 'blue' }, { sign: 'STOP', emoji: '🛑', tone: 'red' }] },
    ], 'Tulisan rambu sengaja tidak dibacakan: ini latihan membaca.'),
  ]),
  mod('sma-lit-5', 'SMA', 'literasi', 5, '🪪', 'Mengisi Data Diri', 'Siswa memahami kolom data diri pada formulir.', [
    kenal('Kolom Formulir', [
      { kertas: 'Nama: Budi Santoso', label: 'Nama', say: 'Nama. Tulis nama lengkapmu.' },
      { kertas: 'Alamat: Jl. Melati No. 5', label: 'Alamat', say: 'Alamat. Tempat tinggalmu.' },
      { kertas: 'Tanggal lahir: 12-03-2008', label: 'Tanggal lahir', say: 'Tanggal lahir. Hari kamu dilahirkan.' },
      { kertas: 'Nomor HP: 0812-3456-7890', label: 'Nomor HP', say: 'Nomor H P. Nomor telepon yang bisa dihubungi.' },
    ], 'Latih siswa menulis data dirinya sendiri di kertas.'),
    kelompok('Masukkan ke Kolom yang Benar', 'Geser isian ke kolom formulir yang benar!', [
      { id: 'nama', emoji: '🙂', label: 'Nama' }, { id: 'alamat', emoji: '🏠', label: 'Alamat' }, { id: 'hp', emoji: '📱', label: 'Nomor HP' },
    ], [
      { kertas: 'Siti Aminah', group: 'nama', say: 'Siti Aminah' }, { kertas: 'Jl. Kenanga No. 8', group: 'alamat', say: 'jalan kenanga nomor delapan' },
      { kertas: '0813-2222-1111', group: 'hp', say: 'nomor telepon' }, { kertas: 'Andi Wijaya', group: 'nama', say: 'Andi Wijaya' },
    ], 'Tanyakan: "Ini nama orang, alamat, atau nomor telepon?"'),
  ]),
  mod('sma-lit-6', 'SMA', 'literasi', 6, '📱', 'Pesan dan Telepon', 'Siswa membaca pesan dan memahami informasi penting di dalamnya.', [
    pilih('Baca Pesannya', [
      { prompt: 'Di mana kalian bertemu?', visual: { chat: [{ dari: 'Rina', isi: 'Kita ketemu di depan masjid jam 4 sore ya.' }] }, options: [opsi('🕌', 'Depan masjid'), opsi('🏫', 'Sekolah')] },
      { prompt: 'Jam berapa kalian bertemu?', visual: { chat: [{ dari: 'Rina', isi: 'Kita ketemu di depan masjid jam 4 sore ya.' }] }, options: [teks('Jam 4 sore', 'jam empat sore'), teks('Jam 4 pagi', 'jam empat pagi')] },
      { prompt: 'Pesan ini dari nomor tidak dikenal. Apa yang kamu lakukan?', visual: { chat: [{ dari: '0899-xxx', isi: 'Selamat! Anda menang hadiah. Kirim kode OTP Anda.' }] }, options: [opsi('🙅', 'Abaikan dan tanya orang tua'), opsi('📨', 'Kirim kodenya')], explain: 'Kode OTP itu rahasia. Pesan hadiah dari orang tidak dikenal biasanya penipuan.' },
    ], 'Latih membalas pesan dengan sopan dan singkat.'),
  ]),
  mod('sma-lit-7', 'SMA', 'literasi', 7, '🧾', 'Membaca Struk Belanja', 'Siswa membaca struk belanja: nama barang, harga, dan total.', [
    pilih('Baca Struknya', [
      { prompt: 'Berapa harga roti?', visual: { kertas: 'TOKO MAJU\nRoti      Rp8.000\nSusu      Rp6.000\n----------------\nTOTAL    Rp14.000' }, options: [rp(8000), rp(6000), rp(14000)] },
      { prompt: 'Berapa total belanjanya?', visual: { kertas: 'TOKO MAJU\nRoti      Rp8.000\nSusu      Rp6.000\n----------------\nTOTAL    Rp14.000' }, options: [rp(14000), rp(8000), rp(6000)] },
      { prompt: 'Apa nama tokonya?', visual: { kertas: 'TOKO MAJU\nRoti      Rp8.000\nSusu      Rp6.000\n----------------\nTOTAL    Rp14.000' }, options: [teks('Toko Maju'), teks('Toko Roti')] },
    ], 'Kumpulkan struk asli dan latih membacanya.'),
  ]),
  mod('sma-lit-8', 'SMA', 'literasi', 8, '🚌', 'Membaca Jadwal', 'Siswa membaca jadwal keberangkatan dan jadwal kegiatan.', [
    pilih('Baca Jadwalnya', [
      { prompt: 'Jam berapa bus ke Pasar berangkat?', visual: { kertas: 'JADWAL BUS\nPasar     07.30\nTerminal  08.15\nSekolah   09.00' }, options: [teks('07.30', 'jam tujuh lewat tiga puluh'), teks('09.00', 'jam sembilan')] },
      { prompt: 'Bus mana yang berangkat jam 08.15?', visual: { kertas: 'JADWAL BUS\nPasar     07.30\nTerminal  08.15\nSekolah   09.00' }, options: [teks('Terminal'), teks('Sekolah')] },
      { prompt: 'Hari apa kamu piket?', visual: { kertas: 'JADWAL PIKET\nSenin: Andi\nRabu: Kamu\nJumat: Rina' }, options: [teks('Rabu'), teks('Senin')] },
    ], 'Hubungkan dengan jadwal nyata siswa.'),
  ]),
  mod('sma-lit-9', 'SMA', 'literasi', 9, '📣', 'Pengumuman & Undangan', 'Siswa menemukan informasi penting (apa, kapan, di mana) dalam pengumuman.', [
    pilih('Baca Pengumumannya', [
      { prompt: 'Kapan acaranya?', visual: { kertas: 'UNDANGAN\nUlang tahun Dina\nSabtu, 10 Mei\nJam 16.00\nDi rumah Dina' }, options: [teks('Sabtu, 10 Mei'), teks('Senin, 1 Mei')] },
      { prompt: 'Di mana acaranya?', visual: { kertas: 'UNDANGAN\nUlang tahun Dina\nSabtu, 10 Mei\nJam 16.00\nDi rumah Dina' }, options: [opsi('🏠', 'Di rumah Dina'), opsi('🏫', 'Di sekolah')] },
      { prompt: 'Apa yang harus dibawa?', visual: { kertas: 'PENGUMUMAN\nBesok kerja bakti.\nBawa sapu dan kantong sampah.' }, options: [opsi('🧹', 'Sapu dan kantong sampah'), opsi('⚽', 'Bola')] },
    ], 'Ajarkan tiga pertanyaan kunci: apa, kapan, di mana.'),
  ]),
  mod('sma-lit-10', 'SMA', 'literasi', 10, '💼', 'Lowongan Kerja Sederhana', 'Siswa membaca informasi lowongan kerja sederhana.', [
    pilih('Baca Lowongannya', [
      { prompt: 'Pekerjaan apa yang dicari?', visual: { kertas: 'DICARI\nPencuci piring\nJam kerja 08.00–15.00\nHubungi: Rumah Makan Sari' }, options: [opsi('🍽️', 'Pencuci piring'), opsi('🚗', 'Sopir')] },
      { prompt: 'Jam berapa mulai bekerja?', visual: { kertas: 'DICARI\nPencuci piring\nJam kerja 08.00–15.00\nHubungi: Rumah Makan Sari' }, options: [teks('08.00', 'jam delapan'), teks('15.00', 'jam tiga sore')] },
      { prompt: 'Ke mana harus menghubungi?', visual: { kertas: 'DICARI\nPencuci piring\nJam kerja 08.00–15.00\nHubungi: Rumah Makan Sari' }, options: [teks('Rumah Makan Sari'), teks('Toko Sepatu')] },
    ], 'Diskusikan pekerjaan yang diminati siswa.'),
  ]),

  // ======================= NUMERASI =======================
  mod('sma-num-1', 'SMA', 'numerasi', 1, '💵', 'Uang Rupiah Lengkap', 'Siswa mengenal semua uang koin dan kertas Rupiah yang berlaku.', [
    kenal('Kenali Uang Rupiah', [...UANG.koin, ...UANG.kertas].map(kartuUang), 'Gunakan uang asli. Fokus pada angka, bukan hanya warna.'),
    pilih('Mana Uangnya?', [
      { prompt: 'Mana uang seratus ribu?', options: ['k100000', 'k10000', 'k50000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana uang dua puluh ribu?', options: ['k20000', 'k2000', 'k50000'].map((u) => ({ uang: u })) },
      { prompt: 'Mana koin lima ratus?', options: ['c500', 'c1000', 'c200'].map((u) => ({ uang: u })) },
    ], 'Bedakan 20.000 dan 2.000 dengan menghitung angka nol.', { acak: true }),
  ]),
  mod('sma-num-2', 'SMA', 'numerasi', 2, '🧮', 'Menghitung Uang', 'Siswa menghitung jumlah beberapa lembar uang.', [
    pilih('Berapa Jumlahnya?', [
      [['k20000', 'k10000'], 30000], [['k50000', 'k20000'], 70000], [['k10000', 'k5000', 'k2000'], 17000], [['k50000', 'k50000'], 100000], [['k20000', 'k20000', 'k5000'], 45000],
    ].map(([list, total]) => ({
      prompt: 'Berapa jumlah uang ini?', visual: { uangList: list },
      options: [total, total + 5000, total - 10000].map(rp),
      explain: `${list.map((t) => terbilang(Number(t.slice(1)))).join(' tambah ')}, sama dengan ${sebutRupiah(total)}.`,
    })), 'Hitung dari uang terbesar.'),
  ]),
  mod('sma-num-3', 'SMA', 'numerasi', 3, '🛒', 'Bayar Uang Pas', 'Siswa membayar belanja kebutuhan sehari-hari dengan uang pas sampai Rp100.000.', [
    bayar('Belanja Kebutuhan', ['k1000', 'k2000', 'k5000', 'k10000', 'k20000', 'k50000', 'k100000'], [
      { item: { emoji: '🧼', label: 'Sabun mandi' }, price: 4000 },
      { item: { emoji: '🥚', label: 'Telur' }, price: 28000 },
      { item: { emoji: '🍚', label: 'Beras' }, price: 65000 },
      { item: { emoji: '👕', label: 'Kaos' }, price: 85000 },
    ], 'Ajak siswa memilih uang terbesar yang tidak melebihi harga, lalu melengkapinya.'),
  ]),
  mod('sma-num-4', 'SMA', 'numerasi', 4, '🤔', 'Uangnya Cukup?', 'Siswa menentukan apakah uangnya cukup untuk membeli barang.', [
    pilih('Cukup atau Tidak?', [
      [20000, 15000, '🍚', 'beras', true], [10000, 35000, '👕', 'kaos', false], [50000, 48000, '👟', 'sandal', true], [5000, 7000, '🍞', 'roti', false],
    ].map(([uang, harga, e, nama, cukup]) => ({
      prompt: `Uangmu ${rupiah(uang)}. Cukupkah untuk membeli ${nama} ${rupiah(harga)}?`,
      say: `Uangmu ${sebutRupiah(uang)}. Cukupkah untuk membeli ${nama} seharga ${sebutRupiah(harga)}?`,
      visual: { emoji: e, text: `Harga ${rupiah(harga)}\nUangmu ${rupiah(uang)}` },
      options: cukup ? [opsi('✅', 'Cukup'), opsi('❌', 'Tidak cukup')] : [opsi('❌', 'Tidak cukup'), opsi('✅', 'Cukup')],
      explain: cukup ? `${kapital(terbilang(uang))} lebih besar dari ${terbilang(harga)}. Uangnya cukup.` : `${kapital(terbilang(uang))} lebih kecil dari ${terbilang(harga)}. Uangnya tidak cukup.`,
    })), 'Letakkan uang asli di samping harga lalu bandingkan.'),
  ]),
  mod('sma-num-5', 'SMA', 'numerasi', 5, '💱', 'Uang Kembalian', 'Siswa menghitung uang kembalian sederhana.', [
    pilih('Berapa Kembaliannya?', [
      [7000, 10000, '🍞', 'roti'], [15000, 20000, '🍚', 'beras'], [35000, 50000, '👕', 'kaos'], [82000, 100000, '👟', 'sepatu'],
    ].map(([harga, bayar, e, nama]) => {
      const k = bayar - harga;
      return {
        prompt: `Harga ${nama} ${rupiah(harga)}. Kamu membayar ${rupiah(bayar)}. Berapa kembaliannya?`,
        say: `Harga ${nama} ${sebutRupiah(harga)}. Kamu membayar ${sebutRupiah(bayar)}. Berapa kembaliannya?`,
        visual: { parts: [{ emoji: e, label: rupiah(harga) }, '←', { uang: `k${bayar}` }] },
        options: [k, k + 5000, harga].map(rp),
        explain: `${kapital(terbilang(bayar))} dikurangi ${terbilang(harga)} sama dengan ${terbilang(k)}.`,
      };
    }), 'Hitung maju dari harga sampai uang yang dibayar.'),
  ]),
  mod('sma-num-6', 'SMA', 'numerasi', 6, '🧾', 'Total Belanja', 'Siswa menjumlahkan harga 2–3 barang.', [
    pilih('Berapa Totalnya?', [
      [[['🍞', 'Roti', 5000], ['🥛', 'Susu', 6000]]], [[['🥚', 'Telur', 12000], ['🍚', 'Beras', 15000]]], [[['🧼', 'Sabun', 4000], ['🧴', 'Sampo', 9000], ['🪥', 'Sikat gigi', 7000]]],
    ].map(([items]) => {
      const total = items.reduce((a, [, , v]) => a + v, 0);
      return {
        prompt: 'Berapa total belanjanya?',
        visual: { kertas: items.map(([e, n, v]) => `${e} ${n}  ${rupiah(v)}`).join('\n') },
        options: [total, total + 2000, total - 1000].map(rp),
        explain: `Totalnya ${sebutRupiah(total)}.`,
      };
    }), 'Jumlahkan satu per satu, boleh memakai kalkulator.'),
  ]),
  mod('sma-num-7', 'SMA', 'numerasi', 7, '⏰', 'Membaca Jam', 'Siswa membaca jam analog dan digital sampai menit.', [
    kenal('Jam dan Menit', [[7, 15], [9, 45], [12, 0], [4, 20]].map(([h, m]) => ({
      jam: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, digital: `${String(h).padStart(2, '0')}.${String(m).padStart(2, '0')}`,
      say: `${kapital(sebutJam(h, m))}.`,
    })), 'Jarum pendek = jam, jarum panjang = menit. Setiap angka = 5 menit.'),
    pilih('Jam Berapa?', [[8, 15], [10, 30], [3, 45], [6, 5]].map(([h, m]) => ({
      prompt: 'Jam berapa ini?', visual: { jam: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` },
      options: [opsiJam(h, m), opsiJam(h, (m + 30) % 60), opsiJam(h + 1, m)],
    })), 'Hitung menit dengan kelipatan lima: 5, 10, 15, ...'),
  ]),
  mod('sma-num-8', 'SMA', 'numerasi', 8, '⏳', 'Lama Waktu', 'Siswa menghitung lama waktu sederhana (dalam jam).', [
    pilih('Berapa Lama?', [
      [7, 9, 'Sekolah mulai jam 7 dan istirahat jam 9.'], [8, 12, 'Bekerja dari jam 8 sampai jam 12.'], [13, 14, 'Tidur siang dari jam 1 sampai jam 2.'],
    ].map(([a, b, cerita]) => ({
      prompt: `${cerita} Berapa jam lamanya?`, visual: { parts: [{ jam: `${String(a).padStart(2, '0')}:00` }, '→', { jam: `${String(b).padStart(2, '0')}:00` }] },
      options: [b - a, b - a + 1, b - a + 2].map((x) => teks(`${x} jam`, `${terbilang(x)} jam`)),
      explain: `Dari jam ${terbilang(a > 12 ? a - 12 : a)} sampai jam ${terbilang(b > 12 ? b - 12 : b)} adalah ${terbilang(b - a)} jam.`,
    })), 'Hitung maju per jam dengan jari.'),
  ]),
  mod('sma-num-9', 'SMA', 'numerasi', 9, '🐷', 'Menabung', 'Siswa menghitung tabungan sederhana dari uang saku.', [
    pilih('Ayo Menabung', [
      [2000, 5, 'Setiap hari kamu menabung dua ribu rupiah. Berapa tabunganmu setelah lima hari?'],
      [5000, 4, 'Setiap minggu kamu menabung lima ribu rupiah. Berapa tabunganmu setelah empat minggu?'],
      [10000, 3, 'Setiap bulan kamu menabung sepuluh ribu rupiah. Berapa tabunganmu setelah tiga bulan?'],
    ].map(([v, n, cerita]) => ({
      prompt: `Menabung ${rupiah(v)} sebanyak ${n} kali. Berapa jumlahnya?`, say: cerita,
      visual: { uangList: Array(n).fill(`k${v}`) },
      options: [v * n, v * (n - 1), v * (n + 1)].map(rp),
      explain: `${kapital(terbilang(v))} dikali ${terbilang(n)} sama dengan ${terbilang(v * n)}.`,
    })), 'Buat celengan kelas dan catat tabungan setiap minggu.'),
  ]),
  mod('sma-num-10', 'SMA', 'numerasi', 10, '📊', 'Membuat Anggaran', 'Siswa memilih belanja sesuai uang yang dimiliki dan mengutamakan kebutuhan.', [
    kelompok('Kebutuhan atau Keinginan?', 'Geser barang ke tempat yang benar!', [
      { id: 'butuh', emoji: '✅', label: 'Kebutuhan (harus)' }, { id: 'ingin', emoji: '💭', label: 'Keinginan (boleh nanti)' },
    ], [
      { emoji: '🍚', label: 'Beras', group: 'butuh' }, { emoji: '🧼', label: 'Sabun', group: 'butuh' }, { emoji: '📒', label: 'Buku sekolah', group: 'butuh' },
      { emoji: '🎮', label: 'Mainan game', group: 'ingin' }, { emoji: '🍭', label: 'Permen', group: 'ingin' },
    ], 'Diskusikan: mana yang harus dibeli dulu?'),
    pilih('Uangnya Cukup untuk Apa?', [
      { prompt: 'Uangmu Rp20.000. Mana yang bisa dibeli?', say: `Uangmu ${sebutRupiah(20000)}. Mana yang bisa dibeli?`, options: [
        { kertas: 'Beras Rp15.000', say: 'beras lima belas ribu' }, { kertas: 'Sepatu Rp90.000', say: 'sepatu sembilan puluh ribu' }] },
      { prompt: 'Uangmu Rp50.000. Mana yang cukup?', say: `Uangmu ${sebutRupiah(50000)}. Mana yang cukup?`, options: [
        { kertas: 'Telur Rp28.000\n+ Sabun Rp4.000', say: 'telur dan sabun, tiga puluh dua ribu' }, { kertas: 'Kaos Rp85.000', say: 'kaos delapan puluh lima ribu' }] },
    ], 'Gunakan kalkulator bila perlu.'),
  ]),

  // ======================= KEMANDIRIAN =======================
  mod('sma-man-1', 'SMA', 'kemandirian', 1, '🍜', 'Memasak Mi Instan', 'Siswa memasak mi instan dengan urutan dan keselamatan yang benar.', [
    kenal('Langkah Memasak', langkah(MI), 'Setelah di layar, praktikkan di dapur sekolah dengan pengawasan.'),
    urut('Puzzle Langkah', 'Geser langkah memasak mi ke urutan yang benar!', MI, 'Tekankan langkah menyalakan dan mematikan kompor.'),
    pilih('Aman di Dapur', [
      { prompt: 'Panci panas! Apa yang kamu pakai untuk memegangnya?', options: [opsi('🧤', 'Kain lap atau sarung tangan'), opsi('✋', 'Tangan langsung')] },
      { prompt: 'Tercium bau gas di dapur. Apa yang kamu lakukan?', options: [opsi('📢', 'Jangan nyalakan api, panggil orang dewasa'), opsi('🔥', 'Nyalakan kompor')], explain: 'Bau gas berbahaya. Jangan menyalakan api, buka jendela, dan segera panggil orang dewasa.' },
    ], 'Diskusikan apa yang terjadi bila aturan keselamatan dilanggar.'),
  ]),
  mod('sma-man-2', 'SMA', 'kemandirian', 2, '🍚', 'Menanak Nasi', 'Siswa menanak nasi dengan rice cooker.', [
    kenal('Langkah Menanak Nasi', langkah(NASI), 'Gunakan rice cooker asli dan gelas takarnya.'),
    urut('Puzzle Langkah', 'Geser langkah menanak nasi ke urutan yang benar!', NASI, 'Tekankan: tangan harus kering saat mencolokkan kabel.'),
    pilih('Ayo Jawab', [
      { prompt: 'Sebelum dimasak, beras harus…', options: [opsi('💧', 'Dicuci'), opsi('🧂', 'Diberi garam banyak')] },
      { prompt: 'Saat mencolokkan kabel, tanganmu harus…', options: [opsi('🖐️', 'Kering'), opsi('💦', 'Basah')], explain: 'Tangan basah bisa tersetrum. Keringkan tangan dulu.' },
    ], 'Latih menakar air dengan ruas jari.'),
  ]),
  mod('sma-man-3', 'SMA', 'kemandirian', 3, '🧺', 'Mencuci Baju', 'Siswa mencuci baju dengan tangan secara berurutan.', [
    kenal('Langkah Mencuci Baju', langkah(CUCI_BAJU), 'Praktikkan dengan ember dan kaos kecil.'),
    urut('Puzzle Langkah', 'Geser langkah mencuci baju ke urutan yang benar!', CUCI_BAJU, 'Tanyakan alasan baju putih dipisah.'),
    kelompok('Pisahkan Cucian', 'Geser baju ke ember yang benar!', [
      { id: 'putih', emoji: '🤍', label: 'Baju Putih' }, { id: 'warna', emoji: '🌈', label: 'Baju Berwarna' },
    ], [
      { emoji: '👕', label: 'Kaos merah', group: 'warna' }, { emoji: '👖', label: 'Celana jeans', group: 'warna' },
      { emoji: '🥼', label: 'Kemeja putih', group: 'putih' }, { emoji: '🧦', label: 'Kaus kaki putih', group: 'putih' },
    ], 'Tunjukkan baju yang luntur bila dicuci bersama.'),
  ]),
  mod('sma-man-4', 'SMA', 'kemandirian', 4, '🧽', 'Membersihkan Rumah', 'Siswa membersihkan rumah: mengelap, menyapu, dan mengepel.', [
    kenal('Langkah Bersih-bersih', langkah(BERSIH), 'Bagi tugas bersih-bersih kelas setiap hari Jumat.'),
    urut('Puzzle Langkah', 'Geser langkah membersihkan rumah ke urutan yang benar!', BERSIH, 'Jelaskan: menyapu dulu baru mengepel.'),
    kelompok('Alat untuk Tugasnya', 'Geser alat ke tugas yang cocok!', [
      { id: 'lantai', emoji: '🟫', label: 'Lantai' }, { id: 'meja', svg: 'meja', label: 'Meja & Kaca' },
    ], [
      { emoji: '🧹', label: 'Sapu', group: 'lantai' }, { emoji: '🪣', label: 'Ember pel', group: 'lantai' },
      { emoji: '🧽', label: 'Lap', group: 'meja' }, { emoji: '🧴', label: 'Cairan pembersih kaca', group: 'meja' },
    ], 'Tunjukkan alat asli dan cara memakainya.'),
  ]),
  mod('sma-man-5', 'SMA', 'kemandirian', 5, '🍽️', 'Mencuci Piring', 'Siswa mencuci piring dan peralatan makan dengan bersih.', [
    kenal('Langkah Mencuci Piring', langkah(CUCI_PIRING), 'Praktikkan setelah makan bersama.'),
    urut('Puzzle Langkah', 'Geser langkah mencuci piring ke urutan yang benar!', CUCI_PIRING, 'Tekankan membuang sisa makanan lebih dulu.'),
  ]),
  mod('sma-man-6', 'SMA', 'kemandirian', 6, '♻️', 'Mengelola Sampah', 'Siswa memilah sampah dan mengenal daur ulang.', [
    kenal('Pilah Sampah', [
      { emoji: '🍂', label: 'Organik: sisa makanan, daun', say: 'Sampah organik: sisa makanan dan daun. Bisa dijadikan kompos.' },
      { emoji: '🥤', label: 'Anorganik: plastik, kaleng', say: 'Sampah anorganik: plastik, kaleng, botol. Bisa didaur ulang.' },
      { emoji: '🔋', label: 'Berbahaya: baterai, lampu', say: 'Sampah berbahaya: baterai dan lampu. Pisahkan dan jangan dibakar.' },
    ], 'Kunjungi bank sampah terdekat bila memungkinkan.'),
    kelompok('Pilah Sampahnya', 'Geser sampah ke tempat yang benar!', [
      { id: 'organik', emoji: '🍂', label: 'Organik' }, { id: 'anorganik', emoji: '🥤', label: 'Anorganik' }, { id: 'b3', emoji: '🔋', label: 'Berbahaya' },
    ], [
      { emoji: '🍌', label: 'Kulit pisang', group: 'organik' }, { emoji: '🥬', label: 'Sisa sayur', group: 'organik' },
      { emoji: '🥫', label: 'Kaleng', group: 'anorganik' }, { emoji: '🍾', label: 'Botol', group: 'anorganik' },
      { emoji: '🔋', label: 'Baterai bekas', group: 'b3' }, { emoji: '💡', label: 'Lampu rusak', group: 'b3' },
    ], 'Tanyakan: "Apakah sampah ini bisa busuk?"'),
  ]),
  mod('sma-man-7', 'SMA', 'kemandirian', 7, '🧴', 'Kebersihan Diri Remaja', 'Siswa merawat kebersihan diri: mandi, kuku, pakaian, etika batuk/bersin.', [
    kenal('Rawat Dirimu', [
      { emoji: '🚿', label: 'Mandi 2 kali sehari', say: 'Mandi dua kali sehari, pagi dan sore.' },
      { svg: 'guntingkuku', label: 'Potong kuku seminggu sekali', say: 'Potong kuku seminggu sekali.' },
      { emoji: '👕', label: 'Ganti baju setiap hari', say: 'Ganti baju bersih setiap hari.' },
      { emoji: '🤧', label: 'Tutup mulut saat batuk & bersin', say: 'Tutup mulut dengan tisu atau lengan saat batuk dan bersin.' },
      { svg: 'masker', label: 'Pakai masker saat sakit', say: 'Pakai masker saat batuk pilek.' },
    ], 'Diskusikan perubahan tubuh remaja dengan bahasa sederhana.'),
    pilih('Ayo Jawab', [
      { prompt: 'Badanmu berkeringat sesudah olahraga. Kamu…', options: [opsi('🚿', 'Mandi dan ganti baju'), opsi('🛌', 'Langsung tidur')] },
      { prompt: 'Kamu mau bersin di dalam kelas. Kamu…', options: [opsi('💪', 'Menutup dengan lengan atas'), opsi('😮‍💨', 'Bersin ke arah teman')] },
      { prompt: 'Kukumu panjang dan hitam. Kamu…', options: [{ svg: 'guntingkuku', label: 'Memotong kuku', say: 'memotong kuku' }, opsi('🙈', 'Membiarkannya')] },
    ], 'Buat daftar periksa kebersihan diri harian.'),
  ]),
  mod('sma-man-8', 'SMA', 'kemandirian', 8, '🚦', 'Aman di Jalan', 'Siswa menjaga keselamatan diri di jalan raya.', [
    kenal('Aturan Aman di Jalan', [
      { emoji: '🚦', label: 'Lampu merah: berhenti dan tunggu', say: 'Lampu merah. Berhenti dan tunggu.' },
      { emoji: '🦓', label: 'Menyeberang di zebra cross', say: 'Menyeberang di zebra cross. Lihat kanan dan kiri dulu.' },
      { emoji: '🚶', label: 'Berjalan di trotoar', say: 'Berjalan di trotoar, bukan di tengah jalan.' },
      { emoji: '👮', label: 'Tersesat? Minta tolong petugas', say: 'Kalau tersesat, minta tolong polisi atau petugas.' },
    ], 'Latihan langsung menyeberang di zebra cross dekat sekolah.'),
    pilih('Apa yang Kamu Lakukan?', [
      { prompt: 'Lampu untuk pejalan kaki berwarna merah. Kamu…', visual: { emoji: '🚦' }, options: [opsi('🧍', 'Berhenti dan tunggu'), opsi('🏃', 'Langsung menyeberang')] },
      { prompt: 'Kamu tersesat di jalan. Siapa yang kamu mintai tolong?', options: [opsi('👮', 'Polisi atau petugas'), opsi('🚐', 'Orang asing yang mengajak naik mobil')] },
    ], 'Hafalkan alamat rumah dan nomor telepon orang tua.', { acak: true }),
  ]),
  mod('sma-man-9', 'SMA', 'kemandirian', 9, '🛡️', 'Aman di Internet', 'Siswa menjaga data pribadi dan bersikap aman saat memakai HP/internet.', [
    kenal('Aturan Aman di Internet', [
      { emoji: '🔒', label: 'PIN & kata sandi itu rahasia', say: 'PIN dan kata sandi itu rahasia. Jangan berikan kepada siapa pun.' },
      { emoji: '🏠', label: 'Jangan beri alamat ke orang asing', say: 'Jangan memberikan alamat rumah kepada orang asing di internet.' },
      { emoji: '🗣️', label: 'Cerita ke orang tua bila takut', say: 'Kalau ada pesan yang membuatmu takut, ceritakan kepada orang tua atau guru.' },
    ], 'Bermain peran: guru menjadi "orang asing" dan siswa berlatih menolak.'),
    pilih('Apa yang Kamu Lakukan?', [
      { prompt: 'Orang tidak dikenal di internet meminta PIN-mu. Kamu…', options: [opsi('🙅', 'Tidak memberi, cerita ke guru atau orang tua'), opsi('📱', 'Memberikan PIN')], explain: 'PIN itu rahasia. Ceritakan kepada guru atau orang tua.' },
      { prompt: 'Ada pesan: "Kamu menang hadiah! Kirim alamat rumahmu." Kamu…', options: [opsi('🙅', 'Abaikan dan tanya orang tua'), opsi('🏠', 'Kirim alamat rumah')], explain: 'Pesan hadiah dari orang tidak dikenal biasanya penipuan.' },
      { prompt: 'Teman online mengajak bertemu berdua. Kamu…', options: [opsi('🗣️', 'Menolak dan cerita ke orang tua'), opsi('🚶', 'Pergi sendiri diam-diam')] },
    ], 'Diskusikan aplikasi yang sering dipakai siswa.', { acak: true }),
  ]),
  mod('sma-man-10', 'SMA', 'kemandirian', 10, '🚌', 'Naik Kendaraan Umum', 'Siswa naik kendaraan umum dengan aman dan mandiri.', [
    kenal('Langkah Naik Bus', langkah(ANGKOT), 'Latih rute sekolah–rumah dengan didampingi dulu.'),
    urut('Puzzle Langkah', 'Geser langkah naik bus ke urutan yang benar!', ANGKOT, 'Tekankan membaca tujuan sebelum naik.'),
    pilih('Ayo Jawab', [
      { prompt: 'Di mana kita menunggu bus?', options: [opsi('🚏', 'Di halte'), opsi('🛣️', 'Di tengah jalan')] },
      { prompt: 'Sebelum naik, apa yang harus dibaca?', options: [opsi('🔎', 'Tujuan bus'), opsi('🎨', 'Warna kursi')] },
    ], 'Siapkan kartu berisi alamat rumah di tas siswa.'),
  ]),
];

// Halaman panduan penggunaan: #/panduan/siswa dan #/panduan/pendamping. Bisa dibuka tanpa masuk.
import * as store from './store.js';
import { h, fill } from './util.js';
import { speak } from './speech.js';
import { go, topbar } from './ui.js';

// Siswa: satu langkah satu kalimat pendek, bisa dibacakan.
const SISWA = [
  ['🚪 Masuk ke kelas', [
    ['🎒', 'Ketuk tombol "Aku Siswa".'],
    ['🔑', 'Tulis Kode Kelas dari pendampingmu. Lalu ketuk Lanjut.'],
    ['🐱', 'Tulis namamu dan pilih gambar.'],
    ['✅', 'Ketuk Gabung Kelas.'],
    ['📝', 'Catat Kode Siswa milikmu. Simpan baik-baik!'],
  ]],
  ['📖 Belajar', [
    ['👆', 'Pilih pelajaran yang kamu suka.'],
    ['1️⃣', 'Mulai dari level 1. Level berikutnya terbuka setelah selesai.'],
    ['▶️', 'Baca petunjuknya, lalu ketuk Mulai Kuis.'],
    ['🟢', 'Hijau artinya benar. Merah artinya coba lagi.'],
    ['⭐', 'Selesaikan kuisnya dan dapatkan bintang!'],
  ]],
  ['🦜 Minta bantuan Ciko', [
    ['🔊', 'Ketuk Ciko untuk mendengar lagi.'],
    ['🔇', 'Tombol suara ada di pojok kiri bawah. Ketuk ON atau OFF.'],
  ]],
  ['🏠 Berhenti dan lanjut lagi', [
    ['🏠', 'Mau berhenti? Ketuk gambar rumah. Jawabanmu tersimpan.'],
    ['⏯️', 'Nanti pilih level yang sama, lalu ketuk Lanjutkan Kuis.'],
    ['📱', 'Ganti HP? Ketuk "Aku Siswa", lalu tulis Kode Siswa milikmu.'],
    ['🤫', 'Jangan berikan Kode Siswa ke teman, ya.'],
    ['🙋', 'Lupa kode? Tanya pendampingmu.'],
  ]],
];

const PENDAMPING = [
  ['🚀 Mulai cepat', [
    'Di halaman depan, pilih Daftar Akun Baru. Isi jenjang awal, nama, email, dan kata sandi (minimal 8 karakter).',
    'Buka Panel Guru → tab Kelas, tulis nama kelas, lalu ketuk Buat Kelas.',
    'Bagikan Kode Kelas atau tautannya kepada siswa.',
    'Pantau perkembangan siswa di tab Kelas.',
  ]],
  ['🎓 Pindah jenjang SD, SMP, SMA', [
    'Satu akun bisa dipakai untuk semua jenjang. Pilih lewat dropdown Jenjang di halaman depan atau di Panel Guru.',
    'Siswa, kelas, materi, dan data setiap jenjang terpisah. Pindah jenjang tidak menghapus data.',
    'Siswa dan kelas baru masuk ke jenjang yang sedang dibuka, jadi periksa jenjangnya dulu.',
  ]],
  ['👥 Dua cara siswa belajar', [
    'Perangkat sendiri: siswa bergabung dengan Kode Kelas, tanpa akun Anda. Perkembangannya ada di tab Kelas.',
    'Perangkat Anda: ketuk Tambah Siswa di halaman depan. Perkembangannya ada di tab Siswa.',
    'Siswa dari tab Siswa bisa dimasukkan ke kelas lewat "Tambahkan siswa dari akun Anda". Hasil belajarnya ikut.',
  ]],
  ['🤝 Belajar Sendiri atau Dengan Pendamping', [
    'Belajar Sendiri: Ciko memandu setiap langkah.',
    'Dengan Pendamping: muncul panduan materi, dan setelah tiap kegiatan Anda mencatat bantuan yang diberikan (mandiri, lisan, contoh, atau fisik).',
    'Cara belajar dipilih saat siswa ditambahkan atau bergabung.',
  ]],
  ['📊 Memantau perkembangan', [
    'Buka kelas, lalu ketuk nama siswa untuk melihat level yang selesai, hasil kuis, dan riwayat belajar.',
    '"Benar" dihitung dari jawaban pada percobaan pertama.',
    'Ketuk Segarkan untuk melihat hasil terbaru.',
    'Unduh Riwayat Kelas (CSV) untuk membukanya di Excel atau Google Sheets.',
  ]],
  ['🧑‍🏫 Mengajak pendamping lain', [
    'Di halaman kelas, bagian Pendamping, salin undangan atau Kode Pendamping, lalu kirim ke rekan Anda.',
    'Rekan masuk atau mendaftar dengan akunnya sendiri, lalu ketuk Gabung sebagai Pendamping.',
    'Semua pendamping bisa melihat dan mengelola siswa di kelas itu. Hanya pembuat kelas yang bisa menghapus kelas atau mengeluarkan pendamping.',
  ]],
  ['⚙️ Suara, tampilan, dan level', [
    'Panel Guru → Pengaturan: atur suara, kecepatan bicara, ukuran tulisan, dan animasi.',
    'Matikan "Kunci level berurutan" bila siswa boleh memilih level mana saja.',
    'Pengaturan ini hanya berlaku di perangkat tempat Anda mengubahnya.',
  ]],
  ['📶 Internet dan pasang di HP', [
    'Bergabung ke kelas, masuk akun, dan melihat data terbaru memerlukan internet.',
    'Setelah aplikasi pernah dibuka, belajar tetap bisa tanpa internet. Hasilnya terkirim saat aplikasi dibuka dengan internet. Beberapa gambar perlu internet saat pertama kali tampil.',
    'Agar mudah dibuka, pilih "Tambahkan ke layar utama" atau "Instal aplikasi" di menu browser.',
  ]],
];

const KODE = [
  ['Kode Kelas', '6', 'Semua siswa', 'Bergabung ke kelas'],
  ['Kode Siswa', '8', 'Satu siswa saja', 'Masuk lagi atau pindah perangkat'],
  ['Kode Pendamping', '10', 'Rekan pendamping saja', 'Ikut mengelola kelas'],
];

const TANYA = [
  ['Siswa lupa Kode Siswa', 'Buka kelas, ketuk nama siswa, lalu lihat atau salin Kode Siswa di bagian bawah.'],
  ['Kode tersebar ke orang lain', 'Ketuk Ganti Kode. Kode lama langsung mati. Untuk Kode Siswa, siswa itu harus masuk lagi dengan kode baru.'],
  ['Nama siswa sudah ada di kelas', 'Kalau siswa itu pernah bergabung, masuk dengan Kode Siswa. Kalau orangnya berbeda, tambahkan nama belakang.'],
  ['Kelas atau siswa tidak terlihat', 'Periksa dropdown Jenjang. Mungkin datanya ada di jenjang lain.'],
  ['Akun saya keluar sendiri', 'Satu browser dipakai satu pengguna. Saat siswa masuk dengan kode di perangkat Anda, akun Anda keluar supaya data siswa lain aman.'],
  ['Suara tidak terdengar', 'Pastikan tombol suara di kiri bawah ON dan volume perangkat menyala. Bila masih diam, ikuti petunjuk di Panel Guru → Pengaturan.'],
  ['Menghapus siswa atau kelas', 'Siswa yang bergabung lewat kode terhapus beserta hasil belajarnya dan tidak bisa dikembalikan. Unduh CSV dulu bila datanya masih diperlukan.'],
];

export function renderPanduan(app, bagian) {
  const pilih = ['siswa', 'pendamping'].includes(bagian) ? bagian : store.teacher() ? 'pendamping' : 'siswa';
  const tab = (key, label) => h('button', { role: 'tab', 'aria-selected': String(pilih === key), onclick: () => go('/panduan/' + key) }, label);
  fill(
    app,
    h(
      'main',
      { class: 'layar panduan-guna' },
      topbar({ back: () => go('/'), title: '📘 Panduan' }),
      h('nav', { class: 'tab tab-auth', role: 'tablist' }, tab('siswa', '🎒 Siswa'), tab('pendamping', '🧑‍🏫 Pendamping')),
      h('div', { class: 'guru-isi' }, pilih === 'siswa' ? isiSiswa() : isiPendamping())
    )
  );
}

const isiSiswa = () =>
  SISWA.map(([judul, langkah]) =>
    h(
      'section',
      { class: 'kartu-guru' },
      h(
        'div',
        { class: 'panduan-kepala' },
        h('h2', {}, judul),
        h('button', { class: 'btn-kecil', 'aria-label': `Bacakan: ${judul}`, onclick: () => speak(langkah.map(([, t]) => t).join(' '), { mood: 'ceria' }) }, '🔊 Bacakan')
      ),
      h('ol', { class: 'panduan-langkah' }, langkah.map(([ikon, t]) => h('li', {}, h('span', { 'aria-hidden': 'true' }, ikon), h('span', {}, t))))
    )
  );

const isiPendamping = () => [
  PENDAMPING.map(([judul, butir], i) => h('details', { class: 'kartu-guru', open: i === 0 }, h('summary', {}, judul), h(i === 0 ? 'ol' : 'ul', {}, butir.map((t) => h('li', {}, t))))),
  h(
    'section',
    { class: 'kartu-guru' },
    h('h2', {}, '🔑 Tiga jenis kode'),
    h(
      'div',
      { class: 'tabel-wrap' },
      h(
        'table',
        { class: 'tabel' },
        h('thead', {}, h('tr', {}, ['Kode', 'Panjang', 'Untuk siapa', 'Gunanya'].map((t) => h('th', {}, t)))),
        h('tbody', {}, KODE.map((r) => h('tr', {}, r.map((t, i) => h('td', {}, i ? t : h('b', {}, t))))))
      )
    ),
    h('p', { class: 'kecil' }, 'Jangan bagikan Kode Pendamping kepada siswa, karena pemegangnya bisa melihat data seluruh kelas.')
  ),
  h('section', { class: 'kartu-guru' }, h('h2', {}, '❓ Kalau ada kendala'), TANYA.map(([t, j]) => h('details', { class: 'materi-item' }, h('summary', {}, t), h('p', {}, j)))),
];

# Si PINTAR

**PINTAR: Pembelajaran Inklusif Numerasi dan LiTerasi untuk Aktivitas dan Kemandirian Rutin**

Media Pembelajaran Interaktif (web app) untuk siswa **tunagrahita ringan** jenjang **SD, SMP, dan SMA**,
ditemani maskot **Ciko si Beo** (beo Indonesia, *Gracula religiosa*).

🌐 https://tuna.grahita.workers.dev

- **114 level**: 90 level literasi, numerasi, kemandirian (10 × 3 mapel × 3 jenjang) + 24 level **Mengenal Huruf** (8 × 3 jenjang) + **8 modul bonus Mengenal Hewan** (52 hewan, foto asli)
- Aktivitas: kartu kenal, **flashcard** berbalik, pilihan bergambar, **puzzle gambar**, **puzzle kata/urutan (digeser)**,
  **seret & kelompokkan**, cocokkan kata–gambar, lengkapi huruf, dan **simulasi belanja dengan uang Rupiah asli**
- Semua aktivitas seret bisa juga dengan cara **ketuk–ketuk** (ketuk kepingan, lalu ketuk tujuannya)
- **Seret bebas**: kepingan boleh ditaruh di kotak mana saja dan dipindah lagi; kepingan lain tidak bergeser sendiri
- **Akun wajib, satu akun guru untuk semua jenjang**: pindah SD/SMP/SMA lewat dropdown di beranda dan Panel Guru; siswa, kelas, materi, dan data tiap jenjang terpisah
- **Halaman petunjuk** sebelum kuis: jumlah & jenis soal, cara menjawab, penilaian
- **Autosave**: jawaban dan posisi kuis tersimpan di perangkat setiap kali menjawab, lalu dikirim ke akun; bisa dilanjutkan setelah keluar, ditutup, atau dari perangkat lain
- **Tombol suara ON/OFF** di pojok kiri bawah semua halaman
- Responsif (HP, tablet, laptop), bisa dipasang sebagai aplikasi (PWA) dan dibuka tanpa internet
- Suara bahasa Indonesia yang ceria: tempo pelan, nada bervariasi per kalimat (bisa diatur di Panel Guru)
- Dua cara belajar: **Belajar Sendiri** dan **Dengan Pendamping** (ada panduan & catatan tingkat bantuan)
- **Kelas**: siswa bergabung lewat kode/tautan dari perangkat masing-masing tanpa akun pendamping; satu kelas bisa punya beberapa pendamping
- **Panduan penggunaan** untuk siswa dan pendamping: `/#/panduan/siswa`, `/#/panduan/pendamping` (tanpa login)
- **Panel guru**: kemajuan siswa dari semua perangkat tersimpan di Cloudflare D1

## Isi materi

| Jenjang | Literasi | Numerasi | Kemandirian |
|---|---|---|---|
| SD | Huruf vokal A, I, U, E, O (10 kata per huruf), suku kata, puzzle kata, nama hewan | Angka 1–100, puluhan, urutan, membandingkan, tambah & kurang ≤10 | Cuci tangan, gosok gigi, mandi, berpakaian, makan, potong kuku, batuk/bersin, buang sampah, membereskan kamar, anggota tubuh |
| SMP | Tanda di sekolah & umum, benda di rumah, kata kerja, kalimat, puzzle kalimat, hari, daftar belanja, pesan singkat, jadwal | Koin & uang kertas, membandingkan & menghitung uang, bayar uang pas, jam tepat & setengah, tambah/kurang ≤20 | Kegiatan pagi & malam, merapikan kasur, menyapu, menyiapkan tas, potong kuku sendiri, batuk/bersin & masker, memilah sampah, melipat baju, aman di rumah |
| SMA | Label kedaluwarsa, aturan obat, petunjuk, rambu, formulir, pesan, struk, jadwal, pengumuman, lowongan kerja | Uang Rupiah lengkap, jumlah uang, bayar pas ≤100 ribu, cukup/tidak, kembalian, total belanja, jam & menit, lama waktu, menabung, anggaran | Masak mi, menanak nasi, mencuci baju & piring, membersihkan rumah, mengelola sampah, kebersihan diri remaja, aman di jalan & internet, naik kendaraan umum |
| Semua | **Mengenal Huruf**: vokal, konsonan, huruf besar–kecil, vokal/konsonan, urutan A–Z (contoh kata berbeda per jenjang) | | |
| Semua | **Mengenal Hewan**: peliharaan, ternak, hutan, laut, reptil & amfibi, serangga; rumah hewan; suara hewan | | |

Level terbuka berurutan (bisa dimatikan guru di Pengaturan). Modul hewan selalu terbuka.

## Prinsip pedagogis

| Prinsip | Wujud di aplikasi |
|---|---|
| Konkret → gambar → simbol | Foto hewan asli, gambar uang Rupiah asli, papan tanda yang mirip aslinya |
| Satu instruksi per layar | Ciko menyampaikan instruksi lewat gelembung + suara; ketuk Ciko untuk mengulang |
| Umpan balik jelas | Benar = hijau, salah = merah; siswa selalu boleh mencoba lagi, dan setelah 2 kali mencoba jawaban benar disorot |
| Penguatan positif | Pujian bervariasi, Ciko melompat & mengepak, konfeti, bintang (minimal 1) |
| *Task analysis* | Keterampilan hidup dipecah menjadi langkah berurutan (puzzle langkah) |
| Hierarki bantuan | Mode pendamping mencatat: Mandiri / Lisan / Contoh / Fisik |
| Bebas tekanan | Tanpa batas waktu dan tanpa skor negatif; animasi bisa dikurangi |

## Struktur folder

```
src/worker.js            ← API akun guru & sinkronisasi (Cloudflare Worker + D1)
src/kelas.js             ← API kelas & siswa kelas
src/hasil.js, util.js    ← simpan hasil belajar, fungsi bantu server
public/                  ← tampilan (tanpa build step)
  index.html, sw.js, manifest.webmanifest, _headers
  css/style.css
  img/hewan/*.webp       ← foto hewan (Wikimedia Commons)
  img/uang/*.webp        ← uang Rupiah (Bank Indonesia, bertanda SPESIMEN)
  data/kredit.json       ← sumber & lisensi setiap gambar
  js/
    app.js               ← layar siswa, peta level, alur bermain
    guru.js              ← panel guru (masuk/daftar, dasbor, pengaturan)
    kelas.js             ← panel guru: tab Kelas
    panduan.js           ← halaman panduan penggunaan
    siswa.js             ← layar gabung/masuk siswa dengan kode
    api.js               ← komunikasi dengan server
    activities.js        ← template aktivitas
    mascot.js            ← maskot Ciko (SVG beranimasi)
    dnd.js, effects.js   ← seret-lepas, konfeti
    visual.js            ← gambar kartu (foto, uang, jam, blok, papan, struk, chat…)
    content/             ← ISI MATERI: sd.js, smp.js, sma.js, huruf.js, hewan.js, lib.js, index.js
    store.js, speech.js, sfx.js, ui.js, util.js
wrangler.jsonc
```

## Menjalankan di komputer sendiri

```bash
npm install
npm run dev
```

Buka http://localhost:8787. Database D1 lokal dibuat otomatis. Service worker tidak aktif di `localhost`.

## Deploy ke Cloudflare

1. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Import a repository** → pilih repo ini.
2. Pastikan nama Worker **`tuna`** (sesuai `wrangler.jsonc`). *Build command* kosong, *deploy command* `npx wrangler deploy`.
3. Database D1 `sipintar-db` **dibuat otomatis** saat deploy pertama, dan tabelnya dibuat otomatis oleh Worker. Tidak perlu setup manual.
4. Aplikasi tersedia di `https://tuna.grahita.workers.dev`. Setiap `git push` ke `main` akan men-deploy ulang.

Atau dari komputer: `npx wrangler login` lalu `npm run deploy`.

Setiap memperbarui aplikasi, naikkan `VERSION` di `public/sw.js` agar perangkat siswa mendapat versi baru.

## Akun & data

- Guru/pendamping **daftar** dengan nama, email, dan kata sandi (≥ 8 karakter). Kata sandi disimpan sebagai hash PBKDF2.
- Mendaftar wajib memilih jenjang awal (`teachers.level`). Jenjang yang sedang dibuka disimpan per akun di perangkat, jadi dua perangkat bisa membuka jenjang berbeda.
- Jenjang melekat pada siswa dan kelas, ditentukan saat dibuat, dan tidak berubah saat guru pindah jenjang. Siswa kelas hanya membuka jenjang kelasnya.
- Aplikasi harus dibuka dengan akun. Setelah masuk, belajar tetap bisa tanpa internet; data dikirim saat online kembali.
- Autosave tersimpan di perangkat setiap menjawab, dan dikirim ke tabel `drafts` di D1 sekitar 3 detik kemudian.
- Panel Guru: dasbor kemajuan per mapel & level, pengaturan suara, peta materi, unduh CSV, cadangan JSON.

## Kelas

| Kode | Untuk | Kegunaan |
|---|---|---|
| Kode Kelas (6) | Semua siswa | Bergabung ke kelas: `/#/gabung/KODE` |
| Kode Siswa (8) | Satu siswa | Masuk lagi / pindah perangkat: `/#/gabung/KODE` |
| Kode Pendamping (10) | Rekan pendamping | Ikut mengelola kelas (perlu akun guru): `/#/pendamping/KODE` |

- Kelas mengikuti jenjang yang sedang dibuka saat dibuat. Paling banyak 100 siswa dan 20 pendamping tambahan per kelas; satu siswa satu kelas.
- Siswa punya sesi sendiri (cookie `ssid`) dan server hanya memberi data siswa itu. Satu browser dipakai satu pengguna: masuk sebagai siswa mengeluarkan akun pendamping, dan sebaliknya.
- Siswa yang bergabung lewat kode disimpan dengan `students.teacher_id = 'kelas:<id>'`, terpisah dari siswa milik akun. Siswa akun yang dimasukkan ke kelas tetap milik akunnya.
- Kode salah dibatasi 30 kali per 15 menit per alamat internet.

## Menambah materi

Materi ada di `public/js/content/`. Contoh satu level:

```js
mod('sd-lit-1', 'SD', 'literasi', 1, 'A', 'Huruf Vokal A', 'Tujuan…', [
  fc('Kartu Kata', [{ emoji: '🍎', word: 'APEL', hl: 'A' }]),
  pilih('Mana Apel?', [{ prompt: 'Mana apel?', options: [{ emoji: '🍎' }, { emoji: '🍌' }] }]),
]);
```

Pada soal pilihan, **opsi pertama selalu jawaban benar** (urutan diacak saat tampil).

## Sumber gambar

- Foto hewan: Wikimedia Commons (CC BY / CC BY-SA / domain publik). Daftar lengkap di aplikasi: **Sumber gambar & lisensi**.
- Uang kertas Rupiah TE 2022: gambar spesimen dari Bank Indonesia via Wikimedia Commons; koin: Wikimedia Commons (CC BY-SA).
  Gambar uang dipakai hanya sebagai media pembelajaran, beresolusi rendah, dan bertanda **SPESIMEN**
  (lihat UU No. 7 Tahun 2011 tentang Mata Uang).

## Suara bahasa Indonesia

Suara memakai mesin suara (TTS) bawaan perangkat. Yang paling natural & ekspresif:
**Microsoft Edge** ("Microsoft Gadis Online (Natural)") atau **Google Chrome** ("Google Bahasa Indonesia").
- **Android**: pasang "Speech Services by Google", unduh suara Bahasa Indonesia
- **Windows**: Pengaturan → Waktu & Bahasa → Ucapan → tambahkan Bahasa Indonesia
- **iPhone/iPad**: Pengaturan → Aksesibilitas → Konten Lisan → Suara → Indonesia

Kecepatan dan nada bisa diatur di Panel Guru → Pengaturan.

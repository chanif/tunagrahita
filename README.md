# Ayo Belajar! — MPI Tunagrahita Ringan

Media Pembelajaran Interaktif (web app) untuk siswa **tunagrahita ringan** jenjang **SD, SMP, dan SMA**,
berfokus pada **Literasi**, **Numerasi**, dan **Kemandirian**.

- Responsif: HP, tablet, laptop, PC
- Bisa dipasang seperti aplikasi (PWA) dan **dibuka tanpa internet** setelah kunjungan pertama
- Narasi suara bahasa Indonesia (memakai suara bawaan perangkat)
- Dua cara belajar: **Belajar Sendiri** dan **Dengan Pendamping**
- Panel guru (PIN) berisi kemajuan siswa dan ekspor CSV

## Isi materi (14 modul)

| Jenjang | Literasi | Numerasi | Kemandirian |
|---|---|---|---|
| SD | Huruf Vokal · Menyusun Suku Kata | Angka 1–5 · Angka 6–10 | Mencuci Tangan · Menggosok Gigi |
| SMP | Membaca Tanda di Sekitar | Mengenal Uang · Membayar dengan Uang Pas | Kegiatan Pagi Hari |
| SMA | Membaca Label & Petunjuk | Belanja & Uang Kembalian | Memasak Mi Instan · Aman di Jalan & Internet |

Jenis aktivitas: **kartu pengenalan**, **pilihan bergambar**, **menyusun urutan** (langkah/suku kata), dan **simulasi membayar**.

## Prinsip pedagogis yang diterapkan

| Prinsip | Wujud di aplikasi |
|---|---|
| Konkret → gambar → simbol | Gambar benda, uang, dan papan tanda yang mirip aslinya |
| Satu instruksi per layar | Instruksi singkat dengan tombol 🔊 di posisi yang sama |
| *Errorless learning* | Pilihan yang keliru hanya diredupkan (tidak ada silang merah); setelah 2 kali mencoba, jawaban benar diberi sorotan |
| Penguatan positif | Pujian suara, efek suara, dan bintang (minimal 1 bintang setiap selesai) |
| *Task analysis* | Keterampilan hidup dipecah menjadi langkah berurutan |
| Hierarki bantuan (*prompting*) | Mode pendamping mencatat: Mandiri / Lisan / Contoh / Fisik |
| Bebas tekanan | Tanpa batas waktu dan tanpa skor negatif |

## Struktur folder

```
public/                  ← semua file yang di-hosting
  index.html
  manifest.webmanifest   ← PWA
  sw.js                  ← service worker (offline)
  _headers               ← header HTTP untuk Cloudflare
  css/style.css
  icons/
  js/
    app.js               ← layar siswa & alur belajar
    guru.js              ← panel guru
    activities.js        ← template aktivitas (kenal, pilih, urut, bayar)
    content.js           ← ISI MATERI (ubah di sini)
    store.js             ← penyimpanan data (localStorage)
    speech.js, sfx.js    ← suara
    ui.js, util.js       ← komponen bantu
wrangler.jsonc           ← konfigurasi Cloudflare
```

Tanpa *build step*: file di `public/` langsung disajikan apa adanya.

## Menjalankan di komputer sendiri

```bash
npm install
npm run dev
```

Buka http://localhost:8787. Service worker sengaja tidak aktif di `localhost` agar perubahan langsung terlihat.

## Deploy ke Cloudflare

### Cara A — lewat GitHub (otomatis tiap `git push`)
1. Buat repository di GitHub, lalu push folder ini.
2. Buka Cloudflare Dashboard → **Workers & Pages** → **Create** → **Import a repository**.
3. Pilih repository tersebut. Isian bawaan sudah benar: *build command* dikosongkan dan *deploy command* `npx wrangler deploy`.
4. Setelah selesai, aplikasi tersedia di `https://mpi-tunagrahita.<akun-anda>.workers.dev`.

### Cara B — langsung dari komputer
```bash
npx wrangler login
npm run deploy
```

### Setiap kali memperbarui aplikasi
Naikkan versi di `public/sw.js` (misalnya `const VERSION = 'v2'`) agar perangkat siswa mendapat versi terbaru.

## Menambah atau mengubah materi

Semua materi ada di `public/js/content.js`. Salin satu modul, ganti `id`, `level`, `subject`, lalu isinya.
Untuk soal pilihan, **opsi pertama selalu jawaban benar** (urutannya diacak otomatis saat tampil).

## Data & privasi

- Data siswa disimpan **di browser perangkat masing-masing** (localStorage), tidak dikirim ke server.
- Panel Guru → Data: unduh **CSV** riwayat belajar, atau **cadangan JSON** untuk memindahkan data ke perangkat lain.
- PIN awal panel guru adalah **1234**. Segera ganti di Panel Guru → Pengaturan.

### Kapan perlu Cloudflare D1?
Belum perlu untuk lomba. D1 berguna bila guru ingin melihat kemajuan **semua siswa dari banyak perangkat** dalam satu dasbor.
Struktur data di `store.js` sudah disiapkan agar mudah dipindahkan ke D1.

## Suara bahasa Indonesia

Bila suara tidak terdengar atau logatnya bukan bahasa Indonesia:
- **Android**: pasang "Speech Services by Google", lalu unduh suara Bahasa Indonesia
- **Windows**: Pengaturan → Waktu & Bahasa → Ucapan → tambahkan Bahasa Indonesia
- **iPhone/iPad**: Pengaturan → Aksesibilitas → Konten Lisan → Suara → Indonesia

Status suara bisa dicek di Panel Guru → Pengaturan.

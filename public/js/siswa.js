// Layar siswa kelas: bergabung / masuk dengan kode, tanpa akun pendamping.
import * as store from './store.js';
import * as api from './api.js';
import { h, fill } from './util.js';
import { speak } from './speech.js';
import { sfx } from './sfx.js';
import { AVATARS, MODES, go, confirmBox, topbar, brand, choiceGroup, avatarGrid } from './ui.js';

const layar = (app, title, back, ...isi) =>
  fill(app, h('main', { class: 'layar' }, topbar({ back, title }), h('div', { class: 'hero' }, brand({ small: true })), h('div', { class: 'form kartu-form' }, ...isi)));

const baca = (t) => store.settings().autoRead && speak(t, { mood: 'ceria' });

/** Tombol yang mati selama proses berjalan, dan menampilkan galat bila gagal. */
function tombolProses(label, msg, aksi, kelas = 'btn btn-utama btn-lebar') {
  const btn = h('button', { class: kelas, type: 'button' }, label);
  btn.addEventListener('click', async () => {
    if (btn.disabled) return;
    btn.disabled = true;
    msg.textContent = '';
    try {
      await aksi();
    } catch (e) {
      msg.textContent = e.message;
      if (btn.isConnected) speak(e.message, { mood: 'lembut' });
    }
    btn.disabled = false;
  });
  return btn;
}

/** #/gabung atau #/gabung/KODE. Kode kelas (6) dan kode siswa (8) memakai layar yang sama. */
export async function renderGabung(app, kode, ulang) {
  const s = store.student();
  const t = store.teacher();
  const msg = h('p', { class: 'galat', 'aria-live': 'polite' });

  if (t) {
    return layar(app, 'Masuk sebagai Siswa', () => go('/'),
      h('h2', {}, 'Perangkat ini sedang dipakai akun pendamping'),
      h('p', {}, 'Akun ', h('b', {}, t.name), ' harus keluar dulu supaya siswa tidak bisa membuka data siswa lain. Data yang sudah tersimpan tidak hilang.'),
      msg,
      tombolProses('Keluar dari Akun & Lanjut', msg, async () => {
        await api.sync().catch(() => {});
        await api.logout();
        ulang();
      }),
      h('button', { class: 'btn btn-biasa btn-lebar', onclick: () => go('/') }, 'Batal'));
  }
  if (s) {
    return layar(app, 'Masuk sebagai Siswa', () => go('/'),
      h('div', { class: 'siswa-tengah' }, h('div', { class: 'avatar' }, s.avatar), h('h2', {}, `Kamu ${s.name}?`), h('p', {}, `🏫 ${s.kelas}`)),
      msg,
      h('button', { class: 'btn btn-utama btn-lebar', onclick: () => go('/') }, 'Ya, ayo belajar! ▶️'),
      tombolProses('Bukan, ganti siswa', msg, async () => {
        await api.keluarSiswa();
        ulang();
      }, 'btn btn-biasa btn-lebar'));
  }
  if (!kode) return layarKode(app, '');

  layar(app, 'Masuk sebagai Siswa', () => go('/'), h('p', {}, 'Mencari kelas…'));
  const alamat = location.hash;
  try {
    const d = await api.cekKode(kode);
    if (location.hash !== alamat) return;
    if (d.jenis === 'siswa') layarMasuk(app, kode, d);
    else layarGabung(app, kode, d);
  } catch (e) {
    if (location.hash === alamat) layarKode(app, kode, e.message);
  }
}

function layarKode(app, kode, galat = '') {
  const input = h('input', { class: 'input input-kode', id: 'kode', maxlength: '12', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'Tulis kode', value: kode });
  const msg = h('p', { class: 'galat', 'aria-live': 'polite' }, galat);
  const lanjut = () => {
    const v = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!v) return (msg.textContent = 'Tulis kodenya dulu, ya.');
    sfx.tap();
    go('/gabung/' + v);
  };
  input.addEventListener('keydown', (e) => e.key === 'Enter' && lanjut());
  layar(app, 'Masuk sebagai Siswa', () => go('/'),
    h('label', { class: 'form-label', for: 'kode' }, 'Kode dari pendamping'),
    input,
    msg,
    h('button', { class: 'btn btn-utama btn-lebar', onclick: lanjut }, 'Lanjut ➡️'),
    h('p', { class: 'kecil' }, 'Baru pertama kali? Tulis Kode Kelas (6 huruf/angka). Sudah pernah bergabung? Tulis Kode Siswa milikmu (8 huruf/angka) supaya belajarmu berlanjut.'));
  baca(galat || 'Tulis kode dari pendampingmu, ya.');
}

function layarMasuk(app, kode, d) {
  const msg = h('p', { class: 'galat', 'aria-live': 'polite' });
  layar(app, 'Masuk sebagai Siswa', () => go('/gabung'),
    h('div', { class: 'siswa-tengah' }, h('div', { class: 'avatar' }, d.avatar), h('h2', {}, `Halo, ${d.name}!`), h('p', {}, `🏫 ${d.kelas}`)),
    msg,
    tombolProses('Ya, ini aku! ▶️', msg, async () => {
      await api.masukSiswa(kode);
      sfx.benar();
      go('/');
    }),
    h('button', { class: 'btn btn-biasa btn-lebar', onclick: () => go('/gabung') }, 'Bukan aku'));
  baca(`Halo, ${d.name}! Ini kamu?`);
}

function layarGabung(app, kode, d) {
  const kepala = [h('h2', {}, `🏫 ${d.name}`), h('p', { class: 'kecil' }, `Jenjang ${d.level} · Pendamping: ${d.pendamping.join(', ')}`)];
  if (!d.open) {
    return layar(app, 'Gabung Kelas', () => go('/gabung'), ...kepala,
      h('p', { class: 'peringatan' }, 'Kelas ini sedang tidak menerima siswa baru. Kalau sudah pernah bergabung, masuk dengan Kode Siswa.'),
      h('button', { class: 'btn btn-utama btn-lebar', onclick: () => go('/gabung') }, 'Masuk dengan Kode Siswa'));
  }
  const f = { avatar: AVATARS[0], mode: 'mandiri' };
  const nama = h('input', { class: 'input', id: 'nama', type: 'text', maxlength: '20', placeholder: 'Tulis nama', autocomplete: 'off' });
  const msg = h('p', { class: 'galat', 'aria-live': 'polite' });
  layar(app, 'Gabung Kelas', () => go('/gabung'), ...kepala,
    h('label', { class: 'form-label', for: 'nama' }, '1. Nama kamu'),
    nama,
    h('div', { class: 'form-label' }, '2. Pilih gambar'),
    avatarGrid(f.avatar, (a) => (f.avatar = a)),
    h('div', { class: 'form-label' }, '3. Cara belajar'),
    choiceGroup(MODES, f.mode, (v, it) => {
      f.mode = v;
      speak(it.say);
    }),
    msg,
    tombolProses('Gabung Kelas ✅', msg, async () => {
      const name = nama.value.trim();
      if (!name) {
        nama.focus();
        throw new Error('Tulis nama dulu, ya.');
      }
      await api.gabungKelas({ code: kode, name, ...f });
      sfx.benar();
      go('/akun-siswa');
    }),
    h('button', { class: 'tautan', onclick: () => go('/gabung') }, 'Sudah pernah bergabung? Masuk dengan Kode Siswa'));
  baca('Ayo gabung kelas! Tulis nama dan pilih gambarmu.');
}

/** Kartu siswa: nama, kelas, dan Kode Siswa untuk masuk lagi. */
export function renderAkunSiswa(app) {
  const s = store.student();
  const msg = h('p', { class: 'galat', 'aria-live': 'polite' });
  const keluar = tombolProses('Keluar', msg, async () => {
    await api.keluarSiswa();
    go('/');
  }, 'sembunyi');
  layar(app, 'Akun Siswa', () => go('/'),
    h('div', { class: 'siswa-tengah' }, h('div', { class: 'avatar' }, s.avatar), h('h2', {}, s.name), h('p', {}, `🏫 ${s.kelas} · ${s.level}`)),
    h('div', { class: 'form-label' }, '🔑 Kode Siswa'),
    h('div', { class: 'kode-besar' }, s.code),
    h('p', { class: 'kecil' }, 'Catat kode ini. Pakai kode ini untuk masuk lagi atau pindah perangkat. Jangan diberikan ke teman, ya! Kalau lupa, tanya pendampingmu.'),
    msg,
    h('button', { class: 'btn btn-utama btn-lebar', onclick: () => go('/belajar') }, 'Ayo Belajar! ▶️'),
    h('button', { class: 'btn btn-biasa btn-lebar', onclick: () => confirmBox('Mau keluar? Untuk masuk lagi, kamu perlu Kode Siswa.', () => keluar.click(), { yes: 'Ya, keluar', no: 'Tidak' }) }, '🚪 Keluar / Ganti Siswa'),
    h('button', { class: 'tautan', onclick: () => go('/panduan/siswa') }, '📘 Cara memakai aplikasi'),
    keluar);
}

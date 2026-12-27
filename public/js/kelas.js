// Panel guru, tab Kelas: kode & tautan kelas, pendamping, dan perkembangan setiap siswa.
import { MODULES, SUBJECTS, moduleById } from './content/index.js';
import * as store from './store.js';
import * as api from './api.js';
import { h, fill, download } from './util.js';
import { go, confirmBox, topbar, stars } from './ui.js';
import { fmtDate, pilihTab, rincianMapel, toCSV } from './guru.js';

let terbuka = null; // kelas yang sedang dibuka: { id, level }
const tautan = (jenis, kode) => `${location.origin}/#/${jenis}/${kode}`;

export function tabKelas(body, rerender) {
  if (terbuka?.level !== store.teacher().level) terbuka = null; // guru pindah jenjang
  return terbuka ? detailKelas(body, rerender) : daftarKelas(body, rerender);
}

/** Jalankan aksi ke server; galat ditulis di msg. */
async function coba(msg, aksi) {
  msg.textContent = '';
  try {
    await aksi();
  } catch (e) {
    if (e.status === 401) return go('/');
    msg.textContent = '❌ ' + e.message;
  }
}

const pesan = () => h('p', { class: 'galat', 'aria-live': 'polite' });

function tombolSalin(label, teks) {
  const btn = h('button', { class: 'btn-kecil', type: 'button' }, label);
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(teks);
      btn.textContent = '✔️ Tersalin';
    } catch {
      btn.textContent = 'Tekan lama pada teksnya untuk menyalin';
    }
    setTimeout(() => (btn.textContent = label), 2000);
  });
  return btn;
}
const tombolBagikan = (text, url) =>
  navigator.share
    ? h('button', { class: 'btn-kecil', type: 'button', onclick: () => navigator.share({ title: 'Si PINTAR', text, url }).catch(() => {}) }, '📤 Bagikan')
    : h('a', { class: 'btn-kecil tombol-tautan', href: `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, target: '_blank', rel: 'noopener' }, '📤 WhatsApp');

// ---------- Daftar kelas ----------
async function daftarKelas(body, rerender) {
  const buka = ({ id, level }) => {
    store.setJenjang(level); // undangan bisa untuk kelas di jenjang lain
    terbuka = { id, level };
    rerender();
  };
  const isian = (placeholder, label, aksi, attrs = {}) => {
    const input = h('input', { class: 'input', placeholder, 'aria-label': placeholder, autocomplete: 'off', ...attrs });
    const msg = pesan();
    const btn = h('button', { class: 'btn btn-utama', type: 'submit' }, label);
    const form = h('form', {}, h('div', { class: 'grup-kecil' }, input, btn), msg);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (btn.disabled) return;
      btn.disabled = true;
      await coba(msg, async () => buka(await aksi(input.value.trim())));
      btn.disabled = false;
    });
    return form;
  };
  const list = h('div', { class: 'guru-isi' }, h('p', { class: 'kecil' }, 'Memuat kelas…'));
  body.append(
    list,
    h('section', { class: 'kartu-guru' }, h('h2', {}, '➕ Buat Kelas Baru'),
      h('p', { class: 'kecil' }, `Kelas ini akan dibuat di jenjang ${store.teacher().level}. Setelah dibuat, bagikan kodenya ke siswa.`),
      isian('Nama kelas, misalnya Kelas 4A', 'Buat Kelas', api.kelas.buat, { maxlength: '60' })),
    h('section', { class: 'kartu-guru' }, h('h2', {}, '🤝 Gabung sebagai Pendamping'),
      h('p', { class: 'kecil' }, 'Punya Kode Pendamping dari rekan? Masukkan di sini untuk ikut mengelola kelasnya.'),
      isian('Kode Pendamping', 'Gabung', api.kelas.gabung, { maxlength: '20', autocapitalize: 'characters' }))
  );
  try {
    const level = store.teacher().level;
    const kelas = (await api.kelas.daftar()).kelas.filter((k) => k.level === level);
    fill(
      list,
      kelas.length
        ? kelas.map((k) =>
            h('button', { class: 'kartu-kelas', onclick: () => buka(k) },
              h('span', { class: 'kelas-ikon', 'aria-hidden': 'true' }, '🏫'),
              h('span', {}, h('b', {}, k.name), h('small', {}, `${k.siswa} siswa · ${k.pendamping} pendamping · ${k.pemilik ? 'Kelas Anda' : 'Anda ikut mendampingi'}`)),
              h('span', { class: 'kode-kecil' }, k.code)))
        : h('p', { class: 'kosong' }, `Belum ada kelas di jenjang ${level}. Buat kelas, lalu bagikan kodenya supaya siswa bisa belajar dari perangkat masing-masing.`)
    );
  } catch (e) {
    if (e.status === 401) return go('/');
    fill(list, h('p', { class: 'peringatan' }, e.message));
  }
}

// ---------- Satu kelas ----------
async function detailKelas(body, rerender) {
  const { id } = terbuka;
  const kembali = () => {
    terbuka = null;
    rerender();
  };
  const tombolKembali = h('div', { class: 'grup-kecil' }, h('button', { class: 'btn-kecil', onclick: kembali }, '⬅️ Semua Kelas'), h('button', { class: 'btn-kecil', onclick: rerender }, '🔄 Segarkan'));
  body.append(tombolKembali, h('p', { class: 'kecil' }, 'Memuat kelas…'));
  let d;
  try {
    await api.sync().catch(() => {}); // siswa di perangkat ini ikut terkirim, supaya bisa ditambahkan
    d = await api.kelas.buka(id);
  } catch (e) {
    if (e.status === 401) return go('/');
    if (e.status === 404) terbuka = null;
    if (body.isConnected) fill(body, tombolKembali, h('p', { class: 'peringatan' }, e.message));
    return;
  }
  if (!body.isConnected) return;
  const { kelas: k } = d;
  const msg = pesan();
  const lakukan = (aksi, lalu = rerender) => coba(msg, async () => (await aksi(), lalu()));
  const tanya = (teks, yes, aksi, lalu) => confirmBox(teks, () => lakukan(aksi, lalu), { yes, no: 'Batal' });

  fill(
    body,
    tombolKembali,
    h('h2', { class: 'judul-jenjang' }, `🏫 ${k.name} · ${k.level}`),
    msg,
    bagianKode(k, id, lakukan, tanya),
    ringkasan(d),
    h('div', { class: 'grup-kecil' }, h('h2', { class: 'judul-jenjang' }, '👥 Perkembangan Siswa')),
    d.siswa.length
      ? d.siswa.map((s) => kartuSiswa(s, d, id, tanya))
      : h('p', { class: 'kosong' }, 'Belum ada siswa. Bagikan kode atau tautan kelas di atas.'),
    d.siswa.length
      ? h('button', {
          class: 'btn btn-biasa',
          onclick: () =>
            coba(msg, async () => {
              const { results } = await api.kelas.riwayat(id);
              if (!results.length) throw new Error('Belum ada riwayat belajar.');
              download(`sipintar-kelas-${k.name.replace(/[^\p{L}\p{N}]+/gu, '-')}-${new Date().toISOString().slice(0, 10)}.csv`, toCSV(results.reverse(), d.siswa), 'text/csv;charset=utf-8');
            }),
        }, '⬇️ Unduh Riwayat Kelas (CSV)')
      : null,
    bagianTambah(d, id, lakukan),
    bagianPendamping(d, id, tanya, kembali),
    bagianAtur(k, id, lakukan, tanya, kembali)
  );
}

function bagianKode(k, id, lakukan, tanya) {
  const url = tautan('gabung', k.code);
  const buka = h('input', { type: 'checkbox', checked: k.open });
  buka.addEventListener('change', () => lakukan(() => api.kelas.ubah(id, { open: buka.checked })));
  return h('section', { class: 'kartu-guru' },
    h('h2', {}, '🔑 Kode Kelas untuk Siswa'),
    h('div', { class: 'kode-besar' }, k.code),
    h('p', { class: 'tautan-kelas' }, url),
    h('div', { class: 'grup-kecil' },
      tombolSalin('📋 Salin Kode', k.code),
      tombolSalin('🔗 Salin Tautan', url),
      tombolBagikan(`Ayo belajar di kelas ${k.name}! Kode kelas: ${k.code}`, url),
      h('button', { class: 'btn-kecil', onclick: () => tanya('Ganti Kode Kelas? Kode dan tautan lama tidak bisa dipakai lagi. Siswa yang sudah bergabung tidak terpengaruh.', 'Ganti', () => api.kelas.gantiKode(id, 'siswa')) }, '♻️ Ganti Kode')),
    h('label', { class: 'saklar' }, buka, h('span', {}, h('b', {}, 'Terima siswa baru'), h('small', {}, 'Matikan setelah semua siswa bergabung'))));
}

const persen = (benar, total) => (total ? Math.round((benar / total) * 100) + '%' : '–');

function ringkasan(d) {
  const pekan = new Date(Date.now() - 7 * 864e5).toISOString();
  const aktif = new Set(d.progress.filter((p) => p.at > pekan).map((p) => p.pid)).size;
  const jumlah = (key) => d.progress.reduce((a, p) => a + (p[key] || 0), 0);
  const kotak = (angka, label) => h('div', {}, h('b', {}, String(angka)), h('span', { class: 'kecil' }, label));
  return h('div', { class: 'ringkas' },
    kotak(d.siswa.length, 'siswa'),
    kotak(aktif, 'aktif 7 hari terakhir'),
    kotak(d.progress.length, 'level diselesaikan'),
    kotak(persen(jumlah('correct'), jumlah('total')), 'benar pada percobaan pertama'));
}

// ---------- Kartu satu siswa ----------
function kartuSiswa(s, d, id, tanya) {
  const total = MODULES.filter((m) => m.level === s.level || m.level === '*').length;
  const pr = d.progress.filter((p) => p.pid === s.id);
  const akhir = pr.reduce((a, p) => (p.at > a ? p.at : a), '');
  const jumlah = (key) => pr.reduce((a, p) => a + (p[key] || 0), 0);
  const isi = h('div', { class: 'guru-isi' });
  const url = tautan('gabung', s.code);
  const kartu = h('details', { class: 'kartu-guru siswa-kelas' },
    h('summary', {},
      h('span', { class: 'avatar', 'aria-hidden': 'true' }, s.avatar || '🙂'),
      h('span', { class: 'siapa' }, s.name, h('small', {}, akhir ? `Terakhir belajar ${fmtDate(akhir)}` : 'Belum mulai belajar')),
      h('span', { class: 'capaian' }, h('span', { class: 'bar' }, h('i', { style: `width:${(pr.length / total) * 100}%` })), `${pr.length}/${total} level · benar ${persen(jumlah('correct'), jumlah('total'))}`)),
    isi);
  let dimuat = false;
  kartu.addEventListener('toggle', async () => {
    if (!kartu.open || dimuat) return;
    dimuat = true;
    fill(isi, h('p', { class: 'kecil' }, 'Memuat riwayat…'));
    let results;
    try {
      ({ results } = await api.kelas.siswa(id, s.id));
    } catch (e) {
      if (e.status === 401) return go('/');
      dimuat = false;
      return fill(isi, h('p', { class: 'peringatan' }, `${e.message} Tutup lalu buka lagi untuk mencoba ulang.`));
    }
    fill(
      isi,
      h('div', {}, rincianMapel(s.level, results), riwayat(results)),
      h('p', { class: 'kecil' }, 'Kode Siswa: ', h('span', { class: 'kode-kecil' }, s.code), ' · untuk masuk dari perangkat lain. Berikan hanya kepada siswa ini.', s.viaKode ? null : ` Siswa dari akun ${s.pemilik}.`),
      h('div', { class: 'grup-kecil' },
        tombolSalin('📋 Salin Kode Siswa', s.code),
        tombolSalin('🔗 Salin Tautan Siswa', url),
        h('button', { class: 'btn-kecil', onclick: () => tanya(`Ganti Kode Siswa ${s.name}? Kode lama mati dan ${s.name} harus masuk lagi di perangkatnya.`, 'Ganti', () => api.kelas.gantiKodeSiswa(id, s.id)) }, '♻️ Ganti Kode'),
        h('button', {
          class: 'btn-kecil bahaya',
          onclick: () =>
            s.viaKode
              ? tanya(`Hapus ${s.name} dari kelas? Semua hasil belajarnya ikut terhapus dan tidak bisa dikembalikan.`, 'Hapus', () => api.kelas.keluarkanSiswa(id, s.id))
              : tanya(`Lepas ${s.name} dari kelas? Hasil belajarnya tetap ada di akun ${s.pemilik}.`, 'Lepas', () => api.kelas.keluarkanSiswa(id, s.id)),
        }, s.viaKode ? '🗑️ Hapus Siswa' : '↩️ Lepas dari Kelas'))
    );
  });
  return kartu;
}

function riwayat(results) {
  const TAMPIL = 50;
  return h('details', { class: 'mapel-guru' },
    h('summary', {}, h('span', {}, '🕘 Riwayat Belajar'), h('span', { class: 'kecil' }, `${results.length} sesi`)),
    results.length
      ? h('div', { class: 'tabel-wrap' },
          h('table', { class: 'tabel' },
            h('thead', {}, h('tr', {}, ['Waktu', 'Materi', 'Hasil kuis', 'Bintang', 'Lama'].map((t) => h('th', {}, t)))),
            h('tbody', {}, results.slice(0, TAMPIL).map((r) => {
              const m = moduleById(r.mid);
              return h('tr', {},
                h('td', {}, fmtDate(r.at)),
                h('td', {}, m ? `${SUBJECTS[m.subject].icon} Lv ${m.no} ${m.title}` : r.mid),
                h('td', {}, r.total ? `${r.correct}/${r.total} (${persen(r.correct, r.total)})` : '✔️'),
                h('td', {}, stars(r.stars)),
                h('td', {}, r.seconds >= 60 ? `${Math.round(r.seconds / 60)} menit` : `${r.seconds} detik`));
            }))))
      : h('p', { class: 'kecil' }, 'Belum ada riwayat.'),
    results.length > TAMPIL ? h('p', { class: 'kecil' }, `Menampilkan ${TAMPIL} sesi terbaru. Riwayat lengkap ada di unduhan CSV.`) : null);
}

// ---------- Siswa yang sudah ada di akun ----------
function bagianTambah(d, id, lakukan) {
  if (!d.bisaDitambah.length) return null;
  const pilih = d.bisaDitambah.map((s) => ({ s, cb: h('input', { type: 'checkbox' }) }));
  return h('details', { class: 'kartu-guru' },
    h('summary', {}, `➕ Tambahkan siswa dari akun Anda (${d.bisaDitambah.length})`),
    h('p', { class: 'kecil' }, 'Hasil belajarnya ikut dan bisa dilihat semua pendamping kelas ini. Setiap siswa mendapat Kode Siswa untuk masuk dari perangkatnya sendiri.'),
    pilih.map(({ s, cb }) => h('label', { class: 'saklar' }, cb, h('span', {}, `${s.avatar || '🙂'} ${s.name}`))),
    h('button', {
      class: 'btn btn-utama',
      onclick: () => {
        const ids = pilih.filter((x) => x.cb.checked).map((x) => x.s.id);
        if (ids.length) lakukan(() => api.kelas.tambahSiswa(id, ids));
      },
    }, 'Tambahkan ke Kelas'));
}

// ---------- Pendamping ----------
function bagianPendamping(d, id, tanya, kembali) {
  const { kelas: k } = d;
  const aku = store.teacher().id;
  const url = tautan('pendamping', k.staffCode);
  return h('section', { class: 'kartu-guru' },
    h('h2', {}, `🧑‍🏫 Pendamping (${d.pendamping.length})`),
    d.pendamping.map((p) =>
      h('div', { class: 'baris-orang' },
        h('span', {}, h('b', {}, p.name), p.id === aku ? ' (Anda)' : '', h('span', { class: 'kecil' }, `${p.school ? ' · ' + p.school : ''}${p.pemilik ? ' · Pembuat kelas' : ''}`)),
        p.pemilik || (!k.pemilik && p.id !== aku)
          ? null
          : h('button', {
              class: 'btn-kecil bahaya',
              onclick: () =>
                p.id === aku
                  ? tanya('Keluar dari kelas ini? Siswa dari akun Anda ikut dilepas dari kelas.', 'Keluar', () => api.kelas.keluarkanPendamping(id, p.id), kembali)
                  : tanya(`Keluarkan ${p.name} dari kelas? Siswa dari akunnya ikut dilepas. Kode Pendamping sebaiknya diganti juga.`, 'Keluarkan', () => api.kelas.keluarkanPendamping(id, p.id)),
            }, p.id === aku ? 'Keluar dari Kelas' : 'Keluarkan'))),
    h('div', { class: 'form-label' }, 'Undang pendamping lain'),
    h('p', { class: 'kecil' }, `Pendamping bisa melihat dan mengelola semua siswa di kelas ini, jadi jangan bagikan kode ini ke siswa. Akun guru dari jenjang mana pun bisa bergabung.`),
    h('div', {}, 'Kode Pendamping: ', h('span', { class: 'kode-kecil' }, k.staffCode)),
    h('div', { class: 'grup-kecil' },
      tombolSalin('📋 Salin Kode', k.staffCode),
      tombolSalin('🔗 Salin Undangan', url),
      tombolBagikan(`Undangan menjadi pendamping kelas ${k.name} di Si PINTAR.`, url),
      k.pemilik ? h('button', { class: 'btn-kecil', onclick: () => tanya('Ganti Kode Pendamping? Undangan lama tidak bisa dipakai lagi.', 'Ganti', () => api.kelas.gantiKode(id, 'pendamping')) }, '♻️ Ganti Kode') : null));
}

// ---------- Pengaturan kelas ----------
function bagianAtur(k, id, lakukan, tanya, kembali) {
  const nama = h('input', { class: 'input', value: k.name, maxlength: '60', 'aria-label': 'Nama kelas' });
  return h('details', { class: 'kartu-guru' },
    h('summary', {}, '⚙️ Pengaturan Kelas'),
    h('div', { class: 'grup-kecil' }, nama, h('button', { class: 'btn btn-biasa', onclick: () => lakukan(() => api.kelas.ubah(id, { name: nama.value })) }, 'Simpan Nama')),
    k.pemilik
      ? h('button', { class: 'btn btn-bahaya', onclick: () => tanya(`Hapus kelas ${k.name}? Siswa yang bergabung lewat kode beserta hasil belajarnya ikut terhapus dan tidak bisa dikembalikan.`, 'Hapus', () => api.kelas.hapus(id), kembali) }, '🗑️ Hapus Kelas')
      : null);
}

// ---------- Undangan pendamping: #/pendamping/KODE ----------
export function renderPendamping(app, kode) {
  const t = store.teacher();
  const msg = pesan();
  const btn = h('button', { class: 'btn btn-utama btn-lebar' }, 'Gabung sebagai Pendamping');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    await coba(msg, async () => {
      const k = await api.kelas.gabung(kode || '');
      store.setJenjang(k.level);
      terbuka = { id: k.id, level: k.level };
      pilihTab('kelas');
      go('/guru');
    });
    btn.disabled = false;
  });
  fill(app, h('main', { class: 'layar' }, topbar({ back: () => go('/'), title: 'Undangan Pendamping' }),
    h('div', { class: 'form kartu-form' },
      h('h2', {}, 'Ikut mendampingi kelas?'),
      h('p', {}, 'Anda masuk sebagai ', h('b', {}, t.name), `. Setelah bergabung, Anda bisa memantau dan mengelola semua siswa di kelas ini.`),
      msg,
      btn,
      h('button', { class: 'btn btn-biasa btn-lebar', onclick: () => go('/') }, 'Nanti saja'))));
}

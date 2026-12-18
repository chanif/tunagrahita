// Panel guru / pendamping: kemajuan siswa, pengaturan, peta materi, dan data.
import { LEVELS, SUBJECTS, MODULES, moduleById, modulesFor } from './content.js';
import * as store from './store.js';
import { h, fill, download } from './util.js';
import { speak, indoVoice, speechAvailable } from './speech.js';
import { ACTIVITY_NAMES } from './activities.js';
import { AVATARS, MODES, HELP, go, confirmBox, topbar, stars } from './ui.js';

let unlocked = false; // terbuka sampai halaman dimuat ulang
let tab = 'siswa';

const TABS = [
  ['siswa', '👥 Siswa'],
  ['pengaturan', '⚙️ Pengaturan'],
  ['materi', '🗺️ Peta Materi'],
  ['data', '💾 Data'],
];

const helpLabel = (v) => HELP.find((x) => x.value === v)?.label || v;
const fmtDate = (iso) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export function renderGuru(app) {
  if (!unlocked) return pinScreen(app);
  const body = h('div', { class: 'guru-isi' });
  const tabsEl = h(
    'nav',
    { class: 'tab', role: 'tablist' },
    TABS.map(([key, label]) =>
      h('button', { role: 'tab', 'aria-selected': String(tab === key), onclick: () => ((tab = key), renderGuru(app)) }, label)
    )
  );
  fill(app, 
    h('main', { class: 'layar guru' }, topbar({ back: () => go('/'), title: 'Panel Guru' }), tabsEl, body)
  );
  ({ siswa: tabSiswa, pengaturan: tabPengaturan, materi: tabMateri, data: tabData })[tab](body, () => renderGuru(app));
}

// ---------- PIN ----------
function pinScreen(app) {
  const input = h('input', { class: 'input pin', type: 'password', inputmode: 'numeric', maxlength: '6', autocomplete: 'off', 'aria-label': 'PIN' });
  const err = h('p', { class: 'galat', 'aria-live': 'polite' });
  const submit = () => {
    if (input.value === store.settings().pin) {
      unlocked = true;
      renderGuru(app);
    } else {
      err.textContent = 'PIN salah.';
      input.value = '';
      input.focus();
    }
  };
  input.addEventListener('keydown', (e) => e.key === 'Enter' && submit());
  fill(app, 
    h(
      'main',
      { class: 'layar' },
      topbar({ back: () => go('/'), title: 'Panel Guru' }),
      h(
        'div',
        { class: 'form sempit' },
        h('p', {}, 'Halaman ini untuk guru atau pendamping. Masukkan PIN:'),
        input,
        err,
        store.settings().pin === '1234' ? h('p', { class: 'kecil' }, 'PIN awal: 1234. Segera ganti di tab Pengaturan.') : null,
        h('button', { class: 'btn btn-utama btn-lebar', onclick: submit }, 'Masuk')
      )
    )
  );
  input.focus();
}

// ---------- Tab: Siswa ----------
function tabSiswa(body, rerender) {
  const list = store.profiles();
  if (!list.length) {
    body.append(h('p', { class: 'kosong' }, 'Belum ada siswa. Tambahkan dari halaman awal.'));
    return;
  }
  for (const p of list) {
    const mods = modulesFor(p.level);
    const log = store.sessions(p.id);
    const lastOf = (mid) => [...log].reverse().find((l) => l.mid === mid);
    const done = mods.filter((m) => store.progressOf(p.id, m.id)).length;

    const table = h(
      'div',
      { class: 'tabel-wrap' },
      h(
        'table',
        { class: 'tabel' },
        h('thead', {}, h('tr', {}, ['Materi', 'Bintang', 'Main', 'Terakhir: benar', 'Bantuan terakhir'].map((t) => h('th', {}, t)))),
        h(
          'tbody',
          {},
          mods.map((m) => {
            const pr = store.progressOf(p.id, m.id);
            const last = lastOf(m.id);
            return h(
              'tr',
              {},
              h('td', {}, `${SUBJECTS[m.subject].icon} ${m.title}`),
              h('td', {}, pr ? stars(pr.best) : '–'),
              h('td', {}, pr ? String(pr.plays) : '0'),
              h('td', {}, last && last.total ? `${last.correct}/${last.total} (${Math.round((last.correct / last.total) * 100)}%)` : '–'),
              h('td', {}, last?.help ? last.help.split(' | ').map(helpLabel).join(', ') : last ? '(mode mandiri)' : '–')
            );
          })
        )
      )
    );

    body.append(
      h(
        'section',
        { class: 'kartu-guru' },
        h(
          'div',
          { class: 'kartu-guru-kepala' },
          h('span', { class: 'avatar' }, p.avatar),
          h('div', {}, h('b', {}, p.name), h('div', { class: 'kecil' }, `${LEVELS[p.level].full} · ${MODES.find((x) => x.value === p.mode).label} · ${done}/${mods.length} materi selesai`)),
          h(
            'div',
            { class: 'aksi' },
            h('button', { class: 'btn-kecil', onclick: () => editProfile(p, body, rerender) }, '✏️ Ubah'),
            h(
              'button',
              { class: 'btn-kecil bahaya', onclick: () => confirmBox(`Hapus ${p.name} beserta semua datanya?`, () => (store.deleteProfile(p.id), rerender()), { yes: 'Hapus', no: 'Batal' }) },
              '🗑️ Hapus'
            )
          )
        ),
        table
      )
    );
  }
}

function editProfile(p, body, rerender) {
  const name = h('input', { class: 'input', value: p.name, maxlength: '20' });
  const sel = (opts, cur) => h('select', { class: 'input' }, opts.map(([v, l]) => h('option', { value: v, selected: v === cur }, l)));
  const avatar = sel(AVATARS.map((a) => [a, a]), p.avatar);
  const level = sel(Object.entries(LEVELS).map(([v, l]) => [v, l.full]), p.level);
  const mode = sel(MODES.map((m) => [m.value, m.label]), p.mode);
  fill(body, 
    h(
      'div',
      { class: 'form' },
      h('h2', {}, `Ubah profil ${p.name}`),
      h('label', { class: 'form-label' }, 'Nama', name),
      h('label', { class: 'form-label' }, 'Gambar', avatar),
      h('label', { class: 'form-label' }, 'Jenjang', level),
      h('label', { class: 'form-label' }, 'Cara belajar', mode),
      h(
        'div',
        { class: 'navigasi' },
        h('button', { class: 'btn btn-biasa', onclick: rerender }, 'Batal'),
        h(
          'button',
          {
            class: 'btn btn-utama',
            onclick: () => {
              store.updateProfile(p.id, { name: name.value.trim() || p.name, avatar: avatar.value, level: level.value, mode: mode.value });
              rerender();
            },
          },
          'Simpan'
        )
      )
    )
  );
}

// ---------- Tab: Pengaturan ----------
function tabPengaturan(body, rerender) {
  const s = store.settings();
  const v = indoVoice();

  const rate = h('input', { type: 'range', min: '0.6', max: '1.3', step: '0.1', value: String(s.rate) });
  const rateVal = h('b', {}, String(s.rate));
  rate.addEventListener('input', () => {
    rateVal.textContent = rate.value;
    store.setSetting('rate', Number(rate.value));
  });

  const toggle = (key, label, desc) => {
    const cb = h('input', { type: 'checkbox', checked: !!s[key] });
    cb.addEventListener('change', () => store.setSetting(key, cb.checked));
    return h('label', { class: 'saklar' }, cb, h('span', {}, h('b', {}, label), desc ? h('small', {}, desc) : null));
  };

  const pinIn = h('input', { class: 'input', type: 'password', inputmode: 'numeric', maxlength: '6', placeholder: 'PIN baru (4–6 angka)' });
  const pinMsg = h('p', { class: 'kecil', 'aria-live': 'polite' });

  body.append(
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '🔊 Suara'),
      !speechAvailable()
        ? h('p', { class: 'galat' }, 'Browser ini tidak mendukung suara. Gunakan Google Chrome versi terbaru.')
        : v
        ? h('p', {}, `Suara Bahasa Indonesia: `, h('b', {}, v.name))
        : h(
            'div',
            { class: 'peringatan' },
            h('b', {}, 'Suara Bahasa Indonesia belum ditemukan.'),
            h('p', {}, 'Android: pasang/aktifkan "Speech Services by Google" dan unduh suara Indonesia. Windows: Pengaturan → Waktu & Bahasa → Ucapan → tambahkan Bahasa Indonesia. iPhone/iPad: Pengaturan → Aksesibilitas → Konten Lisan → Suara → Indonesia.')
          ),
      h('label', { class: 'form-label' }, 'Kecepatan suara: ', rateVal, rate),
      h('button', { class: 'btn btn-biasa', onclick: () => speak('Halo! Ayo kita belajar bersama.') }, '▶️ Coba suara'),
      toggle('autoRead', 'Bacakan otomatis', 'Instruksi dibacakan setiap layar muncul'),
      toggle('sound', 'Efek suara', 'Bunyi saat menjawab benar / mencoba lagi')
    ),
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '👁️ Tampilan'),
      h('div', { class: 'form-label' }, 'Ukuran tulisan'),
      h(
        'div',
        { class: 'grup-kecil' },
        [
          [1, 'Normal'],
          [1.15, 'Besar'],
          [1.3, 'Sangat besar'],
        ].map(([val, l]) =>
          h('button', { class: 'btn-kecil', 'aria-pressed': String(s.scale === val), onclick: () => (store.setSetting('scale', val), rerender()) }, l)
        )
      ),
      toggle('reduceMotion', 'Kurangi animasi', 'Untuk siswa yang mudah terdistraksi oleh gerakan')
    ),
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '🔐 Ganti PIN'),
      pinIn,
      h(
        'button',
        {
          class: 'btn btn-biasa',
          onclick: () => {
            if (!/^\d{4,6}$/.test(pinIn.value)) return (pinMsg.textContent = 'PIN harus 4–6 angka.');
            store.setSetting('pin', pinIn.value);
            pinIn.value = '';
            pinMsg.textContent = '✔️ PIN tersimpan.';
          },
        },
        'Simpan PIN'
      ),
      pinMsg
    )
  );
}

// ---------- Tab: Peta Materi ----------
function tabMateri(body) {
  body.append(
    h('p', { class: 'kecil' }, `${MODULES.length} materi. Setiap aktivitas memakai prinsip errorless learning: pilihan yang belum tepat diredupkan dan petunjuk muncul setelah 2 kali mencoba.`)
  );
  for (const [lv, l] of Object.entries(LEVELS)) {
    body.append(h('h2', { class: 'judul-jenjang' }, `${l.icon} ${l.full}`));
    for (const [sk, s] of Object.entries(SUBJECTS)) {
      for (const m of modulesFor(lv, sk)) {
        body.append(
          h(
            'details',
            { class: 'kartu-guru' },
            h('summary', {}, `${s.icon} ${s.name} — ${m.icon} ${m.title}`),
            h('p', {}, h('b', {}, 'Tujuan: '), m.goal),
            h(
              'ol',
              {},
              m.activities.map((a) => h('li', {}, h('b', {}, a.title), ` (${ACTIVITY_NAMES[a.type]})`, a.guide ? h('div', { class: 'kecil' }, a.guide) : null))
            ),
            h('button', { class: 'btn-kecil', onclick: () => go('/modul/' + m.id) }, '▶️ Coba materi ini')
          )
        );
      }
    }
  }
}

// ---------- Tab: Data ----------
function toCSV() {
  const head = ['Tanggal', 'Nama', 'Jenjang', 'Mapel', 'Materi', 'Mode', 'Benar percobaan pertama', 'Jumlah soal', 'Persentase', 'Jumlah mencoba lagi', 'Bintang', 'Bantuan', 'Durasi (detik)'];
  const rows = store.sessions().map((l) => {
    const p = store.profileById(l.pid);
    const m = moduleById(l.mid);
    return [
      fmtDate(l.at),
      p?.name || '',
      l.level,
      m ? SUBJECTS[m.subject].name : '',
      m?.title || l.mid,
      l.mode,
      l.correct,
      l.total,
      l.total ? Math.round((l.correct / l.total) * 100) + '%' : '',
      l.wrong,
      l.stars,
      (l.help || '').split(' | ').filter(Boolean).map(helpLabel).join(', '),
      l.seconds,
    ];
  });
  // Pemisah ";" dan BOM agar langsung rapi saat dibuka di Excel berbahasa Indonesia.
  const esc = (c) => `"${String(c ?? '').replace(/"/g, '""')}"`;
  return '\uFEFF' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\r\n');
}

function tabData(body, rerender) {
  const n = store.sessions().length;
  const today = new Date().toISOString().slice(0, 10);
  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', class: 'sembunyi' });
  const msg = h('p', { class: 'kecil', 'aria-live': 'polite' });

  fileIn.addEventListener('change', async () => {
    const f = fileIn.files[0];
    if (!f) return;
    try {
      store.importData(JSON.parse(await f.text()));
      msg.textContent = '✔️ Data berhasil dipulihkan.';
      setTimeout(rerender, 800);
    } catch (e) {
      msg.textContent = '❌ ' + (e.message || 'Berkas tidak dapat dibaca.');
    }
  });

  body.append(
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '📊 Riwayat Belajar'),
      h('p', {}, `${n} sesi tercatat di perangkat ini. Unduh sebagai CSV untuk diolah di Excel / Google Sheets (misalnya untuk data pre-test dan post-test).`),
      h('button', { class: 'btn btn-utama', disabled: !n, onclick: () => download(`riwayat-belajar-${today}.csv`, toCSV(), 'text/csv;charset=utf-8') }, '⬇️ Unduh CSV')
    ),
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '💾 Cadangan & Pindah Perangkat'),
      h('p', {}, 'Data tersimpan di browser perangkat ini. Simpan cadangan untuk dipindah ke perangkat lain.'),
      h(
        'div',
        { class: 'grup-kecil' },
        h('button', { class: 'btn btn-biasa', onclick: () => download(`cadangan-mpi-${today}.json`, JSON.stringify(store.exportData(), null, 2), 'application/json') }, '⬇️ Simpan Cadangan'),
        h('button', { class: 'btn btn-biasa', onclick: () => fileIn.click() }, '⬆️ Pulihkan Cadangan')
      ),
      fileIn,
      msg
    ),
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '⚠️ Hapus Semua Data'),
      h('p', {}, 'Menghapus semua siswa dan riwayat belajar di perangkat ini. Pengaturan dan PIN tetap.'),
      h(
        'button',
        { class: 'btn btn-bahaya', onclick: () => confirmBox('Yakin menghapus SEMUA data siswa?', () => (store.resetAll(), rerender()), { yes: 'Hapus semua', no: 'Batal' }) },
        '🗑️ Hapus Semua'
      )
    )
  );
}

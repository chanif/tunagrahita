// Panel guru: wajib masuk dengan akun (Cloudflare D1).
import { LEVELS, SUBJECTS, MODULES, moduleById, modulesFor } from './content/index.js';
import * as store from './store.js';
import * as api from './api.js';
import { h, fill, download } from './util.js';
import { speak, indoVoices, currentVoice, speechAvailable, refreshVoice } from './speech.js';
import { ACTIVITY_NAMES } from './activities.js';
import { tabKelas } from './kelas.js';
import { MODES, HELP, go, confirmBox, topbar, stars, brand, choiceGroup, pilihJenjang } from './ui.js';

let tab = 'siswa';
let verified = false;

const TABS = [
  ['siswa', '👥 Siswa'],
  ['kelas', '🏫 Kelas'],
  ['pengaturan', '⚙️ Pengaturan'],
  ['materi', '🗺️ Peta Materi'],
  ['data', '💾 Data'],
  ['akun', '🧑‍🏫 Akun'],
];

const helpLabel = (v) => HELP.find((x) => x.value === v)?.label || v;
export const fmtDate = (iso) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const pilihTab = (key) => (tab = key);

export function renderGuru(app) {
  const t = store.teacher();
  if (!t) return go('/');
  if (!verified) {
    verified = true;
    api.me().catch((e) => {
      if (e.status === 401) go('/');
    });
  }
  const body = h('div', { class: 'guru-isi' });
  const tabsEl = h(
    'nav',
    { class: 'tab', role: 'tablist' },
    TABS.map(([key, label]) => h('button', { role: 'tab', 'aria-selected': String(tab === key), onclick: () => ((tab = key), renderGuru(app)) }, label))
  );
  fill(app, h('main', { class: 'layar guru' }, topbar({ back: () => go('/'), title: 'Panel Guru', right: h('button', { class: 'btn-ikon', 'aria-label': 'Panduan penggunaan', title: 'Panduan penggunaan', onclick: () => go('/panduan/pendamping') }, '📘') }), h('p', { class: 'sapa-guru' }, `Halo, ${t.name}${t.school ? ' · ' + t.school : ''}`), pilihJenjang(() => renderGuru(app)), tabsEl, body));
  ({ siswa: tabSiswa, kelas: tabKelas, pengaturan: tabPengaturan, materi: tabMateri, data: tabData, akun: tabAkun })[tab](body, () => renderGuru(app));
}

const pilihanJenjang = () => Object.entries(LEVELS).map(([value, l]) => ({ value, icon: l.icon, label: l.label, desc: l.full }));

/** Setelah masuk: kirim data perangkat ini, lalu pulihkan siswa & kuis dari server. */
async function pulihkan() {
  await api.pull().catch(() => {});
}

/** Akun lama yang dibuat sebelum ada jenjang: pilih jenjang awal satu kali. */
export function renderPilihJenjang(app, selesai) {
  let level = null;
  const msg = h('p', { class: 'galat', 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn btn-utama btn-lebar' }, 'Simpan Jenjang');
  btn.addEventListener('click', async () => {
    if (!level) return (msg.textContent = 'Pilih jenjang dulu.');
    btn.disabled = true;
    try {
      await api.chooseLevel(level);
      await pulihkan();
      selesai();
    } catch (e) {
      if (e.status === 401) return selesai();
      msg.textContent = e.message;
      btn.disabled = false;
    }
  });
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      h('div', { class: 'hero' }, brand({ small: true })),
      h(
        'div',
        { class: 'form kartu-form' },
        h('h2', {}, 'Pilih jenjang awal'),
        h('p', {}, 'Jenjang ini dibuka pertama kali. Setelah itu Anda bisa pindah ke SD, SMP, atau SMA kapan saja.'),
        choiceGroup(pilihanJenjang(), null, (v) => (level = v)),
        msg,
        btn,
        h('button', { class: 'tautan', onclick: async () => { await api.logout().catch(() => {}); selesai(); } }, 'Keluar dari akun')
      )
    )
  );
}

// ---------- Masuk / Daftar ----------
export function renderAuth(app, selesai, mode = store.form('daftar').buka ? 'daftar' : 'masuk') {
  const daftar = mode === 'daftar';
  // Isian pendaftaran disimpan otomatis di perangkat (kecuali kata sandi).
  const isian = daftar ? store.form('daftar') : {};
  const field = (label, attrs) => {
    const input = h('input', { class: 'input', ...attrs });
    return [h('label', { class: 'form-label' }, label, input), input];
  };
  const [fName, name] = field('Nama guru / pendamping', { type: 'text', maxlength: '60', autocomplete: 'name', value: isian.name });
  const [fSchool, school] = field('Nama sekolah (boleh dikosongkan)', { type: 'text', maxlength: '100', autocomplete: 'organization', value: isian.school });
  const [fEmail, email] = field('Email', { type: 'email', maxlength: '120', autocomplete: 'email', inputmode: 'email', value: isian.email });
  const [fPass, pass] = field('Kata sandi' + (daftar ? ' (minimal 8 karakter)' : ''), { type: 'password', autocomplete: daftar ? 'new-password' : 'current-password' });
  const [fPass2, pass2] = field('Ulangi kata sandi', { type: 'password', autocomplete: 'new-password' });
  let level = isian.level || null;
  const catat = () => daftar && store.setForm('daftar', { buka: true, name: name.value, school: school.value, email: email.value, level });
  const msg = h('p', { class: 'galat', 'aria-live': 'polite' });
  const btn = h('button', { class: 'btn btn-utama btn-lebar', type: 'submit' }, daftar ? 'Daftar' : 'Masuk');

  const form = h(
    'form',
    { class: `form kartu-form ${daftar ? '' : 'sempit'}`, oninput: catat },
    h('div', { class: 'tab tab-auth' },
      h('button', { type: 'button', 'aria-selected': String(!daftar), onclick: () => (store.setForm('daftar', null), renderAuth(app, selesai, 'masuk')) }, 'Masuk'),
      h('button', { type: 'button', 'aria-selected': String(daftar), onclick: () => renderAuth(app, selesai, 'daftar') }, 'Daftar Akun Baru')),
    daftar
      ? [
          h('div', { class: 'form-label' }, 'Jenjang awal (wajib)'),
          choiceGroup(pilihanJenjang(), level, (v) => {
            level = v;
            catat();
          }),
          h('p', { class: 'kecil' }, 'Satu akun bisa dipakai untuk semua jenjang. Setelah masuk, Anda bisa pindah ke SD, SMP, atau SMA kapan saja.'),
          fName,
          fSchool,
        ]
      : null,
    fEmail,
    fPass,
    daftar ? fPass2 : null,
    msg,
    btn,
    h('p', { class: 'kecil' }, 'Data siswa dan pengerjaan kuis tersimpan di akun ini, jadi bisa dilanjutkan dari perangkat mana pun.')
  );
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    if (daftar && !level) return (msg.textContent = 'Pilih jenjang pendidikan dulu (SD, SMP, atau SMA).');
    if (daftar && pass.value !== pass2.value) return (msg.textContent = 'Kata sandi tidak sama.');
    btn.disabled = true;
    btn.textContent = 'Memproses…';
    try {
      if (daftar) await api.register({ level, name: name.value, school: school.value, email: email.value, password: pass.value });
      else await api.login({ email: email.value, password: pass.value });
      verified = true;
      tab = 'siswa';
      store.setForm('daftar', null);
      await pulihkan();
      selesai();
    } catch (err) {
      msg.textContent = err.message;
      btn.disabled = false;
      btn.textContent = daftar ? 'Daftar' : 'Masuk';
    }
  });
  const undangan = location.hash.startsWith('#/pendamping/');
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      h('div', { class: 'hero' }, brand()),
      undangan
        ? h('p', { class: 'peringatan kotak-masuk' }, 'Anda diundang menjadi pendamping kelas. Masuk atau daftar dulu, lalu undangannya terbuka otomatis.')
        : h('button', { class: 'btn btn-biasa kotak-masuk tombol-siswa', onclick: () => go('/gabung') }, '🎒 Aku Siswa: Masuk dengan Kode'),
      form,
      h('div', { class: 'kaki' }, h('button', { class: 'tautan', onclick: () => go('/panduan') }, '📘 Panduan penggunaan'))
    )
  );
  if (!daftar) email.focus();
}

// ---------- Tab: Siswa ----------
async function loadData() {
  try {
    await api.sync().catch(() => {});
    const d = await api.dashboard();
    return { ...d, source: 'server' };
  } catch (e) {
    return { students: store.profiles(), results: [...store.sessions()].reverse(), source: 'lokal', error: e.message };
  }
}

/** Rincian per mapel & level untuk satu siswa. res = riwayat, terbaru dulu. */
export function rincianMapel(level, res) {
  const best = {};
  const plays = {};
  for (const r of res) {
    best[r.mid] = Math.max(best[r.mid] || 0, r.stars);
    plays[r.mid] = (plays[r.mid] || 0) + 1;
  }
  const lastOf = (mid) => res.find((r) => r.mid === mid);

  return Object.entries(SUBJECTS).map(([sk, subj]) => {
    const mods = modulesFor(level, sk);
    const done = mods.filter((m) => best[m.id]).length;
    return h(
      'details',
      { class: 'mapel-guru' },
      h('summary', {}, h('span', {}, `${subj.icon} ${subj.name}`), h('span', { class: 'bar' }, h('i', { style: `width:${(done / mods.length) * 100}%` })), h('span', { class: 'kecil' }, `${done}/${mods.length}`)),
      h(
        'div',
        { class: 'tabel-wrap' },
        h(
          'table',
          { class: 'tabel' },
          h('thead', {}, h('tr', {}, ['Lv', 'Materi', 'Bintang', 'Main', 'Terakhir', 'Bantuan'].map((t) => h('th', {}, t)))),
          h(
            'tbody',
            {},
            mods.map((m) => {
              const last = lastOf(m.id);
              return h(
                'tr',
                {},
                h('td', {}, String(m.no)),
                h('td', {}, m.title),
                h('td', {}, best[m.id] ? stars(best[m.id]) : '–'),
                h('td', {}, String(plays[m.id] || 0)),
                h('td', {}, last && last.total ? `${last.correct}/${last.total} (${Math.round((last.correct / last.total) * 100)}%)` : last ? '✔️' : '–'),
                h('td', {}, last?.help ? last.help.split(' | ').map(helpLabel).join(', ') : last ? '(mandiri)' : '–')
              );
            })
          )
        )
      )
    );
  });
}

async function tabSiswa(body, rerender) {
  body.append(h('p', { class: 'kecil' }, 'Memuat data siswa…'));
  const d = await loadData();
  if (!body.isConnected) return;
  fill(
    body,
    d.source === 'lokal' ? h('div', { class: 'peringatan' }, h('b', {}, 'Mode offline. '), `Menampilkan data di perangkat ini saja. (${d.error})`) : h('p', { class: 'kecil' }, `✔️ Tersinkron. ${d.students.length} siswa jenjang ${store.teacher().level} dari semua perangkat Anda.`)
  );
  if (!d.students.length) {
    body.append(h('p', { class: 'kosong' }, `Belum ada siswa di jenjang ${store.teacher().level}. Tambahkan dari halaman awal di perangkat siswa saat Anda sudah masuk. Siswa yang bergabung lewat kode ada di tab Kelas.`));
    return;
  }
  for (const s of d.students) {
    const res = d.results.filter((r) => r.pid === s.id); // terbaru dulu
    const perMapel = rincianMapel(s.level, res);

    body.append(
      h(
        'section',
        { class: 'kartu-guru' },
        h(
          'div',
          { class: 'kartu-guru-kepala' },
          h('span', { class: 'avatar' }, s.avatar || '🙂'),
          h('div', {}, h('b', {}, s.name), h('div', { class: 'kecil' }, `${LEVELS[s.level]?.full || s.level} · ${MODES.find((x) => x.value === s.mode)?.label || ''} · ${res.length} sesi`)),
          h(
            'div',
            { class: 'aksi' },
            h(
              'button',
              {
                class: 'btn-kecil bahaya',
                onclick: () =>
                  confirmBox(`Hapus ${s.name} beserta semua datanya?`, async () => {
                    try {
                      if (d.source === 'server') await api.deleteStudent(s.id);
                      store.deleteProfile(s.id);
                      rerender();
                    } catch (e) {
                      alert(e.message);
                    }
                  }, { yes: 'Hapus', no: 'Batal' }),
              },
              '🗑️ Hapus'
            )
          )
        ),
        perMapel
      )
    );
  }
}

// ---------- Tab: Pengaturan ----------
function tabPengaturan(body, rerender) {
  const s = store.settings();
  const voices = indoVoices();
  const slider = (key, min, max, step, label) => {
    const val = h('b', {}, String(s[key]));
    const input = h('input', { type: 'range', min, max, step, value: String(s[key]) });
    input.addEventListener('input', () => {
      val.textContent = input.value;
      store.setSetting(key, Number(input.value));
    });
    return h('label', { class: 'form-label' }, h('span', {}, label, ': ', val), input);
  };
  const toggle = (key, label, desc) => {
    const cb = h('input', { type: 'checkbox', checked: !!s[key] });
    cb.addEventListener('change', () => store.setSetting(key, cb.checked));
    return h('label', { class: 'saklar' }, cb, h('span', {}, h('b', {}, label), desc ? h('small', {}, desc) : null));
  };
  const voiceSel = h(
    'select',
    { class: 'input' },
    h('option', { value: '' }, 'Otomatis (paling natural)'),
    voices.map((v) => h('option', { value: v.name, selected: v.name === s.voiceName }, v.name))
  );
  voiceSel.addEventListener('change', () => {
    store.setSetting('voiceName', voiceSel.value);
    refreshVoice();
  });
  const cur = currentVoice();

  body.append(
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '🔊 Suara Ciko'),
      !speechAvailable()
        ? h('p', { class: 'galat' }, 'Browser ini tidak mendukung suara. Gunakan Google Chrome atau Microsoft Edge versi terbaru.')
        : voices.length
          ? h('p', {}, 'Suara aktif: ', h('b', {}, cur?.name || '-'), /natural|online|neural/i.test(cur?.name || '') ? ' ✨' : '')
          : h(
              'div',
              { class: 'peringatan' },
              h('b', {}, 'Suara Bahasa Indonesia belum ditemukan.'),
              h('p', {}, 'Android: pasang "Speech Services by Google" dan unduh suara Indonesia. Windows: Pengaturan → Waktu & Bahasa → Ucapan → tambahkan Bahasa Indonesia. iPhone/iPad: Pengaturan → Aksesibilitas → Konten Lisan → Suara → Indonesia.')
            ),
      h('p', { class: 'kecil' }, 'Tips: suara paling ekspresif biasanya tersedia di Microsoft Edge ("Microsoft Gadis Online (Natural)") dan Chrome ("Google Bahasa Indonesia").'),
      voices.length ? h('label', { class: 'form-label' }, 'Pilih suara', voiceSel) : null,
      slider('rate', '0.6', '1.1', '0.05', 'Kecepatan (lebih kecil = lebih pelan)'),
      slider('pitch', '0.8', '1.2', '0.05', 'Nada (lebih kecil = tidak cempreng)'),
      h('button', { class: 'btn btn-biasa', onclick: () => speak('Halo, aku Ciko! Ayo kita belajar bersama. Apakah kamu siap? Hore, kamu hebat!', { mood: 'ceria' }) }, '▶️ Coba suara'),
      toggle('tts', 'Suara pembacaan teks (ON/OFF)', 'Sama dengan tombol 🔊 di pojok kiri bawah. Berlaku untuk semua aktivitas'),
      toggle('autoRead', 'Bacakan otomatis', 'Instruksi dibacakan setiap layar muncul'),
      toggle('sound', 'Efek suara', 'Bunyi saat menjawab benar / mencoba lagi')
    ),
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '🎮 Level & Tampilan'),
      toggle('lockLevels', 'Kunci level berurutan', 'Level berikutnya terbuka setelah level sebelumnya selesai'),
      toggle('reduceMotion', 'Kurangi animasi', 'Untuk siswa yang mudah terdistraksi oleh gerakan'),
      h('div', { class: 'form-label' }, 'Ukuran tulisan'),
      h(
        'div',
        { class: 'grup-kecil' },
        [[1, 'Normal'], [1.15, 'Besar'], [1.3, 'Sangat besar']].map(([val, l]) =>
          h('button', { class: 'btn-kecil', 'aria-pressed': String(s.scale === val), onclick: () => (store.setSetting('scale', val), rerender()) }, l)
        )
      )
    )
  );
}

// ---------- Tab: Peta Materi ----------
function tabMateri(body) {
  const lvl = store.teacher().level;
  const total = MODULES.filter((m) => m.level === lvl).length;
  const hewan = MODULES.filter((m) => m.level === '*').length;
  body.append(
    h('p', { class: 'kecil' }, `Jenjang ${lvl}: ${total} level + ${hewan} modul Mengenal Hewan.`)
  );
  const groups = [[lvl, `${LEVELS[lvl].icon} ${LEVELS[lvl].full}`], ['*', '🐾 Mengenal Hewan']];
  for (const [lv, label] of groups) {
    body.append(h('h2', { class: 'judul-jenjang' }, label));
    for (const [sk, s] of Object.entries(SUBJECTS)) {
      const mods = MODULES.filter((m) => m.level === lv && m.subject === sk).sort((a, b) => a.no - b.no);
      if (!mods.length) continue;
      body.append(
        h(
          'details',
          { class: 'kartu-guru' },
          h('summary', {}, `${s.icon} ${s.name} (${mods.length} level)`),
          mods.map((m) =>
            h(
              'details',
              { class: 'materi-item' },
              h('summary', {}, `Level ${m.no}: ${m.title}`),
              h('p', {}, h('b', {}, 'Tujuan: '), m.goal),
              h('ol', {}, m.activities.map((a) => h('li', {}, h('b', {}, a.title), ` (${ACTIVITY_NAMES[a.type]})`, a.guide ? h('div', { class: 'kecil' }, a.guide) : null))),
              h('button', { class: 'btn-kecil', onclick: () => go('/modul/' + m.id) }, '▶️ Coba level ini')
            )
          )
        )
      );
    }
  }
}

// ---------- Tab: Data ----------
export function toCSV(results, students) {
  const head = ['Tanggal', 'Nama', 'Jenjang', 'Mapel', 'Level', 'Materi', 'Mode', 'Benar percobaan pertama', 'Jumlah soal', 'Persentase', 'Jumlah mencoba lagi', 'Bintang', 'Bantuan', 'Durasi (detik)'];
  const rows = results.map((l) => {
    const p = students.find((s) => s.id === l.pid);
    const m = moduleById(l.mid);
    return [
      fmtDate(l.at), p?.name || '', l.level, m ? SUBJECTS[m.subject].name : '', m?.no ?? '', m?.title || l.mid, l.mode,
      l.correct, l.total, l.total ? Math.round((l.correct / l.total) * 100) + '%' : '', l.wrong, l.stars,
      (l.help || '').split(' | ').filter(Boolean).map(helpLabel).join(', '), l.seconds,
    ];
  });
  // Tanda kutip di depan =, +, -, @ mencegah nama siswa terbaca sebagai rumus oleh Excel.
  const esc = (c) => `"${String(c ?? '').replace(/^[=+\-@\t]/, "'$&").replace(/"/g, '""')}"`;
  return '\uFEFF' + [head, ...rows].map((r) => r.map(esc).join(';')).join('\r\n');
}

function tabData(body, rerender) {
  const today = new Date().toISOString().slice(0, 10);
  const fileIn = h('input', { type: 'file', accept: 'application/json,.json', class: 'sembunyi' });
  const msg = h('p', { class: 'kecil', 'aria-live': 'polite' });
  fileIn.addEventListener('change', async () => {
    const f = fileIn.files[0];
    if (!f) return;
    try {
      store.importData(JSON.parse(await f.text()));
      await api.sync().catch(() => {});
      msg.textContent = '✔️ Data berhasil dipulihkan.';
      setTimeout(rerender, 800);
    } catch (e) {
      msg.textContent = '❌ ' + (e.message || 'Berkas tidak dapat dibaca.');
    }
  });
  const csvBtn = h('button', { class: 'btn btn-utama' }, '⬇️ Unduh CSV');
  csvBtn.addEventListener('click', async () => {
    csvBtn.disabled = true;
    const d = await loadData();
    csvBtn.disabled = false;
    if (!d.results.length) return (msg.textContent = 'Belum ada riwayat belajar.');
    download(`sipintar-riwayat-${store.teacher().level}-${today}.csv`, toCSV([...d.results].reverse(), d.students), 'text/csv;charset=utf-8');
  });

  body.append(
    h('section', { class: 'kartu-guru' }, h('h2', {}, '📊 Riwayat Belajar'),
      h('p', {}, 'Unduh riwayat belajar siswa Anda pada jenjang yang sedang dibuka (dari semua perangkat) sebagai CSV untuk Excel / Google Sheets, misalnya untuk data pre-test dan post-test.'), csvBtn, msg),
    h('section', { class: 'kartu-guru' }, h('h2', {}, '💾 Cadangan Perangkat Ini'),
      h('p', {}, `Simpan atau pulihkan data siswa jenjang ${store.teacher().level} yang tersimpan di perangkat ini.`),
      h('div', { class: 'grup-kecil' },
        h('button', { class: 'btn btn-biasa', onclick: () => download(`sipintar-cadangan-${store.teacher().level}-${today}.json`, JSON.stringify(store.exportData(), null, 2), 'application/json') }, '⬇️ Simpan Cadangan'),
        h('button', { class: 'btn btn-biasa', onclick: () => fileIn.click() }, '⬆️ Pulihkan Cadangan')),
      fileIn),
    h('section', { class: 'kartu-guru' }, h('h2', {}, '⚠️ Hapus Data Perangkat Ini'),
      h('p', {}, `Menghapus siswa dan riwayat jenjang ${store.teacher().level} di perangkat ini saja. Data yang sudah tersinkron ke akun Anda tetap aman.`),
      h('button', { class: 'btn btn-bahaya', onclick: () => confirmBox(`Yakin menghapus semua data jenjang ${store.teacher().level} di perangkat ini?`, () => (store.resetAll(), rerender()), { yes: 'Hapus', no: 'Batal' }) }, '🗑️ Hapus Data Perangkat'))
  );
}

// ---------- Tab: Akun ----------
function tabAkun(body, rerender) {
  const t = store.teacher();
  const name = h('input', { class: 'input', value: t.name, maxlength: '60' });
  const school = h('input', { class: 'input', value: t.school || '', maxlength: '100' });
  const msg = h('p', { class: 'kecil', 'aria-live': 'polite' });
  body.append(
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '🧑‍🏫 Profil Guru'),
      h('p', {}, 'Email: ', h('b', {}, t.email)),
      h('p', {}, 'Jenjang yang dibuka: ', h('b', {}, LEVELS[t.level].full), '. Akun ini bisa dipakai di SD, SMP, dan SMA.'),
      h('label', { class: 'form-label' }, 'Nama', name),
      h('label', { class: 'form-label' }, 'Sekolah', school),
      h('button', {
        class: 'btn btn-utama',
        onclick: async () => {
          try {
            await api.updateMe({ name: name.value, school: school.value });
            msg.textContent = '✔️ Tersimpan.';
          } catch (e) {
            msg.textContent = '❌ ' + e.message;
          }
        },
      }, 'Simpan'),
      msg
    ),
    h(
      'section',
      { class: 'kartu-guru' },
      h('h2', {}, '🚪 Keluar'),
      h('p', {}, 'Data siswa di perangkat ini tetap tersimpan. Kuis yang belum selesai bisa dilanjutkan setelah masuk lagi.'),
      h('button', { class: 'btn btn-bahaya', onclick: async () => { await api.sync().catch(() => {}); await api.logout().catch(() => {}); verified = false; go('/'); } }, 'Keluar dari Akun')
    )
  );
}

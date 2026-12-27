import { SUBJECTS, moduleById, modulesFor } from './content/index.js';
import * as store from './store.js';
import * as api from './api.js';
import { speak, stopSpeak } from './speech.js';
import { sfx } from './sfx.js';
import { h, fill, terbilang } from './util.js';
import { ACTIVITIES, ACTIVITY_HELP, jumlahSoal } from './activities.js';
import { renderGuru, renderAuth, renderPilihJenjang } from './guru.js';
import { renderGabung, renderAkunSiswa } from './siswa.js';
import { renderPanduan } from './panduan.js';
import { renderPendamping } from './kelas.js';
import { createMascot, MASCOT_NAME } from './mascot.js';
import { confetti, burstAt } from './effects.js';
import { resetDnd } from './dnd.js';
import { AVATARS, MODES, HELP, go, confirmBox, topbar, stars, choiceGroup, avatarGrid, pilihJenjang, brand, pasangTombolSuara, APP_NAME } from './ui.js';

const app = document.getElementById('app');

// ---------- Pengaturan tampilan ----------
function applySettings() {
  const s = store.settings();
  document.documentElement.style.setProperty('--skala', s.scale);
  document.documentElement.classList.toggle('kurangi-gerak', !!s.reduceMotion);
}
store.onChange(applySettings);
applySettings();

const autoSay = (t, mood) => store.settings().autoRead && speak(t, { mood });
const setTema = (t = '') => (document.body.dataset.tema = t);

const profileChip = (p) =>
  h('button', { class: 'chip', 'aria-label': store.student() ? 'Akun siswa' : 'Ganti siswa', onclick: () => go(store.student() ? '/akun-siswa' : '/') }, h('span', { class: 'chip-avatar' }, p.avatar), p.name);

/** Baris maskot + gelembung bicara. */
function mascotRow(text, sayText, size = 'md') {
  let last = sayText || text;
  const bubbleText = h('span', {}, text);
  const bubble = h('button', { class: 'gelembung', onclick: () => speak(last) }, bubbleText, h('span', { class: 'gelembung-dengar', 'aria-hidden': 'true' }, '🔊'));
  const m = createMascot({ size, onTap: () => speak(last) });
  const row = h('div', { class: `baris-maskot baris-${size}` }, m.el, bubble);
  return {
    row,
    mascot: m,
    set(t, s) {
      bubbleText.textContent = t;
      last = s || t;
      bubble.classList.remove('muncul');
      void bubble.offsetWidth;
      bubble.classList.add('muncul');
    },
  };
}

// ---------- Router ----------
let sedangMain = false;

function route() {
  sedangMain = false;
  stopSpeak();
  resetDnd();
  document.querySelectorAll('.modal').forEach((m) => m.remove());
  window.scrollTo(0, 0);
  const parts = (location.hash.replace(/^#/, '') || '/').split('/').filter(Boolean);
  const t = store.teacher();
  const p = store.activeProfile();
  setTema(parts[0] === 'belajar' || parts[0] === 'modul' ? '' : 'beranda');

  if (parts[0] === 'kredit') return screenCredits();
  if (parts[0] === 'panduan') return renderPanduan(app, parts[1]);
  // Siswa kelas: bergabung dengan kode, lalu belajar dengan progresnya sendiri tanpa akun pendamping.
  if (parts[0] === 'gabung') return renderGabung(app, parts[1], route);
  if (store.student() && parts[0] === 'akun-siswa') return renderAkunSiswa(app);
  const akun = store.akun();
  // Gerbang: harus masuk dengan akun, dan akun harus sudah punya jenjang.
  if (!akun) return renderAuth(app, route);
  if (!akun.level) return renderPilihJenjang(app, route);
  if (t && parts[0] === 'pendamping') return renderPendamping(app, parts[1]);
  if (t && parts[0] === 'guru') return renderGuru(app);
  if (t && parts[0] === 'profil-baru') return screenNewProfile();
  if (p && parts[0] === 'belajar' && SUBJECTS[parts[1]]) return screenLevels(p, parts[1]);
  if (p && parts[0] === 'belajar') return screenSubjects(p);
  if (p && parts[0] === 'modul') {
    const m = moduleById(parts[1]);
    // Hanya materi jenjang yang sedang dibuka (guru) atau jenjang siswa itu sendiri.
    if (m && (m.level === akun.level || m.level === '*')) return screenPetunjuk(p, m);
    if (m) return go('/belajar');
  }
  return t ? screenProfiles() : screenSubjects(p);
}

// ---------- Layar: beranda / pilih siswa ----------
function screenProfiles() {
  const list = store.profiles();
  const sapa = list.length
    ? `Halo! Aku ${MASCOT_NAME} si Beo. Siapa yang mau belajar hari ini?`
    : `Halo! Aku ${MASCOT_NAME} si Beo. Ayo kenalan dulu! Ketuk tombol tambah siswa.`;
  const mr = mascotRow(sapa, null, 'lg');
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      h('div', { class: 'hero' }, brand()),
      pilihJenjang(route),
      mr.row,
      h(
        'div',
        { class: 'grid-profil' },
        list.map((p) =>
          h(
            'button',
            {
              class: 'kartu-profil',
              onclick: () => {
                sfx.tap();
                store.setActive(p.id);
                go('/belajar');
              },
            },
            h('span', { class: 'avatar', 'aria-hidden': 'true' }, p.avatar),
            h('span', { class: 'nama' }, p.name),
            h('span', { class: 'lencana' }, `${p.level} · ${p.mode === 'pendamping' ? 'Didampingi' : 'Mandiri'}`)
          )
        ),
        h(
          'button',
          { class: 'kartu-profil tambah', onclick: () => go('/profil-baru') },
          h('span', { class: 'avatar', 'aria-hidden': 'true' }, '➕'),
          h('span', { class: 'nama' }, 'Tambah Siswa')
        )
      ),
      h(
        'footer',
        { class: 'kaki' },
        h('button', { class: 'btn btn-biasa', onclick: () => go('/guru') }, `🧑‍🏫 Panel Guru (${store.teacher().name} · ${store.teacher().level})`),
        h('button', { class: 'tautan', onclick: () => go('/panduan') }, '📘 Panduan penggunaan'),
        h('button', { class: 'tautan', onclick: () => go('/kredit') }, 'Sumber gambar & lisensi')
      )
    )
  );
  autoSay(sapa, 'ceria');
}

// ---------- Layar: profil baru ----------
function screenNewProfile() {
  // Isian disimpan otomatis, jadi tidak hilang bila halaman tertutup sebelum disimpan.
  const f = { avatar: AVATARS[0], mode: 'mandiri', name: '', ...store.form('siswa') };
  const catat = () => store.setForm('siswa', { ...f, name: nameIn.value });
  const nameIn = h('input', { class: 'input', type: 'text', maxlength: '20', placeholder: 'Tulis nama', autocomplete: 'off', id: 'nama', value: f.name, oninput: () => catat() });
  const err = h('p', { class: 'galat', 'aria-live': 'polite' });
  const gambar = avatarGrid(f.avatar, (a) => {
    f.avatar = a;
    catat();
  });
  const save = () => {
    const name = nameIn.value.trim();
    if (!name) {
      err.textContent = 'Nama belum diisi.';
      speak('Tulis nama dulu, ya.', { mood: 'lembut' });
      nameIn.focus();
      return;
    }
    store.addProfile({ ...f, name });
    store.setForm('siswa', null);
    api.sync().catch(() => {});
    sfx.benar();
    go('/belajar');
  };
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      topbar({ back: () => go('/'), title: 'Siswa Baru' }),
      h(
        'div',
        { class: 'form kartu-form' },
        h('label', { class: 'form-label', for: 'nama' }, '1. Nama'),
        nameIn,
        err,
        h('div', { class: 'form-label' }, '2. Pilih gambar'),
        gambar,
        h('div', { class: 'form-label' }, '3. Cara belajar'),
        choiceGroup(MODES, f.mode, (v, it) => {
          f.mode = v;
          catat();
          speak(it.say);
        }),
        h('div', { class: 'navigasi' }, h('button', { class: 'btn btn-utama btn-lebar', onclick: save }, 'Simpan & Mulai ✅'))
      )
    )
  );
  autoSay('Siswa baru! Tulis nama, pilih gambar, dan cara belajar.', 'ceria');
}

// ---------- Layar: pilih mapel ----------
function screenSubjects(p) {
  const sapa = `Halo, ${p.name}! Mau belajar apa hari ini?`;
  const mr = mascotRow(sapa, null, 'md');
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      topbar({ title: `${APP_NAME} · ${p.level}`, right: profileChip(p), back: store.student() ? null : () => go('/') }),
      mr.row,
      h(
        'div',
        { class: 'grid-mapel' },
        Object.entries(SUBJECTS).map(([key, s]) => {
          const mods = modulesFor(p.level, key);
          const done = mods.filter((m) => store.progressOf(p.id, m.id)).length;
          return h(
            'button',
            {
              class: `kartu-mapel mapel-${key}`,
              onclick: () => {
                sfx.tap();
                go('/belajar/' + key);
              },
            },
            s.bonus ? h('span', { class: 'pita-bonus' }, 'BONUS') : null,
            h('span', { class: 'mapel-ikon', 'aria-hidden': 'true' }, s.icon),
            h('span', { class: 'mapel-nama' }, s.name),
            h('small', {}, s.desc),
            h('span', { class: 'mapel-progres' }, h('span', { class: 'bar' }, h('i', { style: `width:${(done / mods.length) * 100}%` })), `${done}/${mods.length} level`)
          );
        })
      )
    )
  );
  autoSay(sapa, 'ceria');
}

// ---------- Layar: peta level ----------
const unlocked = (p, mods, i, subject) =>
  !store.settings().lockLevels || SUBJECTS[subject].bonus || i === 0 || !!store.progressOf(p.id, mods[i - 1].id);

function screenLevels(p, subjectKey) {
  setTema(subjectKey);
  const s = SUBJECTS[subjectKey];
  const mods = modulesFor(p.level, subjectKey);
  const nextIdx = mods.findIndex((m, i) => unlocked(p, mods, i, subjectKey) && !store.progressOf(p.id, m.id));
  const sapa = nextIdx >= 0 ? `${s.say} Ayo main level ${mods[nextIdx].no}!` : `${s.say} Hebat, semua level sudah selesai!`;
  const mr = mascotRow(sapa, null, 'sm');
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      topbar({ back: () => go('/belajar'), title: `${s.icon} ${s.name}`, right: profileChip(p) }),
      mr.row,
      h(
        'ol',
        { class: 'peta-level' },
        mods.map((m, i) => {
          const pr = store.progressOf(p.id, m.id);
          const open = unlocked(p, mods, i, subjectKey);
          return h(
            'li',
            { class: `simpul ${i % 2 ? 'kanan' : 'kiri'} ${pr ? 'lulus' : ''} ${open ? '' : 'terkunci'} ${i === nextIdx ? 'berikutnya' : ''}` },
            h(
              'button',
              {
                class: 'tombol-level',
                'aria-label': `Level ${m.no}: ${m.title}${open ? '' : ' (terkunci)'}`,
                onclick: () => {
                  if (!open) {
                    sfx.coba();
                    mr.mascot.set('berpikir');
                    const t = `Level ${m.no} masih terkunci. Selesaikan level ${m.no - 1} dulu, ya!`;
                    mr.set(t);
                    speak(t, { mood: 'lembut' });
                    return;
                  }
                  sfx.tap();
                  go('/modul/' + m.id);
                },
              },
              h('span', { class: 'nomor' }, open ? String(m.no) : '🔒'),
              h('span', { class: 'ikon-level', 'aria-hidden': 'true' }, m.icon)
            ),
            h('div', { class: 'info-level' }, h('b', {}, m.title), pr ? stars(pr.best) : null, open && draftSah(p, m) ? h('span', { class: 'lencana baru' }, '▶️ Lanjutkan') : !pr && open ? h('span', { class: 'lencana baru' }, 'Ayo main!') : null)
          );
        })
      )
    )
  );
  autoSay(sapa, 'ceria');
  app.querySelector('.berikutnya')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

// ---------- Autosave kuis ----------
/** Penanda isi materi. Bila materi berubah setelah pembaruan aplikasi, simpanan lama tidak dipakai. */
const sidikMateri = (m) => JSON.stringify(m.activities).length;
function draftSah(p, m) {
  const d = store.draftOf(p.id, m.id);
  return d && d.v === sidikMateri(m) && d.ai < m.activities.length ? d : null;
}

// ---------- Layar: petunjuk sebelum kuis ----------
function screenPetunjuk(p, m) {
  setTema(m.subject);
  const draft = draftSah(p, m);
  const soal = m.activities.reduce((a, x) => a + jumlahSoal(x), 0);
  const jenis = [...new Set(m.activities.map((a) => a.type))].map((type) => ({
    ...ACTIVITY_HELP[type],
    n: m.activities.filter((a) => a.type === type).reduce((a, x) => a + jumlahSoal(x), 0),
  }));
  const sapa = draft ? 'Jawabanmu masih tersimpan. Ayo lanjutkan!' : 'Baca petunjuknya dulu, lalu tekan Mulai Kuis!';
  const ucap = draft ? sapa : `Level ${m.no}. ${m.title}. Ada ${terbilang(soal)} soal. ${jenis.map((j) => j.cara).join(' ')} Hijau artinya benar. Merah artinya salah, dan kamu boleh mencoba lagi. Kalau siap, tekan Mulai Kuis!`;
  const mr = mascotRow(sapa, ucap, 'sm');
  const mulai = (d) => {
    sfx.tap();
    if (!d) store.saveDraft(p.id, m.id, null);
    screenPlay(p, m, d);
  };
  const kotak = (icon, judul, ...isi) => h('section', { class: 'petunjuk-kotak' }, h('h3', {}, h('span', { 'aria-hidden': 'true' }, icon), ' ', judul), ...isi);
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      topbar({ back: () => go('/belajar/' + m.subject), title: `Petunjuk Kuis`, right: h('span', { class: 'chip chip-level' }, `Lv ${m.no}`) }),
      mr.row,
      h(
        'div',
        { class: 'kartu-form petunjuk-kuis' },
        h('h2', {}, m.icon.length === 1 ? m.title : `${m.icon} ${m.title}`),
        draft
          ? h('p', { class: 'simpanan' }, `💾 Kuis ini belum selesai. Kamu sudah sampai bagian ${draft.ai + 1} dari ${m.activities.length}.`)
          : null,
        h('div', { class: 'petunjuk-angka' }, h('span', {}, h('b', {}, String(soal)), ' soal'), h('span', {}, h('b', {}, String(m.activities.length)), ' bagian'), h('span', {}, '⏳ Tanpa batas waktu')),
        kotak(
          '📝',
          'Jenis soal dan cara menjawab',
          h('ul', { class: 'petunjuk-jenis' }, jenis.map((j) => h('li', {}, h('span', { class: 'petunjuk-ikon', 'aria-hidden': 'true' }, j.icon), h('div', {}, h('b', {}, j.nama), j.n ? h('small', {}, ` · ${j.n} soal`) : null, h('div', {}, j.cara)))))
        ),
        kotak(
          '⭐',
          'Penilaian',
          h('p', {}, h('span', { class: 'contoh-benar' }, '✓ Hijau'), ' = benar. ', h('span', { class: 'contoh-salah' }, '✗ Merah'), ' = salah, boleh coba lagi.'),
          h('ul', { class: 'petunjuk-bintang' }, h('li', {}, '⭐⭐⭐ Hampir semua benar pada percobaan pertama (80% ke atas)'), h('li', {}, '⭐⭐ Separuh atau lebih benar pada percobaan pertama'), h('li', {}, '⭐ Kuis selesai dikerjakan'))
        ),
        kotak('💾', 'Tersimpan otomatis', h('p', {}, 'Boleh berhenti kapan saja. Nanti bisa dilanjutkan dari soal terakhir.')),
        h(
          'div',
          { class: 'navigasi' },
          draft ? h('button', { class: 'btn btn-biasa', onclick: () => confirmBox('Ulang dari awal? Jawaban yang tersimpan akan dihapus.', () => mulai(null), { yes: 'Ya, ulang', no: 'Tidak' }) }, '🔁 Ulang dari Awal') : null,
          h('button', { class: 'btn btn-utama btn-besar', onclick: () => mulai(draft) }, draft ? '▶️ Lanjutkan Kuis' : '▶️ Mulai Kuis')
        )
      )
    )
  );
  autoSay(ucap, 'ceria');
}

// ---------- Layar: bermain ----------
function screenPlay(p, m, draft = null) {
  stopSpeak();
  resetDnd();
  sedangMain = true;
  setTema(m.subject);
  const mode = p.mode;
  // sesi = seluruh keadaan kuis yang disimpan otomatis: bagian ke-berapa, jawaban, dan nilai.
  const sesi = draft
    ? JSON.parse(JSON.stringify(draft))
    : { v: sidikMateri(m), ai: 0, fase: 'main', st: {}, stats: { correct: 0, total: 0, wrong: 0, help: [], detik: 0 } };
  const { stats } = sesi;
  const mulaiAt = Date.now();
  const detikAwal = stats.detik;
  const lama = () => detikAwal + Math.round((Date.now() - mulaiAt) / 1000);

  const titleEl = h('h1', {});
  const bar = h('div', { class: 'progres', 'aria-hidden': 'true' }, m.activities.map(() => h('span')));
  const mr = mascotRow('', null, 'sm');
  const stage = h('section', { class: 'panggung' });
  const guide = h('details', { class: 'panduan' });

  const root = h(
    'main',
    { class: 'layar main' },
    h(
      'header',
      { class: 'topbar' },
      h('button', { class: 'btn-ikon', 'aria-label': 'Keluar', onclick: () => confirmBox('Mau berhenti belajar? Jawabanmu sudah disimpan.', () => go('/belajar/' + m.subject), { yes: 'Ya, berhenti', no: 'Tidak, lanjut' }) }, '🏠'),
      titleEl,
      h('span', { class: 'chip chip-level' }, `Lv ${m.no}`)
    ),
    bar,
    mr.row,
    stage,
    mode === 'pendamping' ? guide : null
  );
  fill(app, root);

  const alive = () => root.isConnected;
  const simpan = () => {
    if (!alive()) return;
    stats.detik = lama();
    store.saveDraft(p.id, m.id, sesi);
  };
  const ctx = {
    stage,
    alive,
    save: simpan,
    get state() {
      return sesi.st;
    },
    instruct(text, sayText) {
      if (!alive()) return;
      mr.set(text, sayText);
      autoSay(sayText || text);
    },
    say: (t, mood) => alive() && speak(t, { mood }),
    correct(first, el) {
      stats.total++;
      if (first) stats.correct++;
      sfx.benar();
      mr.mascot.set('senang');
      if (el) burstAt(el);
    },
    wrong() {
      stats.wrong++;
      sfx.coba();
      mr.mascot.set('berpikir');
    },
    done: () => alive() && afterActivity(),
  };

  function startActivity() {
    const { ai } = sesi;
    const act = m.activities[ai];
    titleEl.textContent = act.title;
    [...bar.children].forEach((s, k) => (s.className = k < ai ? 'selesai' : k === ai ? 'kini' : ''));
    if (mode === 'pendamping') {
      fill(
        guide,
        h('summary', {}, '📋 Panduan Pendamping'),
        h('p', {}, h('b', {}, 'Tujuan: '), m.goal),
        act.guide ? h('p', {}, h('b', {}, 'Saran: '), act.guide) : null
      );
    }
    window.scrollTo(0, 0);
    ACTIVITIES[act.type](act, ctx);
  }

  function afterActivity() {
    const act = m.activities[sesi.ai];
    if (mode === 'pendamping' && !['kenal', 'flashcard'].includes(act.type)) {
      sesi.fase = 'bantuan';
      simpan();
      return askHelp(act);
    }
    nextActivity();
  }

  function askHelp(act) {
    stopSpeak();
    titleEl.textContent = act.title;
    mr.set('Catatan untuk pendamping');
    let sudah = false;
    fill(
      stage,
      h(
        'div',
        { class: 'catatan' },
        h('h2', {}, '📝 Catatan Pendamping'),
        h('p', {}, `Bagaimana siswa mengerjakan "${act.title}"?`),
        choiceGroup(HELP, null, (v) => {
          if (sudah) return;
          sudah = true;
          stats.help.push(v);
          setTimeout(nextActivity, 200);
        })
      )
    );
  }

  function nextActivity() {
    if (!alive()) return;
    sesi.ai++;
    sesi.fase = 'main';
    sesi.st = {};
    if (sesi.ai < m.activities.length) {
      simpan();
      startActivity();
    } else finish();
  }

  function finish() {
    const ratio = stats.total ? stats.correct / stats.total : 1;
    const nStars = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
    sedangMain = false;
    store.saveDraft(p.id, m.id, null);
    store.recordSession(p.id, m.id, {
      level: p.level,
      mode,
      stars: nStars,
      correct: stats.correct,
      total: stats.total,
      wrong: stats.wrong,
      help: stats.help.join(' | '),
      seconds: lama(),
    });
    api.sync().catch(() => {});
    [...bar.children].forEach((s) => (s.className = 'selesai'));
    titleEl.textContent = 'Selesai!';
    guide.remove();
    sfx.selesai();
    mr.mascot.set('rayakan', 3000);
    confetti({ big: true, n: 40 });
    const msg = nStars === 3 ? 'Luar biasa!' : nStars === 2 ? 'Hebat!' : 'Bagus! Ayo terus berlatih!';
    mr.set(`${msg} Kamu dapat ${nStars} bintang!`);
    const mods = modulesFor(p.level, m.subject);
    const next = mods[mods.findIndex((x) => x.id === m.id) + 1];
    fill(
      stage,
      h(
        'div',
        { class: 'hasil' },
        h('div', { class: 'bintang-besar', 'aria-label': `${nStars} bintang` }, [1, 2, 3].map((k) => h('span', { class: k <= nStars ? 'on' : 'off', style: `animation-delay:${k * 0.25}s` }, '⭐'))),
        h('h2', {}, msg),
        h('p', {}, `Kamu sudah menyelesaikan Level ${m.no}: "${m.title}".`),
        mode === 'pendamping' && stats.total ? h('p', { class: 'kecil' }, `Benar pada percobaan pertama: ${stats.correct} dari ${stats.total}`) : null,
        h(
          'div',
          { class: 'navigasi' },
          h('button', { class: 'btn btn-biasa', onclick: () => screenPlay(p, m) }, '🔁 Ulangi'),
          next
            ? h('button', { class: 'btn btn-utama', onclick: () => go('/modul/' + next.id) }, `Level ${next.no} ➡️`)
            : h('button', { class: 'btn btn-utama', onclick: () => go('/belajar/' + m.subject) }, 'Peta Level 🗺️')
        )
      )
    );
    speak(`${msg} Kamu mendapat ${['', 'satu', 'dua', 'tiga'][nStars]} bintang!`, { mood: 'ceria' });
  }

  if (sesi.fase === 'bantuan') askHelp(m.activities[sesi.ai]);
  else startActivity();
}

// ---------- Layar: sumber gambar ----------
async function screenCredits() {
  const list = h('div', { class: 'daftar-kredit' }, h('p', {}, 'Memuat…'));
  fill(
    app,
    h(
      'main',
      { class: 'layar' },
      topbar({ back: () => go('/'), title: 'Sumber Gambar' }),
      h(
        'div',
        { class: 'kartu-form' },
        h('p', {}, 'Foto hewan dan gambar uang diambil dari Wikimedia Commons dengan lisensi bebas. Gambar uang kertas Rupiah Tahun Emisi 2022 bersumber dari Bank Indonesia (bertanda SPESIMEN) dan dipakai hanya sebagai media pembelajaran. Ikon lain memakai emoji perangkat; maskot Ciko digambar khusus untuk Si PINTAR.'),
        list
      )
    )
  );
  try {
    const data = await (await fetch('/data/kredit.json')).json();
    fill(
      list,
      h(
        'ul',
        {},
        Object.values(data)
          .sort((a, b) => a.nama.localeCompare(b.nama))
          .map((c) =>
            h('li', {}, h('b', {}, c.nama), ' — ', h('a', { href: c.page, target: '_blank', rel: 'noopener' }, c.file.replace(/^File:/, '')), ` · ${c.artist || 'Tidak diketahui'} · `, c.licenseUrl ? h('a', { href: c.licenseUrl, target: '_blank', rel: 'noopener' }, c.license) : c.license)
          )
      )
    );
  } catch {
    fill(list, h('p', { class: 'galat' }, 'Daftar sumber gambar belum bisa dimuat (perlu internet).'));
  }
}

// ---------- Mulai ----------
window.addEventListener('hashchange', route);
pasangTombolSuara();
route();

// Pulihkan data akun dari server. Layar digambar ulang hanya bila siswa tidak sedang mengerjakan kuis.
if (store.akun()) {
  const sebelum = JSON.stringify(store.akun());
  const segarkan = () => {
    if (!sedangMain && !/^#\/(guru|kredit|profil-baru|gabung|pendamping|akun-siswa|panduan)/.test(location.hash)) route();
  };
  api
    .pull()
    .then((berubah) => (berubah || sebelum !== JSON.stringify(store.akun())) && segarkan())
    .catch((e) => e.status === 401 && !sedangMain && route());
}

// PWA: simpan aplikasi agar bisa dibuka tanpa internet (tidak aktif saat pengembangan lokal).
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

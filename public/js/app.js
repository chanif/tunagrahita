import { LEVELS, SUBJECTS, moduleById, modulesFor } from './content/index.js';
import * as store from './store.js';
import * as api from './api.js';
import { speak, stopSpeak } from './speech.js';
import { sfx } from './sfx.js';
import { h, fill } from './util.js';
import { ACTIVITIES } from './activities.js';
import { renderGuru } from './guru.js';
import { createMascot, MASCOT_NAME } from './mascot.js';
import { confetti, burstAt } from './effects.js';
import { resetDnd } from './dnd.js';
import { AVATARS, MODES, HELP, go, confirmBox, topbar, stars, choiceGroup, brand, APP_NAME } from './ui.js';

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
  h('button', { class: 'chip', 'aria-label': 'Ganti siswa', onclick: () => go('/') }, h('span', { class: 'chip-avatar' }, p.avatar), p.name);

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
function route() {
  stopSpeak();
  resetDnd();
  document.querySelectorAll('.modal').forEach((m) => m.remove());
  window.scrollTo(0, 0);
  const parts = (location.hash.replace(/^#/, '') || '/').split('/').filter(Boolean);
  const p = store.activeProfile();
  setTema(parts[0] === 'belajar' || parts[0] === 'modul' ? '' : 'beranda');

  if (parts[0] === 'guru') return renderGuru(app);
  if (parts[0] === 'kredit') return screenCredits();
  if (parts[0] === 'profil-baru') return screenNewProfile();
  if (p && parts[0] === 'belajar' && SUBJECTS[parts[1]]) return screenLevels(p, parts[1]);
  if (p && parts[0] === 'belajar') return screenSubjects(p);
  if (p && parts[0] === 'modul') {
    const m = moduleById(parts[1]);
    if (m) return screenPlay(p, m);
  }
  return screenProfiles();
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
        h('button', { class: 'btn btn-biasa', onclick: () => go('/guru') }, store.teacher() ? `🧑‍🏫 Panel Guru (${store.teacher().name})` : '🧑‍🏫 Masuk untuk Guru'),
        h('button', { class: 'tautan', onclick: () => go('/kredit') }, 'Sumber gambar & lisensi')
      )
    )
  );
  autoSay(sapa, 'ceria');
}

// ---------- Layar: profil baru ----------
function screenNewProfile() {
  const f = { avatar: AVATARS[0], level: 'SD', mode: 'mandiri' };
  const nameIn = h('input', { class: 'input', type: 'text', maxlength: '20', placeholder: 'Tulis nama', autocomplete: 'off', id: 'nama' });
  const err = h('p', { class: 'galat', 'aria-live': 'polite' });
  const avatarGrid = h(
    'div',
    { class: 'grid-avatar', role: 'radiogroup', 'aria-label': 'Pilih gambar' },
    AVATARS.map((a) =>
      h(
        'button',
        {
          type: 'button',
          class: 'avatar-btn',
          role: 'radio',
          'aria-checked': String(a === f.avatar),
          onclick: (e) => {
            f.avatar = a;
            avatarGrid.querySelectorAll('.avatar-btn').forEach((b) => b.setAttribute('aria-checked', String(b === e.currentTarget)));
            sfx.tap();
          },
        },
        a
      )
    )
  );
  const save = () => {
    const name = nameIn.value.trim();
    if (!name) {
      err.textContent = 'Nama belum diisi.';
      speak('Tulis nama dulu, ya.', { mood: 'lembut' });
      nameIn.focus();
      return;
    }
    store.addProfile({ name, ...f });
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
        avatarGrid,
        h('div', { class: 'form-label' }, '3. Jenjang sekolah'),
        choiceGroup(Object.entries(LEVELS).map(([value, l]) => ({ value, icon: l.icon, label: l.label, desc: l.full })), f.level, (v) => (f.level = v)),
        h('div', { class: 'form-label' }, '4. Cara belajar'),
        choiceGroup(MODES, f.mode, (v, it) => {
          f.mode = v;
          speak(it.say);
        }),
        h('div', { class: 'navigasi' }, h('button', { class: 'btn btn-utama btn-lebar', onclick: save }, 'Simpan & Mulai ✅'))
      )
    )
  );
  autoSay('Siswa baru! Tulis nama, pilih gambar, jenjang, dan cara belajar.', 'ceria');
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
      topbar({ title: `${APP_NAME} · ${p.level}`, right: profileChip(p), back: () => go('/') }),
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
      ),
      h(
        'div',
        { class: 'ganti-jenjang' },
        h('span', {}, 'Jenjang:'),
        Object.keys(LEVELS).map((lv) =>
          h(
            'button',
            {
              class: 'btn-kecil',
              'aria-pressed': String(lv === p.level),
              onclick: () => {
                store.updateProfile(p.id, { level: lv });
                api.sync().catch(() => {});
                route();
              },
            },
            lv
          )
        )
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
            h('div', { class: 'info-level' }, h('b', {}, m.title), pr ? stars(pr.best) : open ? h('span', { class: 'lencana baru' }, 'Ayo main!') : null)
          );
        })
      )
    )
  );
  autoSay(sapa, 'ceria');
  app.querySelector('.berikutnya')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
}

// ---------- Layar: bermain ----------
function screenPlay(p, m) {
  setTema(m.subject);
  const mode = p.mode;
  const stats = { correct: 0, total: 0, wrong: 0, help: [], start: Date.now() };
  let ai = 0;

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
      h('button', { class: 'btn-ikon', 'aria-label': 'Keluar', onclick: () => confirmBox('Mau berhenti belajar?', () => go('/belajar/' + m.subject), { yes: 'Ya, berhenti', no: 'Tidak, lanjut' }) }, '🏠'),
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
  const ctx = {
    stage,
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
    const act = m.activities[ai];
    if (mode === 'pendamping' && !['kenal', 'flashcard'].includes(act.type)) return askHelp(act);
    nextActivity();
  }

  function askHelp(act) {
    stopSpeak();
    mr.set('Catatan untuk pendamping');
    fill(
      stage,
      h(
        'div',
        { class: 'catatan' },
        h('h2', {}, '📝 Catatan Pendamping'),
        h('p', {}, `Bagaimana siswa mengerjakan "${act.title}"?`),
        choiceGroup(HELP, null, (v) => {
          stats.help.push(v);
          setTimeout(nextActivity, 200);
        })
      )
    );
  }

  function nextActivity() {
    ai++;
    if (ai < m.activities.length) startActivity();
    else finish();
  }

  function finish() {
    const ratio = stats.total ? stats.correct / stats.total : 1;
    const nStars = ratio >= 0.8 ? 3 : ratio >= 0.5 ? 2 : 1;
    store.recordSession(p.id, m.id, {
      level: p.level,
      mode,
      stars: nStars,
      correct: stats.correct,
      total: stats.total,
      wrong: stats.wrong,
      help: stats.help.join(' | '),
      seconds: Math.round((Date.now() - stats.start) / 1000),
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

  startActivity();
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
route();
if (store.teacher()) api.sync().catch(() => {});

// PWA: simpan aplikasi agar bisa dibuka tanpa internet (tidak aktif saat pengembangan lokal).
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

import { LEVELS, SUBJECTS, moduleById, modulesFor } from './content.js';
import * as store from './store.js';
import { speak, stopSpeak } from './speech.js';
import { sfx } from './sfx.js';
import { h, fill } from './util.js';
import { ACTIVITIES } from './activities.js';
import { renderGuru } from './guru.js';
import { AVATARS, MODES, HELP, go, confirmBox, topbar, stars, choiceGroup } from './ui.js';

const app = document.getElementById('app');

// ---------- Pengaturan tampilan ----------
function applySettings() {
  const s = store.settings();
  document.documentElement.style.setProperty('--skala', s.scale);
  document.documentElement.classList.toggle('kurangi-gerak', !!s.reduceMotion);
}
store.onChange(applySettings);
applySettings();

const autoSay = (t) => store.settings().autoRead && speak(t);

const profileChip = (p) =>
  h('button', { class: 'chip', 'aria-label': 'Ganti siswa', onclick: () => go('/') }, h('span', { class: 'chip-avatar' }, p.avatar), p.name);

// ---------- Router ----------
function route() {
  stopSpeak();
  document.querySelectorAll('.modal').forEach((m) => m.remove());
  window.scrollTo(0, 0);
  const parts = (location.hash.replace(/^#/, '') || '/').split('/').filter(Boolean);
  const p = store.activeProfile();

  if (parts[0] === 'guru') return renderGuru(app);
  if (parts[0] === 'profil-baru') return screenNewProfile();
  if (p && parts[0] === 'belajar' && SUBJECTS[parts[1]]) return screenModules(p, parts[1]);
  if (p && parts[0] === 'belajar') return screenSubjects(p);
  if (p && parts[0] === 'modul') {
    const m = moduleById(parts[1]);
    if (m) return screenPlay(p, m);
  }
  return screenProfiles();
}

// ---------- Layar: pilih siswa ----------
function screenProfiles() {
  const list = store.profiles();
  const title = list.length ? 'Siapa yang belajar hari ini?' : 'Selamat datang! Ayo buat profil dulu.';
  fill(app, 
    h(
      'main',
      { class: 'layar' },
      h(
        'div',
        { class: 'hero' },
        h('div', { class: 'hero-logo', 'aria-hidden': 'true' }, '📚'),
        h('h1', {}, 'Ayo Belajar!'),
        h('p', {}, title)
      ),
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
      h('footer', { class: 'kaki' }, h('button', { class: 'btn btn-biasa', onclick: () => go('/guru') }, '🧑‍🏫 Untuk Guru / Pendamping'))
    )
  );
  autoSay(title);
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
      speak('Tulis nama dulu, ya.');
      nameIn.focus();
      return;
    }
    store.addProfile({ name, ...f });
    sfx.benar();
    go('/belajar');
  };

  fill(app, 
    h(
      'main',
      { class: 'layar' },
      topbar({ back: () => go('/'), title: 'Siswa Baru' }),
      h(
        'div',
        { class: 'form' },
        h('label', { class: 'form-label', for: 'nama' }, '1. Nama'),
        nameIn,
        err,
        h('div', { class: 'form-label' }, '2. Pilih gambar'),
        avatarGrid,
        h('div', { class: 'form-label' }, '3. Jenjang sekolah'),
        choiceGroup(
          Object.entries(LEVELS).map(([value, l]) => ({ value, icon: l.icon, label: l.label, desc: l.full })),
          f.level,
          (v) => (f.level = v)
        ),
        h('div', { class: 'form-label' }, '4. Cara belajar'),
        choiceGroup(MODES, f.mode, (v, it) => {
          f.mode = v;
          speak(it.say);
        }),
        h('div', { class: 'navigasi' }, h('button', { class: 'btn btn-utama btn-lebar', onclick: save }, 'Simpan & Mulai ✅'))
      )
    )
  );
  autoSay('Siswa baru. Tulis nama, pilih gambar, jenjang, dan cara belajar.');
}

// ---------- Layar: pilih mapel ----------
function screenSubjects(p) {
  const title = `Halo, ${p.name}! Mau belajar apa?`;
  fill(app, 
    h(
      'main',
      { class: 'layar' },
      topbar({ title: `Jenjang ${p.level}`, right: profileChip(p), back: () => go('/') }),
      h('p', { class: 'sapaan' }, title),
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
            h('span', { class: 'mapel-ikon', 'aria-hidden': 'true' }, s.icon),
            h('span', { class: 'mapel-nama' }, s.name),
            h('small', {}, s.desc),
            h('span', { class: 'mapel-progres' }, `${done} / ${mods.length} selesai`)
          );
        })
      ),
      h(
        'div',
        { class: 'ganti-jenjang' },
        h('span', {}, 'Ganti jenjang:'),
        Object.keys(LEVELS).map((lv) =>
          h(
            'button',
            {
              class: 'btn-kecil',
              'aria-pressed': String(lv === p.level),
              onclick: () => {
                store.updateProfile(p.id, { level: lv });
                route();
              },
            },
            lv
          )
        )
      )
    )
  );
  autoSay(title);
}

// ---------- Layar: daftar modul ----------
function screenModules(p, subjectKey) {
  const s = SUBJECTS[subjectKey];
  const mods = modulesFor(p.level, subjectKey);
  fill(app, 
    h(
      'main',
      { class: 'layar' },
      topbar({ back: () => go('/belajar'), title: `${s.icon} ${s.name}`, right: profileChip(p) }),
      mods.length
        ? h(
            'div',
            { class: 'daftar-modul' },
            mods.map((m) => {
              const pr = store.progressOf(p.id, m.id);
              return h(
                'button',
                {
                  class: 'kartu-modul',
                  onclick: () => {
                    sfx.tap();
                    go('/modul/' + m.id);
                  },
                },
                h('span', { class: 'modul-ikon', 'aria-hidden': 'true' }, m.icon),
                h('span', { class: 'modul-judul' }, m.title),
                pr ? stars(pr.best) : h('span', { class: 'lencana baru' }, 'Baru'),
                h('span', { class: 'modul-main', 'aria-hidden': 'true' }, '▶️')
              );
            })
          )
        : h('p', { class: 'kosong' }, 'Materi untuk jenjang ini sedang disiapkan.')
    )
  );
  autoSay(`${s.say} Pilih materi.`);
}

// ---------- Layar: bermain modul ----------
function screenPlay(p, m) {
  const mode = p.mode;
  const stats = { correct: 0, total: 0, wrong: 0, help: [], start: Date.now() };
  let ai = 0;

  const titleEl = h('h1', {});
  const bar = h('div', { class: 'progres', 'aria-hidden': 'true' }, m.activities.map(() => h('span')));
  const stage = h('section', { class: 'panggung' });
  const guide = h('details', { class: 'panduan' });

  const root = h(
    'main',
    { class: 'layar main' },
    h(
      'header',
      { class: 'topbar' },
      h(
        'button',
        {
          class: 'btn-ikon',
          'aria-label': 'Keluar',
          onclick: () => confirmBox('Mau berhenti belajar?', () => go('/belajar/' + m.subject), { yes: 'Ya, berhenti', no: 'Tidak, lanjut' }),
        },
        '🏠'
      ),
      titleEl,
      h('span', { class: 'chip', 'aria-hidden': 'true' }, m.icon)
    ),
    bar,
    stage,
    mode === 'pendamping' ? guide : null
  );
  fill(app, root);

  const alive = () => root.isConnected;
  const ctx = {
    stage,
    prompt: (t) => alive() && autoSay(t),
    say: (t) => alive() && speak(t),
    correct(first) {
      stats.total++;
      if (first) stats.correct++;
      sfx.benar();
    },
    wrong() {
      stats.wrong++;
      sfx.coba();
    },
    done: () => alive() && afterActivity(),
  };

  function startActivity() {
    const act = m.activities[ai];
    titleEl.textContent = act.title;
    [...bar.children].forEach((s, k) => (s.className = k < ai ? 'selesai' : k === ai ? 'kini' : ''));
    if (mode === 'pendamping') {
      fill(guide, 
        h('summary', {}, '📋 Panduan Pendamping'),
        h('p', {}, h('b', {}, 'Tujuan: '), m.goal),
        act.guide ? h('p', {}, h('b', {}, 'Saran: '), act.guide) : null
      );
    }
    ACTIVITIES[act.type](act, ctx);
  }

  function afterActivity() {
    const act = m.activities[ai];
    if (mode === 'pendamping' && act.type !== 'kenal') return askHelp(act);
    nextActivity();
  }

  function askHelp(act) {
    stopSpeak();
    fill(stage, 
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
    [...bar.children].forEach((s) => (s.className = 'selesai'));
    titleEl.textContent = 'Selesai!';
    guide.remove();
    sfx.selesai();
    const msg = nStars === 3 ? 'Luar biasa!' : nStars === 2 ? 'Hebat!' : 'Bagus! Ayo terus berlatih!';
    fill(stage, 
      h(
        'div',
        { class: 'hasil' },
        h(
          'div',
          { class: 'bintang-besar', 'aria-label': `${nStars} bintang` },
          [1, 2, 3].map((k) => h('span', { class: k <= nStars ? 'on' : 'off', style: `animation-delay:${k * 0.25}s` }, '⭐'))
        ),
        h('h2', {}, msg),
        h('p', {}, `Kamu sudah menyelesaikan "${m.title}".`),
        mode === 'pendamping' && stats.total
          ? h('p', { class: 'kecil' }, `Benar pada percobaan pertama: ${stats.correct} dari ${stats.total}`)
          : null,
        h(
          'div',
          { class: 'navigasi' },
          h('button', { class: 'btn btn-biasa', onclick: () => screenPlay(p, m) }, '🔁 Ulangi'),
          h('button', { class: 'btn btn-utama', onclick: () => go('/belajar/' + m.subject) }, 'Materi Lain ➡️')
        )
      )
    );
    speak(`${msg} Kamu mendapat ${['', 'satu', 'dua', 'tiga'][nStars]} bintang.`);
  }

  startActivity();
}

// ---------- Mulai ----------
window.addEventListener('hashchange', route);
route();

// PWA: simpan aplikasi agar bisa dibuka tanpa internet (tidak aktif saat pengembangan lokal).
if ('serviceWorker' in navigator && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}

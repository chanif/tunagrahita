// Komponen antarmuka yang dipakai bersama oleh layar siswa dan layar guru.
import { h } from './util.js';
import { LEVELS } from './content/index.js';
import { speak, stopSpeak } from './speech.js';
import * as store from './store.js';
import { sfx } from './sfx.js';

export const APP_NAME = 'Si PINTAR';
export const APP_LONG = 'Pembelajaran Inklusif Numerasi dan LiTerasi untuk Aktivitas dan Kemandirian Rutin';

export const AVATARS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🐨', '🐯', '🦁', '🐸', '🐵', '🐧', '🦄'];

export const MODES = [
  { value: 'mandiri', icon: '🧒', label: 'Belajar Sendiri', desc: 'Ciko memandu setiap langkah', say: 'Belajar sendiri.' },
  { value: 'pendamping', icon: '🧑‍🏫', label: 'Dengan Pendamping', desc: 'Ada panduan & catatan untuk guru/orang tua', say: 'Belajar dengan pendamping.' },
];

// Tingkat bantuan (hierarki prompting) yang dicatat pendamping.
export const HELP = [
  { value: 'mandiri', icon: '🌟', label: 'Mandiri', desc: 'Tanpa bantuan' },
  { value: 'lisan', icon: '💬', label: 'Bantuan Lisan', desc: 'Diberi petunjuk kata-kata' },
  { value: 'contoh', icon: '👀', label: 'Diberi Contoh', desc: 'Pendamping memperagakan' },
  { value: 'fisik', icon: '🤝', label: 'Bantuan Fisik', desc: 'Dipandu tangan' },
];

/** Logo + kepanjangan Si PINTAR. */
export function brand({ small = false } = {}) {
  return h(
    'div',
    { class: `brand ${small ? 'brand-kecil' : ''}` },
    h('div', { class: 'brand-nama' }, h('span', { class: 'brand-si' }, 'Si '), ...[...'PINTAR'].map((c, i) => h('span', { class: `brand-huruf h${i}` }, c))),
    small ? null : h('div', { class: 'brand-panjang' }, APP_LONG)
  );
}

/** Pindah layar. Jika alamatnya sama, layar digambar ulang. */
export function go(path) {
  if (location.hash === '#' + path) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = '#' + path;
}

export function confirmBox(text, onYes, { yes = 'Ya', no = 'Tidak' } = {}) {
  const close = () => dlg.remove();
  const dlg = h(
    'div',
    { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
    h(
      'div',
      { class: 'modal-kotak' },
      h('p', {}, text),
      h(
        'div',
        { class: 'navigasi' },
        h('button', { class: 'btn btn-biasa', onclick: close }, no),
        h('button', { class: 'btn btn-utama', onclick: () => (close(), onYes()) }, yes)
      )
    )
  );
  document.body.append(dlg);
  dlg.querySelector('.btn-utama').focus();
  speak(text);
}

export function topbar({ back, title, right }) {
  return h(
    'header',
    { class: 'topbar' },
    back ? h('button', { class: 'btn-ikon', 'aria-label': 'Kembali', onclick: back }, '⬅️') : h('span', { class: 'spacer' }),
    h('h1', {}, title),
    right || h('span', { class: 'spacer' })
  );
}

export function stars(n) {
  return h(
    'span',
    { class: 'bintang-kecil', 'aria-label': `${n} bintang` },
    [1, 2, 3].map((k) => h('span', { class: k <= n ? 'on' : 'off' }, '★'))
  );
}

/** Dropdown pindah jenjang untuk guru. Setiap jenjang punya siswa, kelas, materi, dan datanya sendiri. */
export function pilihJenjang(setelah) {
  const kini = store.teacher().level;
  const sel = h('select', { class: 'input', 'aria-label': 'Jenjang yang dibuka' }, Object.entries(LEVELS).map(([v, l]) => h('option', { value: v, selected: v === kini }, `${l.icon} ${l.label} · ${l.full}`)));
  sel.addEventListener('change', () => {
    store.setJenjang(sel.value);
    sfx.tap();
    setelah();
  });
  return h('label', { class: 'pilih-jenjang' }, h('span', {}, 'Jenjang'), sel);
}

/** Pilihan gambar (avatar) siswa. */
export function avatarGrid(current, onPick) {
  const wrap = h('div', { class: 'grid-avatar', role: 'radiogroup', 'aria-label': 'Pilih gambar' });
  wrap.append(
    ...AVATARS.map((a) =>
      h(
        'button',
        {
          type: 'button',
          class: 'avatar-btn',
          role: 'radio',
          'aria-checked': String(a === current),
          onclick: (e) => {
            wrap.querySelectorAll('.avatar-btn').forEach((b) => b.setAttribute('aria-checked', String(b === e.currentTarget)));
            sfx.tap();
            onPick(a);
          },
        },
        a
      )
    )
  );
  return wrap;
}

/** Kelompok tombol pilihan (seperti radio button, tetapi besar). */
export function choiceGroup(items, current, onPick) {
  const wrap = h('div', { class: 'pilihan', role: 'radiogroup' });
  const btns = items.map((it) =>
    h(
      'button',
      {
        type: 'button',
        class: 'pilihan-btn',
        role: 'radio',
        'aria-checked': String(it.value === current),
        onclick: () => {
          btns.forEach((b, k) => b.setAttribute('aria-checked', String(items[k].value === it.value)));
          sfx.tap();
          onPick(it.value, it);
        },
      },
      it.icon ? h('span', { class: 'pilihan-ikon', 'aria-hidden': 'true' }, it.icon) : null,
      h('span', { class: 'pilihan-label' }, it.label),
      it.desc ? h('small', {}, it.desc) : null
    )
  );
  wrap.append(...btns);
  return wrap;
}

/** Tombol suara ON/OFF: selalu terlihat di pojok kiri bawah pada semua halaman. */
export function pasangTombolSuara() {
  const ikon = h('span', { 'aria-hidden': 'true' });
  const teks = h('span', {});
  const btn = h('button', { class: 'tombol-suara', type: 'button', role: 'switch', 'aria-label': 'Suara pembacaan teks' }, ikon, teks);
  const segarkan = () => {
    const on = store.settings().tts;
    ikon.textContent = on ? '🔊' : '🔇';
    teks.textContent = on ? 'ON' : 'OFF';
    btn.setAttribute('aria-checked', String(on));
  };
  btn.addEventListener('click', () => {
    const on = !store.settings().tts;
    store.setSetting('tts', on);
    if (on) speak('Suara sudah menyala!');
    else stopSpeak();
  });
  store.onChange(segarkan);
  segarkan();
  document.body.append(btn);
}

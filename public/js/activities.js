// Template aktivitas. Setiap template menerima (act, ctx):
//   ctx.stage        elemen tempat menggambar
//   ctx.prompt(t)    instruksi: dibacakan otomatis bila pengaturan "bacakan otomatis" aktif
//   ctx.say(t)       ucapkan sekarang (umpan balik)
//   ctx.correct(b)   catat jawaban benar (b = benar pada percobaan pertama)
//   ctx.wrong()      catat percobaan yang belum tepat
//   ctx.done()       aktivitas selesai
//
// Prinsip "errorless learning": jawaban yang belum tepat tidak diberi tanda merah/silang,
// pilihan itu hanya diredupkan, dan setelah 2 kali mencoba jawaban yang benar diberi petunjuk.

import { h, fill, shuffle, rupiah, sebutRupiah } from './util.js';

const PUJIAN = ['Hebat!', 'Pintar!', 'Bagus sekali!', 'Betul!', 'Kamu bisa!', 'Luar biasa!'];
export const pujian = () => PUJIAN[Math.floor(Math.random() * PUJIAN.length)];

// ---------- Tampilan visual umum ----------

export function noteEl(value) {
  const koin = value <= 1000;
  return h(
    'div',
    { class: `uang ${koin ? 'koin' : 'kertas'} uang-${value}`, 'aria-hidden': 'true' },
    h('span', { class: 'uang-rp' }, 'Rp'),
    h('span', { class: 'uang-val' }, value.toLocaleString('id-ID'))
  );
}

/**
 * Menggambar satu "kartu" dari data. Kolom yang didukung (boleh digabung):
 *  money: 5000            -> uang kertas/koin
 *  sign: 'TOILET', tone   -> papan tanda (tone: blue|green|red|yellow)
 *  emoji + count: 3       -> 3 gambar untuk dihitung
 *  emoji                  -> gambar besar
 *  big: 'A'               -> tulisan besar
 *  text: 'Label...'       -> tulisan seperti label kemasan
 *  label: 'Apel'          -> keterangan kecil di bawah
 */
export function visual(v, size = 'md') {
  const box = h('div', { class: `vis vis-${size}` });
  if (v.money) box.append(noteEl(v.money));
  if (v.sign)
    box.append(
      h(
        'div',
        { class: `papan papan-${v.tone || 'blue'}` },
        v.emoji ? h('span', { class: 'papan-ico', 'aria-hidden': 'true' }, v.emoji) : null,
        h('span', {}, v.sign)
      )
    );
  if (v.count)
    box.append(
      h(
        'div',
        { class: 'hitung', 'aria-hidden': 'true' },
        Array.from({ length: v.count }, () => h('span', {}, v.emoji))
      )
    );
  else if (v.emoji && !v.sign) box.append(h('div', { class: 'emoji', 'aria-hidden': 'true' }, v.emoji));
  if (v.big) box.append(h('div', { class: 'besar' }, v.big));
  if (v.text) box.append(h('div', { class: 'label-kemasan' }, v.text));
  if (v.label) box.append(h('div', { class: 'ket' }, v.label));
  return box;
}

function promptBar(text, sayText, ctx) {
  return h(
    'div',
    { class: 'instruksi' },
    h('button', { class: 'btn-dengar', 'aria-label': 'Dengarkan lagi', onclick: () => ctx.say(sayText) }, '🔊'),
    h('p', {}, text)
  );
}

const counter = (i, n) => h('div', { class: 'penghitung' }, `${i} dari ${n}`);

const nextBtn = (onclick, label = 'Lanjut ➡️') => h('button', { class: 'btn btn-utama', onclick }, label);

// ---------- 1. KENAL: kartu pengenalan ----------
function kenal(act, ctx) {
  let i = 0;
  const show = () => {
    const it = act.items[i];
    const sayText = it.say || it.label;
    const last = i === act.items.length - 1;
    fill(ctx.stage, 
      promptBar(act.prompt || 'Lihat dan dengarkan. Ketuk gambar untuk mendengar lagi.', sayText, ctx),
      h('button', { class: 'kartu-kenal', 'aria-label': sayText, onclick: () => ctx.say(sayText) }, visual(it, 'xl')),
      counter(i + 1, act.items.length),
      h(
        'div',
        { class: 'navigasi' },
        h('button', { class: 'btn btn-biasa', disabled: i === 0, onclick: () => (i--, show()) }, '⬅️ Kembali'),
        nextBtn(() => (last ? ctx.done() : (i++, show())), last ? 'Selesai ✅' : 'Lanjut ➡️')
      )
    );
    ctx.prompt(sayText);
  };
  show();
}

// ---------- 2. PILIH: pilihan ganda bergambar ----------
// Penulisan soal: opsi PERTAMA selalu jawaban benar (urutan diacak saat tampil).
function pilih(act, ctx) {
  const qs = act.acak ? shuffle(act.questions) : act.questions;
  let qi = 0;
  const next = () => (++qi < qs.length ? show() : ctx.done());

  const show = () => {
    const q = qs[qi];
    let tries = 0;
    let locked = false;
    const opts = shuffle(q.options.map((o, idx) => ({ ...o, ok: idx === 0 })));
    // Bila semua opsi punya "say", pilihan ikut dibacakan (membantu siswa yang belum lancar membaca).
    const readOpts = opts.every((o) => o.say);
    const sayText = (q.say || q.prompt) + (readOpts ? ' Pilih: ' + opts.map((o) => o.say).join('. Atau, ') + '.' : '');
    const after = h('div', { class: 'setelah' });

    const buttons = opts.map((o) => {
      const b = h('button', { class: 'opsi', 'aria-label': o.say || o.label || o.big || o.sign || '' }, visual(o, 'md'));
      b.addEventListener('click', () => choose(o, b));
      return b;
    });

    function choose(o, b) {
      if (locked || b.disabled) return;
      if (o.ok) {
        locked = true;
        b.classList.add('benar');
        buttons.forEach((x) => x !== b && (x.disabled = true));
        ctx.correct(tries === 0);
        if (q.explain) {
          ctx.say(`${pujian()} ${q.explain}`);
          fill(after, h('p', { class: 'penjelasan' }, '💡 ', q.explain), nextBtn(next));
        } else {
          ctx.say(pujian());
          setTimeout(next, 1500);
        }
      } else {
        tries++;
        ctx.wrong();
        b.classList.add('redup');
        b.disabled = true;
        ctx.say(q.hint || 'Belum tepat. Coba lagi, ya.');
        if (tries >= 2) buttons[opts.findIndex((x) => x.ok)].classList.add('petunjuk');
      }
    }

    fill(ctx.stage, 
      promptBar(q.prompt, sayText, ctx),
      q.visual ? h('div', { class: 'soal-visual' }, visual(q.visual, 'lg')) : null,
      h('div', { class: `opsi-grid n${opts.length}` }, buttons),
      after,
      qs.length > 1 ? counter(qi + 1, qs.length) : null
    );
    ctx.prompt(sayText);
  };
  show();
}

// ---------- 3. URUT: menyusun langkah / suku kata ----------
// Siswa mengetuk kartu sesuai urutan. Satu aktivitas boleh berisi beberapa "rounds".
function urut(act, ctx) {
  const rounds = act.rounds || [act];
  let ri = 0;
  const next = () => (++ri < rounds.length ? show() : ctx.done());

  const show = () => {
    const r = rounds[ri];
    const steps = r.steps.map((s, i) => ({ ...s, i }));
    const kata = steps.every((s) => !s.emoji); // mode suku kata: tampil berjajar
    let pool = shuffle(steps);
    while (steps.length > 1 && pool.every((s, k) => s.i === k)) pool = shuffle(steps);
    let nextI = 0;
    let tries = 0;

    const slots = steps.map((_, k) => h('div', { class: 'slot' }, h('span', { class: 'slot-no' }, String(k + 1))));
    const btns = new Map();
    const poolEl = h(
      'div',
      { class: `pool ${kata ? 'kata' : ''}` },
      pool.map((s) => {
        const b = h('button', { class: 'opsi kecil', 'aria-label': s.say || s.label || s.big }, visual(s, 'sm'));
        b.addEventListener('click', () => pick(s, b));
        btns.set(s.i, b);
        return b;
      })
    );
    const after = h('div', { class: 'setelah' });

    function pick(s, b) {
      if (nextI >= steps.length) return;
      if (s.i === nextI) {
        ctx.correct(tries === 0);
        fill(slots[nextI], h('span', { class: 'slot-no' }, String(nextI + 1)), visual(s, 'sm'));
        slots[nextI].classList.add('isi');
        b.remove();
        nextI++;
        tries = 0;
        btns.forEach((x) => x.classList.remove('petunjuk'));
        if (nextI === steps.length) {
          ctx.say(r.doneSay || `${pujian()} Urutannya benar.`);
          fill(after, nextBtn(next));
        } else {
          ctx.say(s.say || s.label || s.big);
        }
      } else {
        tries++;
        ctx.wrong();
        b.classList.remove('goyang');
        void b.offsetWidth; // ulang animasi
        b.classList.add('goyang');
        ctx.say(nextI === 0 ? 'Coba lagi. Mana yang pertama?' : 'Coba lagi. Mana yang berikutnya?');
        if (tries >= 2) btns.get(nextI).classList.add('petunjuk');
      }
    }

    const sayText = r.say || r.prompt;
    fill(ctx.stage, 
      promptBar(r.prompt, sayText, ctx),
      r.visual ? h('div', { class: 'soal-visual' }, visual(r.visual, 'lg')) : null,
      h('div', { class: `slots ${kata ? 'kata' : ''}` }, slots),
      poolEl,
      after,
      rounds.length > 1 ? counter(ri + 1, rounds.length) : null
    );
    ctx.prompt(sayText);
  };
  show();
}

// ---------- 4. BAYAR: simulasi membayar dengan uang pas ----------
function pecahUang(n, money) {
  const out = [];
  for (const v of [...money].sort((a, b) => b - a)) while (n >= v) out.push(v), (n -= v);
  return out;
}

function bayar(act, ctx) {
  const qs = act.questions;
  let qi = 0;
  const next = () => (++qi < qs.length ? show() : ctx.done());

  const show = () => {
    const q = qs[qi];
    const money = q.money || act.money;
    let tray = [];
    let tries = 0;
    let locked = false;
    const sum = () => tray.reduce((a, b) => a + b, 0);

    const trayEl = h('div', { class: 'baki' });
    const totalEl = h('div', { class: 'jumlah' });
    const infoEl = h('div', { class: 'info-bayar', 'aria-live': 'polite' });
    const after = h('div', { class: 'setelah' });

    function draw() {
      fill(trayEl, 
        ...(tray.length
          ? tray.map((v, k) =>
              h(
                'button',
                {
                  class: 'uang-btn',
                  'aria-label': 'Ambil kembali ' + sebutRupiah(v),
                  onclick: () => {
                    if (locked) return;
                    tray.splice(k, 1);
                    draw();
                    ctx.say('Jumlahnya ' + sebutRupiah(sum()));
                  },
                },
                noteEl(v)
              )
            )
          : [h('span', { class: 'baki-kosong' }, 'Ketuk uang di bawah untuk membayar')])
      );
      totalEl.textContent = 'Jumlah uangmu: ' + rupiah(sum());
    }

    function add(v) {
      if (locked || tray.length >= 15) return;
      tray.push(v);
      tray.sort((a, b) => b - a);
      draw();
      ctx.say('Jumlahnya ' + sebutRupiah(sum()));
    }

    function pay() {
      if (locked) return;
      const s = sum();
      if (s === q.price) {
        locked = true;
        ctx.correct(tries === 0);
        infoEl.textContent = '✔️ Uangnya pas!';
        ctx.say(`${pujian()} Uangnya pas.`);
        fill(after, nextBtn(next));
        return;
      }
      tries++;
      ctx.wrong();
      if (s < q.price) {
        infoEl.textContent = `Uangnya kurang ${rupiah(q.price - s)}`;
        ctx.say('Uangnya masih kurang. Tambah lagi, ya.');
      } else {
        infoEl.textContent = `Uangnya lebih ${rupiah(s - q.price)}`;
        ctx.say('Uangnya terlalu banyak. Ketuk uang di baki untuk mengambil kembali.');
      }
      if (tries >= 2) {
        infoEl.append(
          h('div', { class: 'petunjuk-uang' }, h('span', {}, 'Petunjuk: '), pecahUang(q.price, money).map((v) => noteEl(v)))
        );
      }
    }

    const label = q.item.label;
    const prompt = q.prompt || `Bayar ${label.toLowerCase()} dengan uang pas.`;
    const sayText = q.say || `Harga ${label.toLowerCase()} ${sebutRupiah(q.price)}. Ketuk uang untuk membayar.`;

    fill(ctx.stage, 
      promptBar(prompt, sayText, ctx),
      h(
        'div',
        { class: 'barang' },
        visual({ emoji: q.item.emoji, label }, 'lg'),
        h('div', { class: 'harga' }, h('small', {}, 'Harga'), rupiah(q.price))
      ),
      h('div', { class: 'area-bayar' }, h('div', { class: 'baki-judul' }, '🧺 Uang yang kamu berikan'), trayEl, totalEl),
      infoEl,
      h(
        'div',
        { class: 'dompet' },
        money.map((v) => h('button', { class: 'uang-btn', 'aria-label': sebutRupiah(v), onclick: () => add(v) }, noteEl(v)))
      ),
      h(
        'div',
        { class: 'navigasi' },
        h('button', { class: 'btn btn-biasa', onclick: () => !locked && ((tray = []), draw(), (infoEl.textContent = '')) }, '↩️ Ulangi'),
        h('button', { class: 'btn btn-utama', onclick: pay }, '💵 Bayar')
      ),
      after,
      qs.length > 1 ? counter(qi + 1, qs.length) : null
    );
    draw();
    ctx.prompt(sayText);
  };
  show();
}

export const ACTIVITIES = { kenal, pilih, urut, bayar };

export const ACTIVITY_NAMES = {
  kenal: 'Kartu pengenalan',
  pilih: 'Pilihan bergambar',
  urut: 'Menyusun urutan',
  bayar: 'Simulasi membayar',
};

// Template aktivitas. Setiap template menerima (act, ctx):
//   ctx.stage            elemen tempat menggambar
//   ctx.instruct(t, s)   tampilkan instruksi di gelembung maskot (t) dan bacakan (s, opsional)
//   ctx.say(t, mood)     ucapkan sekarang (mood: 'ceria' | 'lembut')
//   ctx.correct(first, el) jawaban benar (first = benar pada percobaan pertama), el = posisi efek
//   ctx.wrong()          percobaan yang belum tepat
//   ctx.done()           aktivitas selesai
//
// Prinsip "errorless learning": jawaban keliru tidak diberi tanda merah/silang;
// setelah 2 kali mencoba, tempat/jawaban yang benar diberi sorotan.

import { h, fill, shuffle, rupiah, sebutRupiah } from './util.js';
import { visual, uangEl, uangValue } from './visual.js';
import { draggable, dropzone } from './dnd.js';

const PUJIAN = [
  'Yeay, betul!',
  'Wah, hebat sekali!',
  'Hore! Kamu pintar!',
  'Keren! Jawabanmu benar!',
  'Mantap! Kamu bisa!',
  'Luar biasa! Tepuk tangan!',
  'Betul sekali! Ciko senang!',
];
const AJAK = [
  'Hmm, belum tepat. Ayo coba lagi, kamu pasti bisa!',
  'Hampir! Coba yang lain, ya.',
  'Tidak apa-apa. Ayo kita coba sekali lagi!',
  'Pelan-pelan saja. Coba lagi, ya.',
];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const pujian = () => pick(PUJIAN);
export const ajakan = () => pick(AJAK);

const counter = (i, n) => h('div', { class: 'penghitung' }, `${i} dari ${n}`);
const nextBtn = (onclick, label = 'Lanjut ➡️') => h('button', { class: 'btn btn-utama btn-besar', onclick }, label);
const sayOf = (x) => x.say || x.label || x.word || x.big || '';

function pulse(el, cls = 'petunjuk') {
  el?.classList.add(cls);
}

/** Mengulang daftar soal/ronde; show(item, index, next). */
function rounds(list, show, ctx) {
  let i = 0;
  const next = () => (++i < list.length ? show(list[i], i, next) : ctx.done());
  show(list[0], 0, next);
}

// ======================= 1. KENAL =======================
function kenal(act, ctx) {
  let i = 0;
  const show = () => {
    const it = act.items[i];
    const sayText = sayOf(it);
    const last = i === act.items.length - 1;
    fill(
      ctx.stage,
      h('button', { class: 'kartu-kenal muncul', 'aria-label': sayText, onclick: () => ctx.say(sayText) }, visual(it, 'xl')),
      counter(i + 1, act.items.length),
      h(
        'div',
        { class: 'navigasi' },
        h('button', { class: 'btn btn-biasa', disabled: i === 0, onclick: () => (i--, show()) }, '⬅️ Kembali'),
        nextBtn(() => (last ? ctx.done() : (i++, show())), last ? 'Selesai ✅' : 'Lanjut ➡️')
      )
    );
    ctx.instruct(act.prompt || 'Lihat dan dengarkan, ya!', sayText);
  };
  show();
}

// ======================= 2. FLASHCARD (kartu bolak-balik) =======================
function flashcard(act, ctx) {
  let i = 0;
  const show = () => {
    const c = act.cards[i];
    const last = i === act.cards.length - 1;
    const sayText = c.say || c.word;
    const pic = { photo: c.photo, emoji: c.emoji, svg: c.svg, uang: c.uang, count: c.count, blok: c.blok };
    const nextB = nextBtn(() => (last ? ctx.done() : (i++, show())), last ? 'Selesai ✅' : 'Lanjut ➡️');
    nextB.disabled = true;
    const card = h(
      'button',
      { class: 'fc', 'aria-label': 'Ketuk untuk membalik kartu' },
      h(
        'div',
        { class: 'fc-isi' },
        h('div', { class: 'fc-muka fc-depan' }, visual(pic, 'xl'), h('span', { class: 'fc-tanda' }, '🔄 Ketuk aku!')),
        h('div', { class: 'fc-muka fc-belakang' }, visual(pic, 'md'), h('div', { class: 'fc-kata' }, visual({ big: c.word, hl: c.hl }, 'xl')), c.info ? h('p', { class: 'fc-info' }, c.info) : null)
      )
    );
    card.addEventListener('click', () => {
      card.classList.toggle('balik');
      if (card.classList.contains('balik')) {
        ctx.say(sayText, 'ceria');
        nextB.disabled = false;
      }
    });
    fill(
      ctx.stage,
      card,
      counter(i + 1, act.cards.length),
      h('div', { class: 'navigasi' }, h('button', { class: 'btn btn-biasa', disabled: i === 0, onclick: () => (i--, show()) }, '⬅️ Kembali'), nextB)
    );
    ctx.instruct(act.prompt || 'Gambar apa ini? Ketuk kartunya untuk membalik!');
  };
  show();
}

// ======================= 3. PILIH (pilihan ganda) =======================
// Opsi PERTAMA = jawaban benar (urutan diacak saat tampil).
function pilih(act, ctx) {
  const qs = act.acak ? shuffle(act.questions) : act.questions;
  rounds(
    qs,
    (q, qi, next) => {
      let tries = 0;
      let locked = false;
      const opts = shuffle(q.options.map((o, idx) => ({ ...o, ok: idx === 0 })));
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
          ctx.correct(tries === 0, b);
          if (q.explain) {
            ctx.say(`${pujian()} ${q.explain}`, 'ceria');
            fill(after, h('p', { class: 'penjelasan' }, '💡 ', q.explain), nextBtn(next));
          } else {
            ctx.say(pujian(), 'ceria');
            setTimeout(next, 1700);
          }
        } else {
          tries++;
          ctx.wrong();
          b.classList.add('redup');
          b.disabled = true;
          ctx.say(q.hint || ajakan(), 'lembut');
          if (tries >= 2) pulse(buttons[opts.findIndex((x) => x.ok)]);
        }
      }
      fill(
        ctx.stage,
        q.visual ? h('div', { class: 'soal-visual muncul' }, visual(q.visual, 'lg')) : null,
        h('div', { class: `opsi-grid n${opts.length}` }, buttons),
        after,
        qs.length > 1 ? counter(qi + 1, qs.length) : null
      );
      ctx.instruct(q.prompt, sayText);
    },
    ctx
  );
}

// ======================= 4. URUT (puzzle digeser ke urutan yang benar) =======================
function urut(act, ctx) {
  const list = act.rounds || [act];
  rounds(
    list,
    (r, ri, next) => {
      const steps = r.steps.map((s, i) => ({ ...s, i }));
      const kata = steps.every((s) => !s.emoji && !s.photo && !s.svg && !s.uang);
      let pool = shuffle(steps);
      while (steps.length > 1 && pool.every((s, k) => s.i === k)) pool = shuffle(steps);
      const tries = steps.map(() => 0);
      let filled = 0;
      const after = h('div', { class: 'setelah' });

      const slots = steps.map((_, k) => {
        const z = h('div', { class: `slot ${kata ? 'slot-kata' : ''}` }, h('span', { class: 'slot-no' }, String(k + 1)));
        z._idx = k;
        dropzone(z);
        return z;
      });
      const pieces = pool.map((s) => {
        const el = h('div', { class: `keping ${kata ? 'keping-kata' : ''}`, role: 'button', tabindex: '0', 'aria-label': sayOf(s) }, visual(s, 'sm'));
        draggable(el, {
          onDrop: (z) => {
            if (z._idx === undefined || z.classList.contains('isi')) return false;
            if (z._idx !== s.i) {
              tries[s.i]++;
              ctx.wrong();
              ctx.say(kata ? 'Hmm, bukan di situ. Coba tempat lain, ya.' : `Bukan langkah ke-${z._idx + 1}. Coba lagi, ya.`, 'lembut');
              if (tries[s.i] >= 2) pulse(slots[s.i]);
              return false;
            }
            fill(z, h('span', { class: 'slot-no' }, String(s.i + 1)), el);
            el.classList.add('terkunci');
            z.classList.add('isi');
            z.classList.remove('petunjuk');
            ctx.correct(tries[s.i] === 0, z);
            filled++;
            if (filled === steps.length) {
              ctx.say(r.doneSay || `${pujian()} Urutannya sudah benar!`, 'ceria');
              fill(after, nextBtn(next));
            } else ctx.say(sayOf(s));
            return true;
          },
        });
        return el;
      });

      fill(
        ctx.stage,
        r.visual ? h('div', { class: 'soal-visual muncul' }, visual(r.visual, 'lg')) : null,
        h('div', { class: `slots ${kata ? 'slots-kata' : ''}` }, slots),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser kepingan ke kotak bernomor'),
        h('div', { class: `pool ${kata ? 'pool-kata' : ''}` }, pieces),
        after,
        list.length > 1 ? counter(ri + 1, list.length) : null
      );
      ctx.instruct(r.prompt, r.say || r.prompt);
    },
    ctx
  );
}

// ======================= 5. PUZZLE GAMBAR =======================
function puzzle(act, ctx) {
  rounds(
    act.rounds,
    (r, ri, next) => {
      const cols = r.cols || 2;
      const rows = r.rows || 2;
      const n = cols * rows;
      const src = `/img/hewan/${r.photo}.webp`;
      const tries = Array(n).fill(0);
      let filled = 0;
      const after = h('div', { class: 'setelah' });
      const board = h('div', { class: 'papan-puzzle', style: `--cols:${cols};--bg:url('${src}')` });
      const tray = h('div', { class: 'baki-puzzle', style: `--cols:${cols}` });

      const bgPos = (k) => {
        const c = k % cols;
        const rr = Math.floor(k / cols);
        return `${cols > 1 ? (c / (cols - 1)) * 100 : 0}% ${rows > 1 ? (rr / (rows - 1)) * 100 : 0}%`;
      };
      const cells = Array.from({ length: n }, (_, k) => {
        const z = h('div', { class: 'sel-puzzle' });
        z._idx = k;
        dropzone(z);
        return z;
      });
      board.append(...cells);

      let order = shuffle([...Array(n).keys()]);
      while (order.every((k, i) => k === i)) order = shuffle(order);
      const pieces = order.map((k) => {
        const el = h('div', {
          class: 'keping-foto',
          role: 'button',
          tabindex: '0',
          'aria-label': `Kepingan ${k + 1}`,
          style: `background-image:url('${src}');background-size:${cols * 100}% ${rows * 100}%;background-position:${bgPos(k)}`,
        });
        draggable(el, {
          onDrop: (z) => {
            if (z._idx === undefined || z.classList.contains('isi') || !z.classList.contains('sel-puzzle')) return false;
            if (z._idx !== k) {
              tries[k]++;
              ctx.wrong();
              ctx.say('Hmm, kepingannya tidak cocok di situ. Coba lagi, ya.', 'lembut');
              if (tries[k] >= 2) pulse(cells[k]);
              return false;
            }
            z.append(el);
            el.classList.add('terkunci');
            z.classList.add('isi');
            z.classList.remove('petunjuk');
            ctx.correct(tries[k] === 0, z);
            filled++;
            if (filled === n) {
              board.classList.add('utuh');
              ctx.say(`Hore! Gambarnya utuh! Ini ${r.label.toLowerCase()}. ${r.say || ''}`, 'ceria');
              fill(after, h('div', { class: 'nama-puzzle' }, r.label), nextBtn(next));
            }
            return true;
          },
        });
        return el;
      });
      tray.append(...pieces);

      // Samakan perbandingan sisi papan dengan foto agar tidak gepeng.
      const img = new Image();
      img.onload = () => {
        const ratio = img.naturalWidth / img.naturalHeight;
        board.style.aspectRatio = String(ratio);
        tray.style.setProperty('--ratio', String(ratio * (rows / cols)));
      };
      img.src = src;

      fill(
        ctx.stage,
        board,
        h('div', { class: 'petunjuk-seret' }, '👆 Geser kepingan ke papan'),
        tray,
        after,
        act.rounds.length > 1 ? counter(ri + 1, act.rounds.length) : null
      );
      ctx.instruct(r.prompt || 'Ayo susun puzzle gambarnya!');
    },
    ctx
  );
}

// ======================= 6. KELOMPOK (seret ke tempat yang benar) =======================
function kelompok(act, ctx) {
  const list = act.rounds || [act];
  rounds(
    list,
    (r, ri, next) => {
      const items = shuffle(r.items);
      let placed = 0;
      const tries = new Map();
      const after = h('div', { class: 'setelah' });
      const bins = r.groups.map((g) => {
        const content = h('div', { class: 'wadah-isi' });
        const z = h('div', { class: 'wadah' }, h('div', { class: 'wadah-kepala' }, visual({ ...g, label: undefined }, 'sm'), h('b', {}, g.label)), content);
        z._group = g.id;
        z._content = content;
        dropzone(z);
        return z;
      });
      const pieces = items.map((it) => {
        const el = h('div', { class: 'keping', role: 'button', tabindex: '0', 'aria-label': sayOf(it) }, visual(it, 'sm'));
        draggable(el, {
          onDrop: (z) => {
            if (!z._group) return false;
            if (z._group !== it.group) {
              const t = (tries.get(it) || 0) + 1;
              tries.set(it, t);
              ctx.wrong();
              ctx.say(it.hint || ajakan(), 'lembut');
              if (t >= 2) pulse(bins.find((b) => b._group === it.group));
              return false;
            }
            z._content.append(el);
            el.classList.add('terkunci', 'kecil');
            bins.forEach((b) => b.classList.remove('petunjuk'));
            ctx.correct(!tries.get(it), z);
            ctx.say(it.sayOk || `${pujian()} ${sayOf(it)}.`, 'ceria');
            placed++;
            if (placed === items.length) {
              setTimeout(() => ctx.say(r.doneSay || 'Hebat! Semuanya sudah di tempat yang benar!', 'ceria'), 900);
              fill(after, nextBtn(next));
            }
            return true;
          },
        });
        return el;
      });
      fill(
        ctx.stage,
        h('div', { class: `wadah-grid n${bins.length}` }, bins),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser gambar ke tempat yang benar'),
        h('div', { class: 'pool' }, pieces),
        after,
        list.length > 1 ? counter(ri + 1, list.length) : null
      );
      ctx.instruct(r.prompt, r.say || r.prompt);
    },
    ctx
  );
}

// ======================= 7. COCOK (seret kata ke gambarnya) =======================
function cocok(act, ctx) {
  const list = act.rounds || [act];
  rounds(
    list,
    (r, ri, next) => {
      const pairs = r.pairs.map((p, i) => ({ ...p, i }));
      const tries = pairs.map(() => 0);
      let done = 0;
      const after = h('div', { class: 'setelah' });
      const targets = pairs.map((p) => {
        const slot = h('div', { class: 'slot-kata-kecil' }, '?');
        const card = h('div', { class: 'target-cocok' }, visual({ ...p, word: undefined, label: undefined }, 'md'), slot);
        card._idx = p.i;
        card._slot = slot;
        dropzone(card);
        return card;
      });
      const chips = shuffle(pairs).map((p) => {
        const el = h('div', { class: 'chip-kata', role: 'button', tabindex: '0' }, p.word);
        draggable(el, {
          onDrop: (z) => {
            if (z._idx === undefined || z.classList.contains('isi')) return false;
            if (z._idx !== p.i) {
              tries[p.i]++;
              ctx.wrong();
              ctx.say('Hmm, tulisannya belum cocok dengan gambar itu. Baca lagi pelan-pelan, ya.', 'lembut');
              if (tries[p.i] >= 2) pulse(targets[p.i]);
              return false;
            }
            fill(z._slot, el);
            el.classList.add('terkunci');
            z.classList.add('isi');
            z.classList.remove('petunjuk');
            ctx.correct(tries[p.i] === 0, z);
            ctx.say(`${pujian()} ${p.say || p.word.toLowerCase()}.`, 'ceria');
            done++;
            if (done === pairs.length) fill(after, nextBtn(next));
            return true;
          },
        });
        return el;
      });
      fill(
        ctx.stage,
        h('div', { class: 'cocok-grid' }, targets),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser tulisan ke gambar yang cocok'),
        h('div', { class: 'pool pool-kata' }, chips),
        after,
        list.length > 1 ? counter(ri + 1, list.length) : null
      );
      ctx.instruct(r.prompt || 'Baca tulisannya, lalu geser ke gambar yang cocok!');
    },
    ctx
  );
}

// ======================= 8. LENGKAPI (seret huruf ke kata) =======================
function lengkapi(act, ctx) {
  const qs = act.acak ? shuffle(act.questions) : act.questions;
  rounds(
    qs,
    (q, qi, next) => {
      const word = q.word.toUpperCase();
      const blank = q.blank ?? word.indexOf(q.letter);
      const answer = word[blank];
      let tries = 0;
      const boxes = [...word].map((ch, k) => {
        if (k !== blank) return h('span', { class: 'huruf' }, ch);
        const z = h('span', { class: 'huruf kosong' }, '?');
        z._blank = true;
        dropzone(z);
        return z;
      });
      const chips = shuffle(q.choices).map((ch) => {
        const el = h('div', { class: 'chip-huruf', role: 'button', tabindex: '0', 'aria-label': `Huruf ${ch}` }, ch);
        draggable(el, {
          onDrop: (z) => {
            if (!z._blank || z.classList.contains('isi')) return false;
            if (ch !== answer) {
              tries++;
              ctx.wrong();
              ctx.say(`Hmm, bukan huruf ${ch.toLowerCase()}. Coba huruf yang lain, ya.`, 'lembut');
              if (tries >= 2) chipsEls.forEach((c) => c.textContent === answer && pulse(c));
              return false;
            }
            fill(z, ch);
            z.classList.add('isi');
            el.remove();
            ctx.correct(tries === 0, z);
            ctx.say(`${pujian()} ${q.say || q.word.toLowerCase()}!`, 'ceria');
            setTimeout(next, 2000);
            return true;
          },
        });
        return el;
      });
      const chipsEls = chips;
      fill(
        ctx.stage,
        h('div', { class: 'soal-visual muncul' }, visual({ photo: q.photo, emoji: q.emoji, svg: q.svg, uang: q.uang }, 'lg')),
        h('div', { class: 'kata-lengkapi' }, boxes),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser huruf ke kotak tanda tanya'),
        h('div', { class: 'pool pool-huruf' }, chips),
        qs.length > 1 ? counter(qi + 1, qs.length) : null
      );
      ctx.instruct(q.prompt || 'Huruf apa yang hilang?', q.promptSay || `Ini ${q.say || q.word.toLowerCase()}. Huruf apa yang hilang?`);
    },
    ctx
  );
}

// ======================= 9. BAYAR (seret uang ke baki) =======================
function pecahUang(n, tokens) {
  const out = [];
  for (const t of [...tokens].sort((a, b) => uangValue(b) - uangValue(a))) while (n >= uangValue(t)) out.push(t), (n -= uangValue(t));
  return out;
}

function bayar(act, ctx) {
  rounds(
    act.questions,
    (q, qi, next) => {
      const money = q.money || act.money;
      let tray = [];
      let tries = 0;
      let locked = false;
      const sum = () => tray.reduce((a, t) => a + uangValue(t), 0);
      const trayEl = h('div', { class: 'baki' });
      const area = h('div', { class: 'area-bayar' }, h('div', { class: 'baki-judul' }, '🧺 Taruh uangmu di sini'), trayEl);
      area._tray = true;
      dropzone(area);
      const totalEl = h('div', { class: 'jumlah' });
      const infoEl = h('div', { class: 'info-bayar', 'aria-live': 'polite' });
      const after = h('div', { class: 'setelah' });

      function draw() {
        fill(
          trayEl,
          tray.length
            ? tray.map((t, k) =>
                h(
                  'button',
                  {
                    class: 'uang-btn',
                    'aria-label': 'Ambil kembali ' + sebutRupiah(uangValue(t)),
                    onclick: (e) => {
                      e.stopPropagation();
                      if (locked) return;
                      tray.splice(k, 1);
                      draw();
                      ctx.say('Jumlahnya ' + sebutRupiah(sum()));
                    },
                  },
                  uangEl(t)
                )
              )
            : h('span', { class: 'baki-kosong' }, 'Geser atau ketuk uang di bawah')
        );
        totalEl.textContent = 'Jumlah uangmu: ' + rupiah(sum());
      }
      function add(t) {
        if (locked || tray.length >= 15) return false;
        tray.push(t);
        tray.sort((a, b) => uangValue(b) - uangValue(a));
        draw();
        ctx.say('Jumlahnya ' + sebutRupiah(sum()));
        return true;
      }
      function pay() {
        if (locked) return;
        const s = sum();
        if (s === q.price) {
          locked = true;
          ctx.correct(tries === 0, area);
          infoEl.textContent = '✔️ Uangnya pas!';
          ctx.say(`${pujian()} Uangnya pas!`, 'ceria');
          fill(after, nextBtn(next));
          return;
        }
        tries++;
        ctx.wrong();
        if (s < q.price) {
          infoEl.textContent = `Uangnya kurang ${rupiah(q.price - s)}`;
          ctx.say('Uangnya masih kurang. Tambah lagi, ya.', 'lembut');
        } else {
          infoEl.textContent = `Uangnya lebih ${rupiah(s - q.price)}`;
          ctx.say('Uangnya terlalu banyak. Ketuk uang di baki untuk mengambilnya kembali.', 'lembut');
        }
        if (tries >= 2) infoEl.append(h('div', { class: 'petunjuk-uang' }, h('span', {}, 'Petunjuk: '), pecahUang(q.price, money).map(uangEl)));
      }

      const wallet = money.map((t) => {
        const el = h('div', { class: 'uang-btn dompet-item', role: 'button', tabindex: '0', 'aria-label': sebutRupiah(uangValue(t)) }, uangEl(t));
        draggable(el, { onDrop: (z) => (z._tray ? add(t) : false), onTap: () => add(t) });
        return el;
      });

      const label = q.item.label;
      fill(
        ctx.stage,
        h('div', { class: 'barang muncul' }, visual({ ...q.item }, 'lg'), h('div', { class: 'harga' }, h('small', {}, 'Harga'), rupiah(q.price))),
        area,
        totalEl,
        infoEl,
        h('div', { class: 'dompet' }, wallet),
        h(
          'div',
          { class: 'navigasi' },
          h('button', { class: 'btn btn-biasa', onclick: () => !locked && ((tray = []), draw(), (infoEl.textContent = '')) }, '↩️ Ulangi'),
          h('button', { class: 'btn btn-utama', onclick: pay }, '💵 Bayar')
        ),
        after,
        act.questions.length > 1 ? counter(qi + 1, act.questions.length) : null
      );
      draw();
      ctx.instruct(q.prompt || `Bayar ${label.toLowerCase()} dengan uang pas!`, q.say || `Harga ${label.toLowerCase()} ${sebutRupiah(q.price)}. Geser uang ke baki, lalu tekan bayar.`);
    },
    ctx
  );
}

export const ACTIVITIES = { kenal, flashcard, pilih, urut, puzzle, kelompok, cocok, lengkapi, bayar };

export const ACTIVITY_NAMES = {
  kenal: 'Kartu pengenalan',
  flashcard: 'Flashcard (kartu bolak-balik)',
  pilih: 'Pilihan bergambar',
  urut: 'Puzzle urutan (seret)',
  puzzle: 'Puzzle gambar (seret)',
  kelompok: 'Mengelompokkan (seret)',
  cocok: 'Mencocokkan kata & gambar (seret)',
  lengkapi: 'Melengkapi huruf (seret)',
  bayar: 'Simulasi membayar (seret uang)',
};

// Template aktivitas. Setiap template menerima (act, ctx):
//   ctx.stage            elemen tempat menggambar
//   ctx.instruct(t, s)   tampilkan instruksi di gelembung maskot (t) dan bacakan (s, opsional)
//   ctx.say(t, mood)     ucapkan sekarang (mood: 'ceria' | 'lembut')
//   ctx.correct(first, el) jawaban benar (first = benar pada percobaan pertama), el = posisi efek
//   ctx.wrong()          percobaan yang belum tepat
//   ctx.done()           aktivitas selesai
//   ctx.state            simpanan (autosave) aktivitas ini; ubah isinya lalu panggil ctx.save()
//   ctx.alive()          false bila siswa sudah keluar dari layar kuis
//
// Jawaban benar ditandai hijau, jawaban salah ditandai merah. Siswa selalu boleh mencoba lagi,
// dan setelah 2 kali mencoba, tempat/jawaban yang benar diberi sorotan.

import { h, fill, shuffle, rupiah, sebutRupiah, namaHuruf } from './util.js';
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

/**
 * Mengulang daftar soal/ronde; show(item, index, next, rs).
 * rs = simpanan ronde yang sedang berjalan. rs.selesai = true berarti sudah dijawab benar.
 */
function rounds(list, show, ctx) {
  const st = ctx.state;
  st.i ??= 0;
  st.r ??= {};
  if (st.r.selesai) {
    // Ditutup tepat setelah menjawab benar: lanjut ke soal berikutnya.
    st.i++;
    st.r = {};
  }
  const buka = () => (st.i < list.length ? show(list[st.i], st.i, next, st.r) : ctx.done());
  const next = () => {
    if (!ctx.alive()) return;
    st.i++;
    st.r = {};
    ctx.save();
    buka();
  };
  buka();
}

/** Urutan acak yang ikut disimpan, supaya letaknya tidak berubah saat kuis dilanjutkan. */
const urutanAcak = (n) => shuffle([...Array(n).keys()]);
function soalAcak(act, ctx) {
  if (!act.acak) return act.questions;
  ctx.state.soal ??= urutanAcak(act.questions.length);
  return ctx.state.soal.map((k) => act.questions[k]);
}

/**
 * Papan seret bebas, dipakai oleh urut, puzzle, kelompok, cocok, dan lengkapi.
 *  - Kepingan boleh ditaruh di kotak MANA SAJA, tidak harus berurutan, dan bisa dipindah kapan saja.
 *  - Kepingan tetap di tempat ia ditaruh: hijau bila tepat, merah bila belum tepat.
 *  - Kotak yang sudah terisi: isinya bertukar tempat dengan kepingan yang datang.
 *  - Setiap kepingan punya "rumah" di wadah bawah, jadi kepingan lain tidak pernah bergeser sendiri.
 *
 * items: [{ el, bantu? }]            kepingan (bantu = true: pengecoh, tidak harus dipakai)
 * zones: [{ el, isi, banyak? }]      kotak tujuan; isi = elemen penampung; banyak = boleh lebih dari satu
 * cocok(i, z)                        true bila kepingan ke-i tepat di kotak ke-z
 */
function papanSeret(ctx, rs, { items, zones, pool, cocok, satuSoal = false, benar, salah, selesai }) {
  rs.o ??= urutanAcak(items.length); // urutan kepingan di wadah
  rs.p ??= {}; // posisi: kepingan -> kotak
  rs.t ??= {}; // berapa kali keliru
  rs.s ??= []; // kepingan yang sudah dinilai
  const adaDi = (z) => items.findIndex((_, i) => rs.p[i] === z);
  const tepat = (i) => rs.p[i] !== undefined && cocok(i, rs.p[i]);

  pool.setAttribute('data-asal', '');
  dropzone(pool);
  zones.forEach((z) => dropzone(z.el));
  rs.o.forEach((i, k) => {
    const it = items[i];
    it.el.classList.add(`w${(k % 5) + 1}`);
    it.rumah = h('div', { class: 'rumah' }, it.el);
    pool.append(it.rumah);
    draggable(it.el, {
      onDrop: (el) => {
        if (rs.selesai) return false;
        if (el === pool) return pindah(i, undefined);
        const z = zones.findIndex((x) => x.el === el);
        return z >= 0 && pindah(i, z);
      },
    });
  });

  function taruh(i) {
    const { el, rumah } = items[i];
    const z = rs.p[i];
    if (z === undefined) {
      rumah.append(el);
      return;
    }
    if (el.parentNode === rumah) {
      // Kunci ukuran rumah yang ditinggalkan supaya kepingan lain tidak bergeser.
      rumah.style.minHeight = rumah.offsetHeight + 'px';
      if (getComputedStyle(pool).display === 'flex') rumah.style.minWidth = rumah.offsetWidth + 'px';
    }
    zones[z].isi.append(el);
  }

  function warnai() {
    items.forEach(({ el }, i) => {
      el.classList.toggle('tepat', tepat(i));
      el.classList.toggle('keliru', rs.p[i] !== undefined && !tepat(i));
    });
    zones.forEach((z, k) => {
      if (z.banyak) return;
      const i = adaDi(k);
      z.el.classList.toggle('isi', i >= 0 && tepat(i));
      z.el.classList.toggle('salah', i >= 0 && !tepat(i));
    });
  }

  function nilai(i) {
    if (!tepat(i) || rs.s.includes(i)) return;
    rs.s.push(i);
    const keliru = satuSoal ? Object.values(rs.t).reduce((a, b) => a + b, 0) : rs.t[i] || 0;
    ctx.correct(!keliru, zones[rs.p[i]].el);
  }

  function pindah(i, z) {
    const dari = rs.p[i];
    if (dari === z) return true;
    const tamu = z !== undefined && !zones[z].banyak ? adaDi(z) : -1;
    if (z === undefined) delete rs.p[i];
    else rs.p[i] = z;
    if (tamu >= 0) {
      if (dari === undefined) delete rs.p[tamu];
      else rs.p[tamu] = dari;
      taruh(tamu);
    }
    taruh(i);
    warnai();
    zones.forEach((x) => x.el.classList.remove('petunjuk'));
    items.forEach((x) => x.el.classList.remove('petunjuk'));

    if (z !== undefined) {
      nilai(i);
      if (tamu >= 0) nilai(tamu);
      if (!tepat(i)) {
        rs.t[i] = (rs.t[i] || 0) + 1;
        ctx.wrong();
        salah(i, z);
        const total = satuSoal ? Object.values(rs.t).reduce((a, b) => a + b, 0) : rs.t[i];
        if (total >= 2) {
          if (satuSoal) items.forEach((x, k) => cocok(k, z) && pulse(x.el));
          else zones.forEach((x, k) => cocok(i, k) && !x.el.classList.contains('isi') && pulse(x.el));
        }
      } else if (items.every((x, k) => x.bantu || tepat(k))) {
        rs.selesai = true;
        items.forEach((x) => x.el.classList.add('terkunci'));
        selesai(i);
      } else benar(i);
    }
    ctx.save();
    return true;
  }

  // Pulihkan posisi dari simpanan. Dipanggil setelah papan tampil di layar.
  return () => {
    items.forEach((_, i) => rs.p[i] !== undefined && taruh(i));
    warnai();
  };
}

/** Kunci untuk membandingkan kepingan kembar (mis. "SU" dan "SU" pada kata SUSU). */
const isiSama = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ======================= 1. KENAL =======================
function kenal(act, ctx) {
  const st = ctx.state;
  let i = Math.min(st.i || 0, act.items.length - 1);
  const ke = (n) => {
    i = st.i = n;
    ctx.save();
    show();
  };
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
        h('button', { class: 'btn btn-biasa', disabled: i === 0, onclick: () => ke(i - 1) }, '⬅️ Kembali'),
        nextBtn(() => (last ? ctx.done() : ke(i + 1)), last ? 'Selesai ✅' : 'Lanjut ➡️')
      )
    );
    ctx.instruct(act.prompt || 'Lihat dan dengarkan, ya!', sayText);
  };
  show();
}

// ======================= 2. FLASHCARD (kartu bolak-balik) =======================
function flashcard(act, ctx) {
  const st = ctx.state;
  let i = Math.min(st.i || 0, act.cards.length - 1);
  const ke = (n) => {
    i = st.i = n;
    ctx.save();
    show();
  };
  const show = () => {
    const c = act.cards[i];
    const last = i === act.cards.length - 1;
    const sayText = c.say || c.word;
    const pic = { photo: c.photo, emoji: c.emoji, svg: c.svg, uang: c.uang, count: c.count, blok: c.blok };
    const nextB = nextBtn(() => (last ? ctx.done() : ke(i + 1)), last ? 'Selesai ✅' : 'Lanjut ➡️');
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
      h('div', { class: 'navigasi' }, h('button', { class: 'btn btn-biasa', disabled: i === 0, onclick: () => ke(i - 1) }, '⬅️ Kembali'), nextB)
    );
    ctx.instruct(act.prompt || 'Gambar apa ini? Ketuk kartunya untuk membalik!');
  };
  show();
}

// ======================= 3. PILIH (pilihan ganda) =======================
// Opsi PERTAMA = jawaban benar (urutan diacak saat tampil).
function pilih(act, ctx) {
  const qs = soalAcak(act, ctx);
  rounds(
    qs,
    (q, qi, next, rs) => {
      rs.o ??= urutanAcak(q.options.length); // urutan pilihan
      rs.w ??= []; // pilihan salah yang sudah dicoba
      let locked = false;
      const opts = rs.o.map((idx) => ({ ...q.options[idx], idx, ok: idx === 0 }));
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
          rs.selesai = true;
          ctx.correct(rs.w.length === 0, b);
          ctx.save();
          if (q.explain) {
            ctx.say(`${pujian()} ${q.explain}`, 'ceria');
            fill(after, h('p', { class: 'penjelasan' }, '💡 ', q.explain), nextBtn(next));
          } else {
            ctx.say(pujian(), 'ceria');
            setTimeout(next, 1700);
          }
        } else {
          rs.w.push(o.idx);
          ctx.wrong();
          tandai();
          ctx.say(q.hint || ajakan(), 'lembut');
          ctx.save();
        }
      }
      /** Warna merah pada pilihan yang salah; sorot jawaban benar setelah 2 kali keliru. */
      function tandai() {
        opts.forEach((o, k) => {
          if (!rs.w.includes(o.idx)) return;
          buttons[k].classList.add('salah');
          buttons[k].disabled = true;
        });
        if (rs.w.length >= 2) pulse(buttons[opts.findIndex((x) => x.ok)]);
      }
      tandai();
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
    (r, ri, next, rs) => {
      const steps = r.steps;
      const kata = steps.every((s) => !s.emoji && !s.photo && !s.svg && !s.uang);
      if (!rs.o) {
        const kembar = steps.every((s) => isiSama(s, steps[0]));
        do rs.o = urutanAcak(steps.length);
        while (steps.length > 1 && !kembar && rs.o.every((x, k) => isiSama(steps[x], steps[k])));
      }
      const after = h('div', { class: 'setelah' });
      const zones = steps.map((_, k) => {
        const el = h('div', { class: `slot ${kata ? 'slot-kata' : ''}` }, h('span', { class: 'slot-no' }, String(k + 1)));
        return { el, isi: el };
      });
      const items = steps.map((s) => ({
        el: h('div', { class: `keping ${kata ? 'keping-kata' : ''}`, role: 'button', tabindex: '0', 'aria-label': sayOf(s) }, visual(s, 'sm')),
      }));
      const pool = h('div', { class: `pool ${kata ? 'pool-kata' : ''}` });
      const pulihkan = papanSeret(ctx, rs, {
        items,
        zones,
        pool,
        cocok: (i, z) => isiSama(steps[i], steps[z]),
        benar: (i) => ctx.say(sayOf(steps[i])),
        salah: (i, z) => ctx.say(kata ? 'Hmm, bukan di situ. Coba tempat lain, ya.' : `Bukan langkah ke-${z + 1}. Coba tempat lain, ya.`, 'lembut'),
        selesai: () => {
          ctx.say(r.doneSay || `${pujian()} Urutannya sudah benar!`, 'ceria');
          fill(after, nextBtn(next));
        },
      });
      fill(
        ctx.stage,
        r.visual ? h('div', { class: 'soal-visual muncul' }, visual(r.visual, 'lg')) : null,
        h('div', { class: `slots ${kata ? 'slots-kata' : ''}` }, zones.map((z) => z.el)),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser ke kotak mana saja, boleh mulai dari nomor berapa pun'),
        pool,
        after,
        list.length > 1 ? counter(ri + 1, list.length) : null
      );
      pulihkan();
      ctx.instruct(r.prompt, r.say || r.prompt);
    },
    ctx
  );
}

// ======================= 5. PUZZLE GAMBAR =======================
function puzzle(act, ctx) {
  rounds(
    act.rounds,
    (r, ri, next, rs) => {
      const cols = r.cols || 2;
      const rows = r.rows || 2;
      const n = cols * rows;
      const src = `/img/hewan/${r.photo}.webp`;
      if (!rs.o) do rs.o = urutanAcak(n); while (rs.o.every((k, i) => k === i));
      const after = h('div', { class: 'setelah' });
      const board = h('div', { class: 'papan-puzzle', style: `--cols:${cols};--bg:url('${src}')` });
      const tray = h('div', { class: 'baki-puzzle', style: `--cols:${cols}` });
      const bgPos = (k) => {
        const c = k % cols;
        const rr = Math.floor(k / cols);
        return `${cols > 1 ? (c / (cols - 1)) * 100 : 0}% ${rows > 1 ? (rr / (rows - 1)) * 100 : 0}%`;
      };
      const zones = Array.from({ length: n }, () => {
        const el = h('div', { class: 'sel-puzzle' });
        return { el, isi: el };
      });
      board.append(...zones.map((z) => z.el));
      const items = Array.from({ length: n }, (_, k) => ({
        el: h('div', {
          class: 'keping-foto',
          role: 'button',
          tabindex: '0',
          'aria-label': `Kepingan ${k + 1}`,
          style: `background-image:url('${src}');background-size:${cols * 100}% ${rows * 100}%;background-position:${bgPos(k)}`,
        }),
      }));
      const pulihkan = papanSeret(ctx, rs, {
        items,
        zones,
        pool: tray,
        cocok: (i, z) => i === z,
        benar: () => {},
        salah: () => ctx.say('Hmm, kepingannya belum cocok di situ. Coba tempat lain, ya.', 'lembut'),
        selesai: () => {
          board.classList.add('utuh');
          ctx.say(`Hore! Gambarnya utuh! Ini ${r.label.toLowerCase()}. ${r.say || ''}`, 'ceria');
          fill(after, h('div', { class: 'nama-puzzle' }, r.label), nextBtn(next));
        },
      });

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
        h('div', { class: 'petunjuk-seret' }, '👆 Geser kepingan ke kotak mana saja di papan'),
        tray,
        after,
        act.rounds.length > 1 ? counter(ri + 1, act.rounds.length) : null
      );
      pulihkan();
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
    (r, ri, next, rs) => {
      const after = h('div', { class: 'setelah' });
      const zones = r.groups.map((g) => {
        const isi = h('div', { class: 'wadah-isi' });
        return { isi, banyak: true, el: h('div', { class: 'wadah' }, h('div', { class: 'wadah-kepala' }, visual({ ...g, label: undefined }, 'sm'), h('b', {}, g.label)), isi) };
      });
      const items = r.items.map((it) => ({ el: h('div', { class: 'keping', role: 'button', tabindex: '0', 'aria-label': sayOf(it) }, visual(it, 'sm')) }));
      const pool = h('div', { class: 'pool' });
      const pulihkan = papanSeret(ctx, rs, {
        items,
        zones,
        pool,
        cocok: (i, z) => r.items[i].group === r.groups[z].id,
        benar: (i) => ctx.say(r.items[i].sayOk || `${pujian()} ${sayOf(r.items[i])}.`, 'ceria'),
        salah: (i) => ctx.say(r.items[i].hint || ajakan(), 'lembut'),
        selesai: () => {
          ctx.say(r.doneSay || 'Hebat! Semuanya sudah di tempat yang benar!', 'ceria');
          fill(after, nextBtn(next));
        },
      });
      fill(
        ctx.stage,
        h('div', { class: `wadah-grid n${zones.length}` }, zones.map((z) => z.el)),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser gambar ke tempat yang benar'),
        pool,
        after,
        list.length > 1 ? counter(ri + 1, list.length) : null
      );
      pulihkan();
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
    (r, ri, next, rs) => {
      const { pairs } = r;
      const after = h('div', { class: 'setelah' });
      const zones = pairs.map((p) => {
        const isi = h('div', { class: 'slot-kata-kecil' });
        return { isi, el: h('div', { class: 'target-cocok' }, visual({ ...p, word: undefined, label: undefined }, 'md'), isi) };
      });
      const items = pairs.map((p) => ({ el: h('div', { class: 'chip-kata', role: 'button', tabindex: '0' }, p.word) }));
      const pool = h('div', { class: 'pool pool-kata' });
      const pulihkan = papanSeret(ctx, rs, {
        items,
        zones,
        pool,
        cocok: (i, z) => pairs[i].word === pairs[z].word,
        benar: (i) => ctx.say(`${pujian()} ${pairs[i].say || pairs[i].word.toLowerCase()}.`, 'ceria'),
        salah: () => ctx.say('Hmm, tulisannya belum cocok dengan gambar itu. Lihat lagi pelan-pelan, ya.', 'lembut'),
        selesai: (i) => {
          ctx.say(`${pujian()} ${pairs[i].say || pairs[i].word.toLowerCase()}. Semuanya cocok!`, 'ceria');
          fill(after, nextBtn(next));
        },
      });
      fill(
        ctx.stage,
        h('div', { class: 'cocok-grid' }, zones.map((z) => z.el)),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser tulisan ke gambar yang cocok'),
        pool,
        after,
        list.length > 1 ? counter(ri + 1, list.length) : null
      );
      pulihkan();
      ctx.instruct(r.prompt || 'Baca tulisannya, lalu geser ke gambar yang cocok!');
    },
    ctx
  );
}

// ======================= 8. LENGKAPI (seret huruf ke kata) =======================
function lengkapi(act, ctx) {
  const qs = soalAcak(act, ctx);
  rounds(
    qs,
    (q, qi, next, rs) => {
      const word = q.word.toUpperCase();
      const blank = q.blank ?? word.indexOf(q.letter);
      const answer = word[blank];
      const kotak = h('span', { class: 'huruf kosong' });
      const boxes = [...word].map((ch, k) => (k === blank ? kotak : h('span', { class: 'huruf' }, ch)));
      const items = q.choices.map((ch) => ({
        bantu: ch !== answer,
        el: h('div', { class: 'chip-huruf', role: 'button', tabindex: '0', 'aria-label': `Huruf ${ch}` }, ch),
      }));
      const pool = h('div', { class: 'pool pool-huruf' });
      const pulihkan = papanSeret(ctx, rs, {
        items,
        zones: [{ el: kotak, isi: kotak }],
        pool,
        satuSoal: true,
        cocok: (i) => q.choices[i] === answer,
        benar: () => {},
        salah: (i) => ctx.say(`Hmm, bukan huruf ${namaHuruf(q.choices[i])}. Coba huruf yang lain, ya.`, 'lembut'),
        selesai: () => {
          ctx.say(`${pujian()} ${q.say || q.word.toLowerCase()}!`, 'ceria');
          setTimeout(next, 2000);
        },
      });
      fill(
        ctx.stage,
        h('div', { class: 'soal-visual muncul' }, visual({ photo: q.photo, emoji: q.emoji, svg: q.svg, uang: q.uang }, 'lg')),
        h('div', { class: 'kata-lengkapi' }, boxes),
        h('div', { class: 'petunjuk-seret' }, '👆 Geser huruf ke kotak tanda tanya'),
        pool,
        qs.length > 1 ? counter(qi + 1, qs.length) : null
      );
      pulihkan();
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
    (q, qi, next, rs) => {
      const money = q.money || act.money;
      let tray = (rs.uang ??= []);
      rs.t ??= 0;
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
                      ctx.save();
                      ctx.say('Jumlahnya ' + sebutRupiah(sum()));
                    },
                  },
                  uangEl(t)
                )
              )
            : h('span', { class: 'baki-kosong' }, 'Geser atau ketuk uang di bawah')
        );
        totalEl.textContent = 'Jumlah uangmu: ' + rupiah(sum());
        area.classList.remove('salah');
        infoEl.classList.remove('salah');
      }
      function add(t) {
        if (locked || tray.length >= 15) return false;
        tray.push(t);
        draw();
        ctx.save();
        ctx.say('Jumlahnya ' + sebutRupiah(sum()));
        return true;
      }
      function pay() {
        if (locked) return;
        const s = sum();
        if (s === q.price) {
          locked = true;
          rs.selesai = true;
          area.classList.add('isi');
          ctx.correct(rs.t === 0, area);
          ctx.save();
          infoEl.textContent = '✔️ Uangnya pas!';
          ctx.say(`${pujian()} Uangnya pas!`, 'ceria');
          fill(after, nextBtn(next));
          return;
        }
        rs.t++;
        ctx.wrong();
        ctx.save();
        area.classList.add('salah');
        infoEl.classList.add('salah');
        if (s < q.price) {
          infoEl.textContent = `Uangnya kurang ${rupiah(q.price - s)}`;
          ctx.say('Uangnya masih kurang. Tambah lagi, ya.', 'lembut');
        } else {
          infoEl.textContent = `Uangnya lebih ${rupiah(s - q.price)}`;
          ctx.say('Uangnya terlalu banyak. Ketuk uang di baki untuk mengambilnya kembali.', 'lembut');
        }
        if (rs.t >= 2) infoEl.append(h('div', { class: 'petunjuk-uang' }, h('span', {}, 'Petunjuk: '), pecahUang(q.price, money).map(uangEl)));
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
          h('button', { class: 'btn btn-biasa', onclick: () => !locked && ((tray = rs.uang = []), draw(), (infoEl.textContent = ''), ctx.save()) }, '↩️ Ulangi'),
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

/** Penjelasan untuk halaman petunjuk sebelum kuis. */
export const ACTIVITY_HELP = {
  kenal: { icon: '👀', nama: 'Kartu belajar', cara: 'Lihat dan dengarkan, lalu tekan Lanjut.' },
  flashcard: { icon: '🔄', nama: 'Kartu bolak-balik', cara: 'Ketuk kartu untuk membaliknya.' },
  pilih: { icon: '👆', nama: 'Pilih jawaban', cara: 'Ketuk satu jawaban yang benar.' },
  urut: { icon: '🧩', nama: 'Susun urutan', cara: 'Geser kepingan ke kotak bernomor. Boleh mulai dari mana saja.' },
  puzzle: { icon: '🖼️', nama: 'Puzzle gambar', cara: 'Geser kepingan gambar ke papan.' },
  kelompok: { icon: '🗂️', nama: 'Kelompokkan', cara: 'Geser gambar ke tempat yang benar.' },
  cocok: { icon: '🔗', nama: 'Cocokkan', cara: 'Geser tulisan ke gambar yang cocok.' },
  lengkapi: { icon: '🔤', nama: 'Lengkapi huruf', cara: 'Geser huruf ke kotak tanda tanya.' },
  bayar: { icon: '💵', nama: 'Belanja', cara: 'Geser uang ke baki, lalu tekan Bayar.' },
};

/** Banyak soal dalam satu aktivitas (kartu belajar bukan soal). */
export const jumlahSoal = (a) => (['kenal', 'flashcard'].includes(a.type) ? 0 : (a.questions || a.rounds || [a]).length);

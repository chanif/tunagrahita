// Seret & lepas (drag and drop) berbasis Pointer Events: jalan dengan jari (HP/tablet) dan mouse.
// Juga mendukung cara "ketuk-ketuk" untuk siswa yang sulit menyeret:
// ketuk kepingan (terpilih) lalu ketuk tempat tujuannya.

let selected = null; // { el, opts }

function clearSelection() {
  selected?.el.classList.remove('terpilih');
  document.body.classList.remove('ada-pilihan');
  selected = null;
}

function zoneAt(x, y) {
  return document.elementFromPoint(x, y)?.closest('[data-drop]') || null;
}

/**
 * Jadikan elemen bisa diseret.
 * opts.onDrop(zoneEl) -> true bila diterima (pemanggil memindahkan elemen), false bila ditolak (kembali ke asal).
 * opts.onTap()        -> opsional: aksi khusus saat diketuk (mis. menambah uang), menggantikan mode pilih.
 */
export function draggable(el, opts) {
  el.classList.add('bisa-seret');
  el._dnd = opts;
  el.addEventListener('pointerdown', (e) => {
    if (el.classList.contains('terkunci') || (e.pointerType === 'mouse' && e.button !== 0)) return;
    e.preventDefault();
    startDrag(e, el);
  });
  // Keyboard (Enter/Spasi) => mode pilih
  el.addEventListener('click', (e) => {
    if (e.detail === 0) tap(el);
  });
}

/** Jadikan elemen sebagai tempat tujuan. */
export function dropzone(el) {
  el.setAttribute('data-drop', '');
  el.addEventListener('click', () => {
    if (!selected) return;
    const s = selected;
    clearSelection();
    if (!s.el.isConnected || s.el.classList.contains('terkunci')) return;
    if (!s.opts.onDrop(el)) wiggle(s.el);
  });
}

function wiggle(el) {
  el.classList.remove('goyang');
  void el.offsetWidth;
  el.classList.add('goyang');
}

function tap(el) {
  const opts = el._dnd;
  if (opts.onTap) return opts.onTap();
  if (selected?.el === el) return clearSelection();
  clearSelection();
  selected = { el, opts };
  el.classList.add('terpilih');
  document.body.classList.add('ada-pilihan');
}

function startDrag(e, el) {
  const rect = el.getBoundingClientRect();
  const sx = e.clientX;
  const sy = e.clientY;
  let ghost = null;
  let hover = null;
  let moved = false;

  const move = (ev) => {
    const dx = ev.clientX - sx;
    const dy = ev.clientY - sy;
    if (!moved && Math.hypot(dx, dy) < 8) return;
    if (!moved) {
      moved = true;
      clearSelection();
      ghost = el.cloneNode(true);
      ghost.classList.add('hantu');
      Object.assign(ghost.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px', height: rect.height + 'px' });
      document.body.append(ghost);
      el.classList.add('diangkat');
    }
    ghost.style.transform = `translate(${dx}px, ${dy}px) scale(1.06) rotate(-2deg)`;
    const z = zoneAt(ev.clientX, ev.clientY);
    if (z !== hover) {
      hover?.classList.remove('disorot');
      z?.classList.add('disorot');
      hover = z;
    }
  };

  const end = (ev) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    hover?.classList.remove('disorot');
    if (!moved) return tap(el);
    const z = ev.type === 'pointerup' ? zoneAt(ev.clientX, ev.clientY) : null;
    const ok = z ? el._dnd.onDrop(z) : false;
    el.classList.remove('diangkat');
    if (ok) {
      ghost.remove();
    } else {
      ghost.style.transition = 'transform 0.25s ease';
      ghost.style.transform = 'translate(0, 0)';
      setTimeout(() => ghost.remove(), 260);
    }
  };

  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
}

/** Bersihkan pilihan saat pindah layar. */
export const resetDnd = clearSelection;

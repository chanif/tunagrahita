// Efek perayaan: konfeti & bintang kecil.
import { settings } from './store.js';

const COLORS = ['#f43f5e', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#facc15'];
const SHAPES = ['⭐', '✨', '🎉', '💛', '🌟'];

export function confetti({ x = window.innerWidth / 2, y = window.innerHeight / 3, n = 26, big = false } = {}) {
  if (settings().reduceMotion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.createElement('div');
  layer.className = 'konfeti';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    const useEmoji = big && i % 3 === 0;
    p.textContent = useEmoji ? SHAPES[i % SHAPES.length] : '';
    if (!useEmoji) p.style.background = COLORS[i % COLORS.length];
    const angle = Math.random() * Math.PI * 2;
    const dist = (big ? 160 : 90) + Math.random() * (big ? 220 : 110);
    p.style.left = x + 'px';
    p.style.top = y + 'px';
    p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
    p.style.setProperty('--dy', Math.sin(angle) * dist + (big ? 160 : 80) + 'px');
    p.style.setProperty('--r', Math.random() * 720 - 360 + 'deg');
    p.style.animationDelay = Math.random() * 0.15 + 's';
    if (useEmoji) p.classList.add('emoji');
    layer.append(p);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 1700);
}

export function burstAt(el, opts) {
  const r = el.getBoundingClientRect();
  confetti({ x: r.left + r.width / 2, y: r.top + r.height / 2, ...opts });
}

// Maskot Si PINTAR: "Ciko si Beo" — burung beo (Gracula religiosa) yang imut.
// Keadaan: diam (bergoyang & berkedip), bicara (paruh bergerak saat suara diputar),
// senang (melompat & mengepak), berpikir (memiringkan kepala), rayakan.

import { h } from './util.js';
import { onSpeech } from './speech.js';

export const MASCOT_NAME = 'Ciko';

const SVG = `
<svg viewBox="0 0 200 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <defs>
    <radialGradient id="cikoBadan" cx="40%" cy="35%" r="75%">
      <stop offset="0" stop-color="#5a4fb0"/>
      <stop offset="0.55" stop-color="#352d78"/>
      <stop offset="1" stop-color="#1d1846"/>
    </radialGradient>
    <radialGradient id="cikoPerut" cx="50%" cy="30%" r="70%">
      <stop offset="0" stop-color="#7d73d6"/>
      <stop offset="1" stop-color="#4a4198"/>
    </radialGradient>
  </defs>
  <ellipse class="m-bayang" cx="100" cy="222" rx="46" ry="7" fill="#000" opacity="0.12"/>
  <g class="m-badan">
    <!-- ekor -->
    <path d="M86 196 Q100 228 114 196 Z" fill="#1d1846"/>
    <!-- kaki -->
    <g fill="#ff9f1c" stroke="#e07b00" stroke-width="2">
      <path d="M80 196 l-8 14 h20 z"/>
      <path d="M120 196 l-8 14 h20 z"/>
    </g>
    <!-- sayap -->
    <g class="m-sayap m-sayap-kiri">
      <ellipse cx="44" cy="138" rx="20" ry="36" fill="#2a2366" transform="rotate(18 44 138)"/>
      <ellipse cx="40" cy="152" rx="9" ry="12" fill="#fff" transform="rotate(18 40 152)"/>
    </g>
    <g class="m-sayap m-sayap-kanan">
      <ellipse cx="156" cy="138" rx="20" ry="36" fill="#2a2366" transform="rotate(-18 156 138)"/>
      <ellipse cx="160" cy="152" rx="9" ry="12" fill="#fff" transform="rotate(-18 160 152)"/>
    </g>
    <!-- badan bulat -->
    <ellipse cx="100" cy="132" rx="64" ry="70" fill="url(#cikoBadan)"/>
    <ellipse cx="100" cy="160" rx="38" ry="34" fill="url(#cikoPerut)" opacity="0.9"/>
    <ellipse cx="78" cy="88" rx="22" ry="12" fill="#fff" opacity="0.12" transform="rotate(-25 78 88)"/>
    <!-- jambul -->
    <path d="M96 64 Q92 44 104 40 Q98 52 108 58 Q110 46 120 46 Q110 56 112 66 Z" fill="#2a2366"/>
    <!-- gelambir kuning khas beo -->
    <path d="M52 104 Q46 128 64 136 Q70 120 66 104 Z" fill="#ffcf33"/>
    <path d="M148 104 Q154 128 136 136 Q130 120 134 104 Z" fill="#ffcf33"/>
    <!-- mata -->
    <g class="m-mata">
      <ellipse cx="80" cy="102" rx="17" ry="19" fill="#fff"/>
      <ellipse cx="120" cy="102" rx="17" ry="19" fill="#fff"/>
      <g class="m-pupil">
        <circle cx="82" cy="106" r="10.5" fill="#15122b"/>
        <circle cx="118" cy="106" r="10.5" fill="#15122b"/>
        <circle cx="86" cy="101" r="4" fill="#fff"/>
        <circle cx="122" cy="101" r="4" fill="#fff"/>
        <circle cx="79" cy="110" r="1.8" fill="#fff" opacity="0.8"/>
        <circle cx="115" cy="110" r="1.8" fill="#fff" opacity="0.8"/>
      </g>
    </g>
    <!-- pipi -->
    <ellipse cx="64" cy="126" rx="8" ry="5" fill="#ff7aa8" opacity="0.7"/>
    <ellipse cx="136" cy="126" rx="8" ry="5" fill="#ff7aa8" opacity="0.7"/>
    <!-- paruh -->
    <path class="m-paruh-bawah" d="M91 126 Q100 142 109 126 Z" fill="#e07b00"/>
    <path d="M86 118 Q100 110 114 118 Q108 132 100 134 Q92 132 86 118 Z" fill="#ff9f1c"/>
    <path d="M92 118 Q100 114 108 118" stroke="#fff" stroke-width="2" fill="none" opacity="0.5" stroke-linecap="round"/>
    <!-- topi wisuda -->
    <g class="m-topi" transform="rotate(-12 100 60)">
      <path d="M78 66 Q100 76 122 66 L122 56 L78 56 Z" fill="#1d4ed8"/>
      <path d="M60 52 L100 38 L140 52 L100 66 Z" fill="#2563eb"/>
      <path d="M60 52 L100 38 L140 52 L100 66 Z" fill="none" stroke="#1e3a8a" stroke-width="2"/>
      <circle cx="100" cy="52" r="3" fill="#facc15"/>
      <path class="m-rumbai" d="M100 52 Q124 54 130 70" stroke="#facc15" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle class="m-rumbai" cx="130" cy="72" r="4.5" fill="#facc15"/>
    </g>
  </g>
</svg>`;

let current = null;
onSpeech('start', () => current?.el.classList.add('bicara'));
onSpeech('end', () => current?.el.classList.remove('bicara'));

/**
 * Membuat maskot. Kembalikan { el, set(state), bubble(text) }.
 * @param {{size?: 'sm'|'md'|'lg', onTap?: Function}} opts
 */
export function createMascot({ size = 'md', onTap } = {}) {
  const el = h('button', { type: 'button', class: `maskot maskot-${size}`, 'aria-label': `${MASCOT_NAME} si Beo. Ketuk untuk mendengar lagi.` });
  el.innerHTML = SVG;
  let timer;
  const m = {
    el,
    set(state, ms = 1600) {
      clearTimeout(timer);
      el.classList.remove('senang', 'berpikir', 'rayakan');
      if (state && state !== 'diam') {
        void el.offsetWidth;
        el.classList.add(state);
        if (ms) timer = setTimeout(() => el.classList.remove(state), ms);
      }
    },
  };
  el.addEventListener('click', () => {
    m.set('senang', 700);
    onTap?.();
  });
  current = m;
  return m;
}

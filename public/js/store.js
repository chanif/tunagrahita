// Penyimpanan data di perangkat (localStorage).
// Struktur ini sengaja dibuat sederhana agar mudah dipindah ke Cloudflare D1 nanti.

const KEY = 'mpi-tg.v1';

const DEFAULTS = {
  profiles: [], // { id, name, avatar, level: 'SD'|'SMP'|'SMA', mode: 'mandiri'|'pendamping', createdAt }
  activeId: null,
  progress: {}, // progress[profileId][moduleId] = { best, last, plays, at }
  log: [], // riwayat sesi: { pid, mid, at, level, mode, stars, correct, total, wrong, help, seconds }
  settings: { rate: 0.9, scale: 1, autoRead: true, sound: true, reduceMotion: false, pin: '1234' },
};

const clone = (o) => JSON.parse(JSON.stringify(o));

function normalize(s) {
  return {
    ...clone(DEFAULTS),
    ...s,
    settings: { ...DEFAULTS.settings, ...(s.settings || {}) },
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return normalize(JSON.parse(raw));
  } catch {
    /* data rusak: mulai dari awal */
  }
  return clone(DEFAULTS);
}

let state = load();
const listeners = new Set();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* penyimpanan penuh / diblokir */
  }
  listeners.forEach((fn) => fn(state));
}

export const onChange = (fn) => listeners.add(fn);

const newId = () =>
  crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);

// ---- Pengaturan ----
export const settings = () => state.settings;
export function setSetting(key, value) {
  state.settings[key] = value;
  save();
}

// ---- Profil siswa ----
export const profiles = () => state.profiles;
export const profileById = (id) => state.profiles.find((p) => p.id === id) || null;
export const activeProfile = () => profileById(state.activeId);
export function setActive(id) {
  state.activeId = id;
  save();
}
export function addProfile(data) {
  const p = { id: newId(), createdAt: new Date().toISOString(), ...data };
  state.profiles.push(p);
  state.activeId = p.id;
  save();
  return p;
}
export function updateProfile(id, patch) {
  const p = profileById(id);
  if (!p) return;
  Object.assign(p, patch);
  save();
}
export function deleteProfile(id) {
  state.profiles = state.profiles.filter((p) => p.id !== id);
  delete state.progress[id];
  state.log = state.log.filter((l) => l.pid !== id);
  if (state.activeId === id) state.activeId = null;
  save();
}

// ---- Kemajuan belajar ----
export const progressOf = (pid, mid) => state.progress[pid]?.[mid] || null;

export function recordSession(pid, mid, r) {
  const at = new Date().toISOString();
  const prev = progressOf(pid, mid);
  (state.progress[pid] ||= {})[mid] = {
    best: Math.max(prev?.best || 0, r.stars),
    last: r.stars,
    plays: (prev?.plays || 0) + 1,
    at,
  };
  state.log.push({ pid, mid, at, ...r });
  save();
}

export const sessions = (pid) => (pid ? state.log.filter((l) => l.pid === pid) : state.log);

// ---- Cadangan data ----
export const exportData = () => clone(state);
export function importData(obj) {
  if (!obj || !Array.isArray(obj.profiles) || typeof obj.progress !== 'object') {
    throw new Error('Berkas cadangan tidak dikenali.');
  }
  state = normalize(obj);
  save();
}
export function resetAll() {
  const keep = state.settings;
  state = clone(DEFAULTS);
  state.settings = keep;
  save();
}

// Penyimpanan data di perangkat (localStorage).
// Bila guru masuk (login), profil & hasil belajar juga dikirim ke server (Cloudflare D1) lewat api.js.

const KEY = 'sipintar.v2';
const OLD_KEY = 'mpi-tg.v1';

const DEFAULTS = {
  profiles: [], // { id, name, avatar, level: 'SD'|'SMP'|'SMA', mode: 'mandiri'|'pendamping', createdAt }
  activeId: null,
  progress: {}, // progress[profileId][moduleId] = { best, last, plays, at }
  log: [], // riwayat sesi: { id, pid, mid, at, level, mode, stars, correct, total, wrong, help, seconds, synced }
  teacher: null, // { id, name, email, school } — guru yang sedang masuk di perangkat ini
  settings: {
    rate: 0.85, // kecepatan suara (lebih pelan dari normal)
    pitch: 1.0, // nada dasar (tidak terlalu tinggi agar tidak cempreng)
    voiceName: '', // kosong = pilih otomatis
    scale: 1,
    autoRead: true,
    sound: true,
    reduceMotion: false,
    lockLevels: true, // level berikutnya terbuka setelah level sebelumnya selesai
  },
};

const clone = (o) => JSON.parse(JSON.stringify(o));
const newId = () =>
  crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);

function normalize(s) {
  const st = { ...clone(DEFAULTS), ...s, settings: { ...DEFAULTS.settings, ...(s.settings || {}) } };
  st.log = (st.log || []).map((l) => ({ ...l, id: l.id || newId() }));
  delete st.settings.pin;
  return st;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY);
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
save();

export const onChange = (fn) => listeners.add(fn);

// ---- Pengaturan ----
export const settings = () => state.settings;
export function setSetting(key, value) {
  state.settings[key] = value;
  save();
}

// ---- Guru ----
export const teacher = () => state.teacher;
export function setTeacher(t) {
  state.teacher = t;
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
  Object.assign(p, patch, { updatedAt: new Date().toISOString() });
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
  state.log.push({ id: newId(), pid, mid, at, ...r, synced: false });
  save();
}

export const sessions = (pid) => (pid ? state.log.filter((l) => l.pid === pid) : state.log);

// ---- Sinkronisasi ----
export function syncPayload() {
  return {
    students: state.profiles,
    results: state.log.filter((l) => !l.synced).map(({ synced, ...r }) => r),
  };
}
export function markSynced(ids) {
  const set = new Set(ids);
  state.log.forEach((l) => set.has(l.id) && (l.synced = true));
  save();
}

// ---- Cadangan data ----
export const exportData = () => {
  const { teacher, ...rest } = clone(state);
  return rest;
};
export function importData(obj) {
  if (!obj || !Array.isArray(obj.profiles) || typeof obj.progress !== 'object') {
    throw new Error('Berkas cadangan tidak dikenali.');
  }
  const t = state.teacher;
  state = normalize(obj);
  state.teacher = t;
  save();
}
export function resetAll() {
  const keep = { settings: state.settings, teacher: state.teacher };
  state = { ...clone(DEFAULTS), ...keep };
  save();
}

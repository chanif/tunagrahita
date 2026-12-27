// Penyimpanan data di perangkat (localStorage).
// Setiap siswa dimiliki satu akun (owner). Profil, hasil belajar, dan autosave kuis juga dikirim
// ke server (Cloudflare D1) lewat api.js, sehingga bisa dipulihkan saat masuk lagi.

const KEY = 'sipintar.v2';
const OLD_KEY = 'mpi-tg.v1';

const DEFAULTS = {
  profiles: [], // { id, name, avatar, level: 'SD'|'SMP'|'SMA', mode: 'mandiri'|'pendamping', createdAt, owner, synced }
  activeId: null,
  progress: {}, // progress[profileId][moduleId] = { best, last, plays, at }
  log: [], // riwayat sesi: { id, pid, mid, at, level, mode, stars, correct, total, wrong, help, seconds, synced }
  drafts: {}, // autosave kuis: drafts[profileId][moduleId] = { at, data|null, sent }  (data null = sudah selesai)
  forms: {}, // isian formulir yang belum dikirim (tanpa kata sandi)
  student: null, // { id, name, avatar, level, mode, code, kelas } — siswa kelas yang memakai perangkat ini (tanpa akun pendamping)
  teacher: null, // { id, name, email, school, level, asal } — guru yang masuk; level = jenjang yang sedang dibuka, asal = jenjang saat mendaftar
  jenjang: {}, // jenjang yang terakhir dibuka tiap akun guru di perangkat ini: jenjang[teacherId] = 'SD'|'SMP'|'SMA'
  settings: {
    rate: 0.85, // kecepatan suara (lebih pelan dari normal)
    pitch: 1.0, // nada dasar (tidak terlalu tinggi agar tidak cempreng)
    voiceName: '', // kosong = pilih otomatis
    scale: 1,
    tts: true, // sakelar utama suara pembacaan teks (ON/OFF)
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
  if (st.teacher) adopt(st);
  return st;
}

/** Siswa yang dibuat sebelum ada pemilik akun menjadi milik akun yang sedang masuk (bila sama dengan jenjang saat mendaftar). */
function adopt(st) {
  const t = st.teacher;
  const asal = t.asal || t.level;
  for (const p of st.profiles) if (!p.owner && asal && p.level === asal) p.owner = t.id;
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
  // Server mengirim jenjang saat mendaftar; yang dibuka adalah pilihan terakhir di perangkat ini.
  state.teacher = t && { ...t, asal: t.level, level: t.level && (state.jenjang[t.id] || t.level) };
  if (t) {
    state.student = null; // satu perangkat hanya untuk satu pengguna pada satu waktu
    adopt(state);
  }
  save();
}

/** Guru pindah jenjang. Data jenjang lain tidak disentuh, hanya tidak ditampilkan. */
export function setJenjang(level) {
  const t = state.teacher;
  if (!t || !['SD', 'SMP', 'SMA'].includes(level) || t.level === level) return;
  state.jenjang[t.id] = level;
  t.level = level;
  state.activeId = null;
  save();
}

// ---- Siswa kelas (masuk dengan kode, tanpa akun pendamping) ----
export const student = () => state.student;
/** Pengguna perangkat ini: akun pendamping atau siswa kelas. */
export const akun = () => state.student || state.teacher;
export function setStudent(s) {
  state.student = s;
  if (s) {
    state.teacher = null;
    const { code, kelas, ...profil } = s;
    const p = state.profiles.find((x) => x.id === s.id);
    if (p) Object.assign(p, profil, { synced: true });
    else state.profiles.push({ ...profil, owner: 'siswa', synced: true });
    state.activeId = s.id;
  }
  save();
}
/** Siswa keluar: jejaknya di perangkat ini dihapus, kecuali masih ada hasil yang belum terkirim. */
export function keluarSiswa() {
  const s = state.student;
  if (!s) return;
  const bersih = !adaYangBelumTerkirim();
  const p = state.profiles.find((x) => x.id === s.id);
  if (bersih && p?.owner === 'siswa') deleteProfile(s.id);
  state.activeId = null;
  setStudent(null);
}

// ---- Isian formulir (autosave identitas) ----
export const form = (key) => state.forms[key] || {};
export function setForm(key, value) {
  if (value) state.forms[key] = value;
  else delete state.forms[key];
  save();
}

// ---- Profil siswa ----
// Hanya siswa milik akun yang sedang masuk DAN sesuai jenjang yang sedang dibuka.
// Di perangkat siswa kelas, hanya profil siswa itu sendiri.
const milikku = (p) =>
  state.student ? p.id === state.student.id : !!state.teacher && p.owner === state.teacher.id && p.level === state.teacher.level;
export const profiles = () => state.profiles.filter(milikku);
/** Untuk sinkronisasi: siswa akun ini di SEMUA jenjang, supaya data tetap terkirim setelah pindah jenjang. */
const semuaProfil = () => (state.student ? profiles() : state.profiles.filter((p) => !!state.teacher && p.owner === state.teacher.id));
export const profileById = (id) => profiles().find((p) => p.id === id) || null;
export const activeProfile = () => (state.student ? profiles()[0] : profileById(state.activeId)) || null;
export function setActive(id) {
  state.activeId = id;
  save();
}
export function addProfile(data) {
  const t = state.teacher;
  const p = { id: newId(), createdAt: new Date().toISOString(), ...data, level: t.level, owner: t.id };
  state.profiles.push(p);
  state.activeId = p.id;
  save();
  return p;
}
export function deleteProfile(id) {
  state.profiles = state.profiles.filter((p) => p.id !== id);
  delete state.progress[id];
  delete state.drafts[id];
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

const logKu = () => {
  const ids = new Set(profiles().map((p) => p.id));
  return state.log.filter((l) => ids.has(l.pid));
};
export const sessions = (pid) => (pid ? state.log.filter((l) => l.pid === pid) : logKu());

// ---- Autosave kuis ----
export const draftOf = (pid, mid) => state.drafts[pid]?.[mid]?.data || null;
const draftListeners = new Set();
export const onDraft = (fn) => draftListeners.add(fn);
/** Simpan pengerjaan kuis; data = null bila kuis selesai atau diulang dari awal. */
export function saveDraft(pid, mid, data) {
  if (!data && !state.drafts[pid]?.[mid]) return;
  (state.drafts[pid] ||= {})[mid] = { at: new Date().toISOString(), data: data && clone(data), sent: false };
  save();
  draftListeners.forEach((fn) => fn());
}
const draftsBaru = () =>
  semuaProfil().flatMap((p) =>
    Object.entries(state.drafts[p.id] || {})
      .filter(([, d]) => !d.sent)
      .map(([mid, d]) => ({ pid: p.id, mid, at: d.at, data: d.data }))
  );

// ---- Sinkronisasi ----
export function syncPayload() {
  const jenjangSiswa = new Map(semuaProfil().map((p) => [p.id, p.level]));
  return {
    students: state.student ? [] : semuaProfil().filter((p) => !p.synced),
    results: state.log.filter((l) => !l.synced && jenjangSiswa.has(l.pid) && l.level === jenjangSiswa.get(l.pid)).map(({ synced, ...r }) => r),
    drafts: draftsBaru(),
  };
}
export const adaYangBelumTerkirim = () => {
  if (!akun()) return false;
  const p = syncPayload();
  return p.students.length + p.results.length + p.drafts.length > 0;
};
export function markSynced(sent) {
  const hasil = new Set(sent.results.map((r) => r.id));
  const siswa = new Set(sent.students.map((p) => p.id));
  state.log.forEach((l) => hasil.has(l.id) && (l.synced = true));
  state.profiles.forEach((p) => siswa.has(p.id) && (p.synced = true));
  for (const d of sent.drafts) {
    const cur = state.drafts[d.pid]?.[d.mid];
    if (cur && cur.at === d.at) cur.sent = true; // berubah lagi saat dikirim? kirim ulang nanti
  }
  save();
}

/** Gabungkan data dari server ke perangkat ini. Mengembalikan true bila ada yang berubah. */
export function mergeServer({ students, progress, drafts }) {
  const t = state.teacher;
  if (!t) return false;
  const before = JSON.stringify([state.profiles, state.progress, state.drafts]);
  const adaDiServer = new Set(students.map((s) => s.id));
  for (const s of students) {
    const p = state.profiles.find((x) => x.id === s.id);
    if (p) Object.assign(p, { owner: t.id, synced: true });
    else state.profiles.push({ ...s, owner: t.id, synced: true });
  }
  // Sudah dihapus dari akun ini (lewat perangkat lain): sembunyikan, datanya tidak dimusnahkan.
  for (const p of state.profiles) if (p.owner === t.id && p.synced && !adaDiServer.has(p.id)) p.owner = 'dihapus';
  gabungKemajuan(progress, drafts);
  const changed = before !== JSON.stringify([state.profiles, state.progress, state.drafts]);
  if (changed) save();
  return changed;
}

/** Sama seperti mergeServer, untuk siswa kelas (hanya datanya sendiri). */
export function mergeSiswa({ student: s, progress, drafts }) {
  if (state.student?.id !== s.id) return false;
  const before = JSON.stringify([state.student, state.progress, state.drafts]);
  setStudent(s);
  gabungKemajuan(progress, drafts);
  const changed = before !== JSON.stringify([state.student, state.progress, state.drafts]);
  if (changed) save();
  return changed;
}

function gabungKemajuan(progress, drafts) {
  for (const r of progress) {
    const cur = progressOf(r.pid, r.mid);
    (state.progress[r.pid] ||= {})[r.mid] = {
      best: Math.max(cur?.best || 0, r.best),
      last: cur?.last || r.best,
      plays: Math.max(cur?.plays || 0, r.plays),
      at: cur?.at > r.at ? cur.at : r.at,
    };
  }
  for (const d of drafts) {
    const cur = state.drafts[d.pid]?.[d.mid];
    if (!cur || d.at > cur.at) (state.drafts[d.pid] ||= {})[d.mid] = { at: d.at, data: d.data, sent: true };
  }
}

// ---- Cadangan data (hanya milik akun yang sedang masuk, pada jenjang yang sedang dibuka) ----
const ambil = (obj, ids) => Object.fromEntries(Object.entries(obj || {}).filter(([k]) => ids.has(k)));
export const exportData = () => {
  const list = profiles();
  const ids = new Set(list.map((p) => p.id));
  return clone({ profiles: list, progress: ambil(state.progress, ids), drafts: ambil(state.drafts, ids), log: logKu(), settings: state.settings });
};
export function importData(obj) {
  if (!obj || !Array.isArray(obj.profiles) || !obj.progress || typeof obj.progress !== 'object') {
    throw new Error('Berkas cadangan tidak dikenali.');
  }
  const t = state.teacher;
  const masuk = obj.profiles.filter((p) => p.level === t.level);
  if (obj.profiles.length && !masuk.length) throw new Error(`Cadangan ini bukan untuk jenjang ${t.level}. Pindah jenjang dulu, lalu coba lagi.`);
  resetAll();
  const ids = new Set(masuk.map((p) => p.id));
  state.profiles = [...state.profiles.filter((p) => !ids.has(p.id)), ...masuk.map((p) => ({ ...p, owner: t.id, synced: false }))];
  Object.assign(state.progress, ambil(obj.progress, ids));
  Object.assign(state.drafts, ambil(obj.drafts, ids));
  state.log.push(...(obj.log || []).filter((l) => ids.has(l.pid)).map((l) => ({ ...l, id: l.id || newId() })));
  state.settings = { ...state.settings, ...(obj.settings || {}) };
  save();
}
/** Hapus siswa & riwayat akun ini pada jenjang yang dibuka dari perangkat. Data akun lain di perangkat yang sama tidak disentuh. */
export function resetAll() {
  const ids = new Set(profiles().map((p) => p.id));
  const sisa = (obj) => Object.fromEntries(Object.entries(obj).filter(([k]) => !ids.has(k)));
  state.profiles = state.profiles.filter((p) => !ids.has(p.id));
  state.progress = sisa(state.progress);
  state.drafts = sisa(state.drafts);
  state.log = state.log.filter((l) => !ids.has(l.pid));
  state.activeId = null;
  save();
}

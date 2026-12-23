// Klien API: akun guru & sinkronisasi hasil belajar ke Cloudflare D1.
import * as store from './store.js';

async function call(method, path, body) {
  let res;
  try {
    res = await fetch('/api' + path, {
      method,
      headers: body ? { 'content-type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
    });
  } catch {
    throw Object.assign(new Error('Tidak ada koneksi internet. Coba lagi nanti.'), { offline: true });
  }
  let data = {};
  try {
    data = await res.json();
  } catch {
    /* bukan JSON */
  }
  if (!res.ok) {
    if (res.status === 401 && path !== '/login') store.setTeacher(null);
    throw Object.assign(new Error(data.error || 'Gagal terhubung ke server.'), { status: res.status });
  }
  return data;
}

export async function register(d) {
  const r = await call('POST', '/register', d);
  store.setTeacher(r.teacher);
  return r.teacher;
}
export async function login(d) {
  const r = await call('POST', '/login', d);
  store.setTeacher(r.teacher);
  return r.teacher;
}
export async function logout() {
  try {
    await call('POST', '/logout', {});
  } finally {
    store.setTeacher(null);
  }
}
export async function me() {
  const r = await call('GET', '/me');
  store.setTeacher(r.teacher);
  return r.teacher;
}
export const updateMe = async (d) => {
  const r = await call('POST', '/me', d);
  store.setTeacher(r.teacher);
  return r.teacher;
};
/** Akun lama yang belum punya jenjang memilih satu kali. */
export const chooseLevel = async (level) => {
  const r = await call('POST', '/level', { level });
  store.setTeacher(r.teacher);
  return r.teacher;
};
export const dashboard = () => call('GET', '/dashboard');
export const deleteStudent = (id) => call('DELETE', '/students/' + encodeURIComponent(id));

let syncing = null;
/** Kirim profil, hasil belajar, dan autosave yang belum terkirim. Aman dipanggil berkali-kali. */
export function sync() {
  if (!store.teacher()?.level) return Promise.resolve(null);
  if (syncing) return syncing;
  if (!store.adaYangBelumTerkirim()) return Promise.resolve(null);
  const payload = store.syncPayload();
  syncing = call('POST', '/sync', payload)
    .then((r) => {
      store.markSynced(payload);
      return r;
    })
    .finally(() => (syncing = null));
  return syncing;
}

/** Ambil siswa, kemajuan, dan kuis yang belum selesai dari server. true = ada data baru. */
export async function pull() {
  await sync();
  const id = store.teacher()?.id;
  const d = await call('GET', '/state');
  if (!id || store.teacher()?.id !== id) return false;
  store.setTeacher(d.teacher);
  return store.mergeServer(d);
}

// ---- Autosave ke server ----
// Setiap jawaban langsung tersimpan di perangkat, lalu dikirim ke server beberapa detik kemudian.
let timer = null;
export function syncSoon(ms = 3000) {
  clearTimeout(timer);
  timer = setTimeout(() => sync().catch(() => {}), ms);
}
store.onDraft(() => syncSoon());
setInterval(() => store.adaYangBelumTerkirim() && sync().catch(() => {}), 20000);

// Browser ditutup / pindah aplikasi: kirim sisa data tanpa menunggu balasan.
function kirimTerakhir() {
  if (!store.teacher()?.level || !store.adaYangBelumTerkirim()) return;
  const body = JSON.stringify(store.syncPayload());
  if (body.length > 60000) return; // batas keepalive browser; akan dikirim saat dibuka lagi
  fetch('/api/sync', { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true, credentials: 'same-origin' }).catch(() => {});
}
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && kirimTerakhir());
window.addEventListener('pagehide', kirimTerakhir);

// Kirim ulang saat koneksi kembali.
window.addEventListener('online', () => sync().catch(() => {}));

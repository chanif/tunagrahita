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
export const dashboard = () => call('GET', '/dashboard');
export const deleteStudent = (id) => call('DELETE', '/students/' + encodeURIComponent(id));

let syncing = null;
/** Kirim profil & hasil belajar yang belum terkirim. Aman dipanggil berkali-kali. */
export function sync() {
  if (!store.teacher()) return Promise.resolve(null);
  if (syncing) return syncing;
  const payload = store.syncPayload();
  syncing = call('POST', '/sync', payload)
    .then((r) => {
      store.markSynced(payload.results.map((x) => x.id));
      return r;
    })
    .finally(() => (syncing = null));
  return syncing;
}

// Kirim ulang saat koneksi kembali.
window.addEventListener('online', () => sync().catch(() => {}));

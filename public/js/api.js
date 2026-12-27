// Klien API: akun guru, kelas, siswa kelas, & sinkronisasi hasil belajar ke Cloudflare D1.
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
    if (res.status === 401 && path.startsWith('/siswa/')) store.setStudent(null);
    else if (res.status === 401 && path !== '/login') store.setTeacher(null);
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
/** Akun lama yang belum punya jenjang memilih jenjang awal satu kali. */
export const chooseLevel = async (level) => {
  const r = await call('POST', '/level', { level });
  store.setTeacher(r.teacher);
  return r.teacher;
};
export const dashboard = () => call('GET', '/dashboard?level=' + store.teacher().level);
export const deleteStudent = (id) => call('DELETE', '/students/' + encodeURIComponent(id));

// ---- Kelas (pendamping) ----
const enc = encodeURIComponent;
export const kelas = {
  daftar: () => call('GET', '/kelas'),
  buat: (name) => call('POST', '/kelas', { name, level: store.teacher().level }),
  gabung: (code) => call('POST', '/kelas/gabung', { code }),
  buka: (id) => call('GET', `/kelas/${enc(id)}`),
  ubah: (id, d) => call('POST', `/kelas/${enc(id)}`, d),
  hapus: (id) => call('DELETE', `/kelas/${enc(id)}`),
  gantiKode: (id, jenis) => call('POST', `/kelas/${enc(id)}/kode`, { jenis }),
  riwayat: (id) => call('GET', `/kelas/${enc(id)}/riwayat`),
  keluarkanPendamping: (id, tid) => call('DELETE', `/kelas/${enc(id)}/pendamping/${enc(tid)}`),
  tambahSiswa: (id, ids) => call('POST', `/kelas/${enc(id)}/siswa`, { ids }),
  siswa: (id, sid) => call('GET', `/kelas/${enc(id)}/siswa/${enc(sid)}`),
  keluarkanSiswa: (id, sid) => call('DELETE', `/kelas/${enc(id)}/siswa/${enc(sid)}`),
  gantiKodeSiswa: (id, sid) => call('POST', `/kelas/${enc(id)}/siswa/${enc(sid)}/kode`, {}),
};

// ---- Siswa kelas (tanpa akun pendamping) ----
export const cekKode = (code) => call('POST', '/siswa/cek', { code });
export async function gabungKelas(d) {
  const r = await call('POST', '/siswa/gabung', d);
  store.setStudent(r.student);
}
export async function masukSiswa(code) {
  const r = await call('POST', '/siswa/masuk', { code });
  store.setStudent(r.student);
  await pull().catch(() => {});
}
export async function keluarSiswa() {
  await sync().catch(() => {});
  await call('POST', '/siswa/keluar', {}); // gagal bila offline: tetap masuk, supaya sesi tidak tertinggal
  store.keluarSiswa();
}

const alamatSync = () => (store.student() ? '/siswa/sync' : '/sync');
let syncing = null;
/** Kirim profil, hasil belajar, dan autosave yang belum terkirim. Aman dipanggil berkali-kali. */
export function sync() {
  if (!store.akun()?.level) return Promise.resolve(null);
  if (syncing) return syncing;
  if (!store.adaYangBelumTerkirim()) return Promise.resolve(null);
  const payload = store.syncPayload();
  syncing = call('POST', alamatSync(), payload)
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
  if (store.student()) return store.mergeSiswa(await call('GET', '/siswa/state'));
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
  if (!store.akun()?.level || !store.adaYangBelumTerkirim()) return;
  const body = JSON.stringify(store.syncPayload());
  if (body.length > 60000) return; // batas keepalive browser; akan dikirim saat dibuka lagi
  fetch('/api' + alamatSync(), { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true, credentials: 'same-origin' }).catch(() => {});
}
document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && kirimTerakhir());
window.addEventListener('pagehide', kirimTerakhir);

// Kirim ulang saat koneksi kembali.
window.addEventListener('online', () => sync().catch(() => {}));

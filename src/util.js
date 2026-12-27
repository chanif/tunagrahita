// Fungsi bantu server: jawaban JSON, kriptografi, cookie, pembatas percobaan.
const enc = new TextEncoder();
const PBKDF2_ITER = 100000; // batas maksimum di Workers

/** cookies: daftar isi Set-Cookie bila perlu lebih dari satu. */
export const json = (data, status = 200, headers = {}, cookies = []) => {
  const h = new Headers({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers });
  for (const c of cookies) h.append('set-cookie', c);
  return new Response(JSON.stringify(data), { status, headers: h });
};
export const fail = (status, error) => json({ error }, status);

export const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const randomToken = (bytes = 32) => b64url(crypto.getRandomValues(new Uint8Array(bytes)));
export const sha256 = async (s) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));

export async function pbkdf2(password, saltB64) {
  const salt = Uint8Array.from(atob(saltB64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITER }, key, 256);
  return b64url(bits);
}

export function safeEqual(a, b) {
  const x = enc.encode(a);
  const y = enc.encode(b);
  if (x.length !== y.length) return false;
  return crypto.subtle.timingSafeEqual ? crypto.subtle.timingSafeEqual(x, y) : x.every((v, i) => v === y[i]);
}

export function getCookie(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}

export function sessionCookie(token, url, maxAge, name = 'sid') {
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return `${name}=${token}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

export const JENJANG = ['SD', 'SMP', 'SMA'];
export const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const int = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : 0);

// ---------- pembatas percobaan login (5 gagal / 15 menit per email) ----------
export const LOCK_MAX = 5;
export const LOCK_MS = 15 * 60 * 1000;
export async function isLocked(db, email, max = LOCK_MAX) {
  const r = await db.prepare('SELECT count, first_at FROM login_attempts WHERE email = ?').bind(email).first();
  return r && r.count >= max && Date.now() - r.first_at < LOCK_MS;
}
export async function noteFailure(db, email) {
  const now = Date.now();
  await db
    .prepare(
      `INSERT INTO login_attempts (email, count, first_at) VALUES (?, 1, ?)
       ON CONFLICT(email) DO UPDATE SET
         count = CASE WHEN ? - first_at > ? THEN 1 ELSE count + 1 END,
         first_at = CASE WHEN ? - first_at > ? THEN ? ELSE first_at END`
    )
    .bind(email, now, now, LOCK_MS, now, LOCK_MS, now)
    .run();
}


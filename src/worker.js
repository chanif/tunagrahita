// Si PINTAR — Worker API (akun guru & sinkronisasi hasil belajar) di atas Cloudflare D1.
// File statis (public/) disajikan langsung oleh Cloudflare; Worker ini hanya menangani /api/*.

const SESSION_DAYS = 30;
const PBKDF2_ITER = 100000; // batas maksimum di Workers
const enc = new TextEncoder();

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS teachers (
     id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, school TEXT,
     pass_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS sessions (
     token_hash TEXT PRIMARY KEY, teacher_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS students (
     id TEXT PRIMARY KEY, teacher_id TEXT NOT NULL, name TEXT NOT NULL, avatar TEXT, level TEXT, mode TEXT,
     created_at TEXT, updated_at TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_students_teacher ON students(teacher_id)`,
  `CREATE TABLE IF NOT EXISTS results (
     id TEXT PRIMARY KEY, teacher_id TEXT NOT NULL, student_id TEXT NOT NULL, module_id TEXT NOT NULL,
     at TEXT NOT NULL, level TEXT, mode TEXT, stars INTEGER, correct INTEGER, total INTEGER, wrong INTEGER,
     help TEXT, seconds INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_results_teacher ON results(teacher_id, at)`,
  `CREATE TABLE IF NOT EXISTS login_attempts (email TEXT PRIMARY KEY, count INTEGER NOT NULL, first_at INTEGER NOT NULL)`,
];

let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  schemaReady = true;
}

// ---------- utilitas ----------
const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
const fail = (status, error) => json({ error }, status);

const b64url = (buf) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const randomToken = (bytes = 32) => b64url(crypto.getRandomValues(new Uint8Array(bytes)));
const sha256 = async (s) => b64url(await crypto.subtle.digest('SHA-256', enc.encode(s)));

async function pbkdf2(password, saltB64) {
  const salt = Uint8Array.from(atob(saltB64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITER }, key, 256);
  return b64url(bits);
}

function safeEqual(a, b) {
  const x = enc.encode(a);
  const y = enc.encode(b);
  if (x.length !== y.length) return false;
  return crypto.subtle.timingSafeEqual ? crypto.subtle.timingSafeEqual(x, y) : x.every((v, i) => v === y[i]);
}

function getCookie(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? m[1] : null;
}

function sessionCookie(token, url, maxAge) {
  const secure = url.protocol === 'https:' ? '; Secure' : '';
  return `sid=${token}; HttpOnly${secure}; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const int = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : 0);
const publicTeacher = (t) => ({ id: t.id, name: t.name, email: t.email, school: t.school || '' });

async function createSession(db, teacherId, url) {
  const token = randomToken();
  const expires = Date.now() + SESSION_DAYS * 864e5;
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(Date.now()),
    db.prepare('INSERT INTO sessions (token_hash, teacher_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), teacherId, expires),
  ]);
  return sessionCookie(token, url, SESSION_DAYS * 86400);
}

async function currentTeacher(req, db) {
  const token = getCookie(req, 'sid');
  if (!token) return null;
  return db
    .prepare(
      `SELECT t.* FROM sessions s JOIN teachers t ON t.id = s.teacher_id
       WHERE s.token_hash = ? AND s.expires_at > ?`
    )
    .bind(await sha256(token), Date.now())
    .first();
}

// ---------- pembatas percobaan login (5 gagal / 15 menit per email) ----------
const LOCK_MAX = 5;
const LOCK_MS = 15 * 60 * 1000;
async function isLocked(db, email) {
  const r = await db.prepare('SELECT count, first_at FROM login_attempts WHERE email = ?').bind(email).first();
  return r && r.count >= LOCK_MAX && Date.now() - r.first_at < LOCK_MS;
}
async function noteFailure(db, email) {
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

// ---------- rute ----------
async function api(req, env, url) {
  const db = env.DB;
  if (!db) return fail(503, 'Database belum disiapkan.');
  await ensureSchema(db);

  const path = url.pathname.replace(/^\/api/, '');
  const method = req.method;

  // Perlindungan CSRF: permintaan yang mengubah data harus JSON dan dari situs yang sama.
  if (method !== 'GET') {
    const origin = req.headers.get('origin');
    if (origin && origin !== url.origin) return fail(403, 'Asal permintaan tidak diizinkan.');
    if (method === 'POST' && !(req.headers.get('content-type') || '').includes('application/json'))
      return fail(415, 'Format harus JSON.');
  }
  const body = method === 'POST' ? await req.json().catch(() => ({})) : {};

  if (path === '/register' && method === 'POST') {
    const name = str(body.name, 60);
    const email = str(body.email, 120).toLowerCase();
    const school = str(body.school, 100);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!name) return fail(400, 'Nama wajib diisi.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, 'Format email tidak benar.');
    if (password.length < 8) return fail(400, 'Kata sandi minimal 8 karakter.');
    if (await db.prepare('SELECT 1 FROM teachers WHERE email = ?').bind(email).first())
      return fail(409, 'Email ini sudah terdaftar. Silakan masuk.');
    const id = crypto.randomUUID();
    const salt = randomToken(16);
    await db
      .prepare('INSERT INTO teachers (id, email, name, school, pass_hash, salt, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(id, email, name, school, await pbkdf2(password, salt), salt, new Date().toISOString())
      .run();
    const cookie = await createSession(db, id, url);
    return json({ teacher: { id, name, email, school } }, 201, { 'set-cookie': cookie });
  }

  if (path === '/login' && method === 'POST') {
    const email = str(body.email, 120).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    if (await isLocked(db, email)) return fail(429, 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.');
    const t = await db.prepare('SELECT * FROM teachers WHERE email = ?').bind(email).first();
    if (!t || !safeEqual(await pbkdf2(password, t.salt), t.pass_hash)) {
      await noteFailure(db, email);
      return fail(401, 'Email atau kata sandi salah.');
    }
    await db.prepare('DELETE FROM login_attempts WHERE email = ?').bind(email).run();
    const cookie = await createSession(db, t.id, url);
    return json({ teacher: publicTeacher(t) }, 200, { 'set-cookie': cookie });
  }

  if (path === '/logout' && method === 'POST') {
    const token = getCookie(req, 'sid');
    if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
    return json({ ok: true }, 200, { 'set-cookie': sessionCookie('', url, 0) });
  }

  // --- rute di bawah ini wajib login ---
  const teacher = await currentTeacher(req, db);
  if (!teacher) return fail(401, 'Silakan masuk terlebih dahulu.');

  if (path === '/me' && method === 'GET') return json({ teacher: publicTeacher(teacher) });

  if (path === '/me' && method === 'POST') {
    const name = str(body.name, 60) || teacher.name;
    const school = str(body.school, 100);
    await db.prepare('UPDATE teachers SET name = ?, school = ? WHERE id = ?').bind(name, school, teacher.id).run();
    return json({ teacher: { ...publicTeacher(teacher), name, school } });
  }

  if (path === '/sync' && method === 'POST') {
    const students = Array.isArray(body.students) ? body.students.slice(0, 500) : [];
    const results = Array.isArray(body.results) ? body.results.slice(0, 5000) : [];
    const now = new Date().toISOString();
    const stmts = [];
    for (const s of students) {
      const id = str(s.id, 64);
      if (!id) continue;
      stmts.push(
        db
          .prepare(
            `INSERT INTO students (id, teacher_id, name, avatar, level, mode, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatar = excluded.avatar, level = excluded.level,
               mode = excluded.mode, updated_at = excluded.updated_at
             WHERE students.teacher_id = excluded.teacher_id`
          )
          .bind(id, teacher.id, str(s.name, 40) || 'Siswa', str(s.avatar, 16), str(s.level, 8), str(s.mode, 16), str(s.createdAt, 40) || now, now)
      );
    }
    for (const r of results) {
      const id = str(r.id, 64);
      if (!id || !str(r.pid, 64) || !str(r.mid, 64)) continue;
      stmts.push(
        db
          .prepare(
            `INSERT OR IGNORE INTO results (id, teacher_id, student_id, module_id, at, level, mode, stars, correct, total, wrong, help, seconds)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(id, teacher.id, str(r.pid, 64), str(r.mid, 64), str(r.at, 40) || now, str(r.level, 8), str(r.mode, 16),
            int(r.stars), int(r.correct), int(r.total), int(r.wrong), str(r.help, 300), int(r.seconds))
      );
    }
    for (let i = 0; i < stmts.length; i += 90) await db.batch(stmts.slice(i, i + 90));
    return json({ ok: true, students: students.length, results: results.length });
  }

  if (path === '/dashboard' && method === 'GET') {
    const [students, results] = await db.batch([
      db.prepare('SELECT id, name, avatar, level, mode, created_at AS createdAt FROM students WHERE teacher_id = ? ORDER BY name').bind(teacher.id),
      db
        .prepare(
          `SELECT id, student_id AS pid, module_id AS mid, at, level, mode, stars, correct, total, wrong, help, seconds
           FROM results WHERE teacher_id = ? ORDER BY at DESC LIMIT 5000`
        )
        .bind(teacher.id),
    ]);
    return json({ teacher: publicTeacher(teacher), students: students.results, results: results.results });
  }

  const del = path.match(/^\/students\/([\w-]{1,64})$/);
  if (del && method === 'DELETE') {
    await db.batch([
      db.prepare('DELETE FROM results WHERE teacher_id = ? AND student_id = ?').bind(teacher.id, del[1]),
      db.prepare('DELETE FROM students WHERE teacher_id = ? AND id = ?').bind(teacher.id, del[1]),
    ]);
    return json({ ok: true });
  }

  return fail(404, 'Alamat API tidak ditemukan.');
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname.startsWith('/api/')) {
      try {
        return await api(req, env, url);
      } catch (e) {
        console.error(e);
        return fail(500, 'Terjadi kesalahan di server.');
      }
    }
    return env.ASSETS.fetch(req);
  },
};

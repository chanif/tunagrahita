// Si PINTAR — Worker API (akun guru & sinkronisasi hasil belajar) di atas Cloudflare D1.
// File statis (public/) disajikan langsung oleh Cloudflare; Worker ini hanya menangani /api/*.

import { json, fail, sha256, randomToken, pbkdf2, safeEqual, getCookie, sessionCookie, str, JENJANG, isLocked, noteFailure } from './util.js';
import { stmtHasil, stmtDraft } from './hasil.js';
import { SCHEMA_KELAS, siswaApi, kelasApi, hapusSesiSiswa } from './kelas.js';

const SESSION_DAYS = 30;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS teachers (
     id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, school TEXT,
     pass_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL, level TEXT)`,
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
  // Autosave kuis yang belum selesai. data = NULL berarti kuisnya sudah selesai / diulang dari awal.
  `CREATE TABLE IF NOT EXISTS drafts (
     student_id TEXT NOT NULL, module_id TEXT NOT NULL, teacher_id TEXT NOT NULL, data TEXT, at TEXT NOT NULL,
     PRIMARY KEY (student_id, module_id))`,
  `CREATE INDEX IF NOT EXISTS idx_drafts_teacher ON drafts(teacher_id)`,
  `CREATE TABLE IF NOT EXISTS login_attempts (email TEXT PRIMARY KEY, count INTEGER NOT NULL, first_at INTEGER NOT NULL)`,
  ...SCHEMA_KELAS,
];


let schemaReady = false;
async function ensureSchema(db) {
  if (schemaReady) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  // Database lama belum punya kolom jenjang pada akun.
  const cols = await db.prepare('PRAGMA table_info(teachers)').all();
  if (!cols.results.some((c) => c.name === 'level')) {
    await db.prepare('ALTER TABLE teachers ADD COLUMN level TEXT').run().catch((e) => {
      if (!/duplicate column/i.test(String(e))) throw e;
    });
  }
  schemaReady = true;
}

const publicTeacher = (t) => ({ id: t.id, name: t.name, email: t.email, school: t.school || '', level: t.level || '' });

/** Perangkat menjadi milik akun ini: sesi siswa di browser yang sama dihapus. Mengembalikan daftar cookie. */
async function createSession(req, db, teacherId, url) {
  await hapusSesiSiswa(req, db);
  const token = randomToken();
  const expires = Date.now() + SESSION_DAYS * 864e5;
  await db.batch([
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(Date.now()),
    db.prepare('INSERT INTO sessions (token_hash, teacher_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), teacherId, expires),
  ]);
  return [sessionCookie(token, url, SESSION_DAYS * 86400), sessionCookie('', url, 0, 'ssid')];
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
    const level = str(body.level, 8);
    const password = typeof body.password === 'string' ? body.password : '';
    if (!JENJANG.includes(level)) return fail(400, 'Pilih jenjang pendidikan dulu (SD, SMP, atau SMA).');
    if (!name) return fail(400, 'Nama wajib diisi.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail(400, 'Format email tidak benar.');
    if (password.length < 8) return fail(400, 'Kata sandi minimal 8 karakter.');
    if (await db.prepare('SELECT 1 FROM teachers WHERE email = ?').bind(email).first())
      return fail(409, 'Email ini sudah terdaftar. Silakan masuk.');
    const id = crypto.randomUUID();
    const salt = randomToken(16);
    await db
      .prepare('INSERT INTO teachers (id, email, name, school, pass_hash, salt, created_at, level) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(id, email, name, school, await pbkdf2(password, salt), salt, new Date().toISOString(), level)
      .run();
    const cookies = await createSession(req, db, id, url);
    return json({ teacher: { id, name, email, school, level } }, 201, {}, cookies);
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
    const cookies = await createSession(req, db, t.id, url);
    return json({ teacher: publicTeacher(t) }, 200, {}, cookies);
  }

  if (path === '/logout' && method === 'POST') {
    const token = getCookie(req, 'sid');
    if (token) await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
    return json({ ok: true }, 200, { 'set-cookie': sessionCookie('', url, 0) });
  }

  // Siswa yang belajar dari perangkat sendiri (kelas), tanpa akun pendamping.
  if (path.startsWith('/siswa/')) return siswaApi(path, method, body, req, db, url);

  // --- rute di bawah ini wajib login ---
  const teacher = await currentTeacher(req, db);
  if (!teacher) return fail(401, 'Silakan masuk terlebih dahulu.');

  if (path === '/kelas' || path.startsWith('/kelas/')) return kelasApi(path, method, body, req, db, teacher);

  if (path === '/me' && method === 'GET') return json({ teacher: publicTeacher(teacher) });

  if (path === '/me' && method === 'POST') {
    const name = str(body.name, 60) || teacher.name;
    const school = str(body.school, 100);
    await db.prepare('UPDATE teachers SET name = ?, school = ? WHERE id = ?').bind(name, school, teacher.id).run();
    return json({ teacher: { ...publicTeacher(teacher), name, school } });
  }

  // Akun lama (dibuat sebelum ada jenjang) memilih jenjang awal satu kali. Pindah jenjang diatur per perangkat.
  if (path === '/level' && method === 'POST') {
    const level = str(body.level, 8);
    if (!JENJANG.includes(level)) return fail(400, 'Pilih jenjang pendidikan dulu (SD, SMP, atau SMA).');
    await db.prepare("UPDATE teachers SET level = ? WHERE id = ? AND (level IS NULL OR level = '')").bind(level, teacher.id).run();
    const t = await db.prepare('SELECT * FROM teachers WHERE id = ?').bind(teacher.id).first();
    return json({ teacher: publicTeacher(t) });
  }

  if (path === '/sync' && method === 'POST') {
    // Satu akun guru mengelola semua jenjang. Setiap siswa & hasil membawa jenjangnya sendiri.
    const sesuai = (x) => x && JENJANG.includes(x.level);
    const students = (Array.isArray(body.students) ? body.students.slice(0, 500) : []).filter(sesuai);
    const results = (Array.isArray(body.results) ? body.results.slice(0, 5000) : []).filter(sesuai);
    const drafts = Array.isArray(body.drafts) ? body.drafts.slice(0, 500) : [];
    const now = new Date().toISOString();
    const stmts = [];
    for (const s of students) {
      const id = str(s.id, 64);
      if (!id) continue;
      stmts.push(
        db
          // Jenjang siswa ditentukan saat dibuat dan tidak ikut diperbarui.
          .prepare(
            `INSERT INTO students (id, teacher_id, name, avatar, level, mode, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(id) DO UPDATE SET name = excluded.name, avatar = excluded.avatar,
               mode = excluded.mode, updated_at = excluded.updated_at
             WHERE students.teacher_id = excluded.teacher_id`
          )
          .bind(id, teacher.id, str(s.name, 40) || 'Siswa', str(s.avatar, 16), str(s.level, 8), str(s.mode, 16), str(s.createdAt, 40) || now, now)
      );
    }
    for (const r of results) stmts.push(stmtHasil(db, teacher.id, r));
    for (const d of drafts) stmts.push(stmtDraft(db, teacher.id, d));
    const jalan = stmts.filter(Boolean);
    for (let i = 0; i < jalan.length; i += 90) await db.batch(jalan.slice(i, i + 90));
    return json({ ok: true, students: students.length, results: results.length });
  }

  // Dipakai saat masuk (login): memulihkan siswa, kemajuan, dan kuis yang belum selesai.
  if (path === '/state' && method === 'GET') {
    const [students, progress, drafts] = await db.batch([
      db.prepare('SELECT id, name, avatar, level, mode, created_at AS createdAt FROM students WHERE teacher_id = ?').bind(teacher.id),
      db
        .prepare(
          `SELECT student_id AS pid, module_id AS mid, MAX(stars) AS best, COUNT(*) AS plays, MAX(at) AS at
           FROM results WHERE teacher_id = ? GROUP BY student_id, module_id`
        )
        .bind(teacher.id),
      db.prepare('SELECT student_id AS pid, module_id AS mid, data, at FROM drafts WHERE teacher_id = ?').bind(teacher.id),
    ]);
    return json({
      teacher: publicTeacher(teacher),
      students: students.results,
      progress: progress.results,
      drafts: drafts.results.map((d) => ({ ...d, data: d.data ? JSON.parse(d.data) : null })),
    });
  }

  if (path === '/dashboard' && method === 'GET') {
    // ?level=SD membatasi ke satu jenjang, supaya batas 5000 hasil tidak terpakai jenjang lain.
    const minta = url.searchParams.get('level');
    const level = JENJANG.includes(minta) ? minta : null;
    const [students, results] = await db.batch([
      db
        .prepare('SELECT id, name, avatar, level, mode, created_at AS createdAt FROM students WHERE teacher_id = ?1 AND (?2 IS NULL OR level = ?2) ORDER BY name')
        .bind(teacher.id, level),
      db
        .prepare(
          `SELECT id, student_id AS pid, module_id AS mid, at, level, mode, stars, correct, total, wrong, help, seconds
           FROM results WHERE teacher_id = ?1
             AND (?2 IS NULL OR student_id IN (SELECT id FROM students WHERE teacher_id = ?1 AND level = ?2))
           ORDER BY at DESC LIMIT 5000`
        )
        .bind(teacher.id, level),
    ]);
    return json({ teacher: publicTeacher(teacher), students: students.results, results: results.results });
  }

  const del = path.match(/^\/students\/([\w-]{1,64})$/);
  if (del && method === 'DELETE') {
    const punyaku = 'student_id IN (SELECT id FROM students WHERE teacher_id = ? AND id = ?)';
    await db.batch([
      db.prepare(`DELETE FROM student_sessions WHERE ${punyaku}`).bind(teacher.id, del[1]),
      db.prepare(`DELETE FROM class_students WHERE ${punyaku}`).bind(teacher.id, del[1]),
      db.prepare('DELETE FROM results WHERE teacher_id = ? AND student_id = ?').bind(teacher.id, del[1]),
      db.prepare('DELETE FROM drafts WHERE teacher_id = ? AND student_id = ?').bind(teacher.id, del[1]),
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

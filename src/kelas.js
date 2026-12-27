// Kelas: beberapa pendamping mengelola satu kelas, siswa bergabung dengan kode dari perangkat masing-masing.
//
// - Kode Kelas (6 huruf/angka): dibagikan ke siswa untuk bergabung. Hanya membuka nama kelas & pendamping.
// - Kode Siswa (8): milik satu siswa, untuk masuk lagi / pindah perangkat. Dilihat siswa itu & pendampingnya.
// - Kode Pendamping (10): untuk mengundang pendamping lain (harus punya akun guru).
//
// Siswa yang bergabung lewat kode disimpan di tabel students dengan teacher_id "kelas:<id kelas>",
// sehingga tidak tercampur dengan siswa milik akun. Siswa milik akun tetap milik akun itu saat dimasukkan ke kelas.
import { json, fail, sha256, randomToken, getCookie, sessionCookie, str, JENJANG, isLocked, noteFailure } from './util.js';
import { stmtHasil, stmtDraft } from './hasil.js';

export const SCHEMA_KELAS = [
  `CREATE TABLE IF NOT EXISTS classes (
     id TEXT PRIMARY KEY, owner_id TEXT NOT NULL, name TEXT NOT NULL, level TEXT NOT NULL,
     code TEXT UNIQUE NOT NULL, staff_code TEXT UNIQUE NOT NULL, is_open INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS class_teachers (
     class_id TEXT NOT NULL, teacher_id TEXT NOT NULL, joined_at TEXT NOT NULL, PRIMARY KEY (class_id, teacher_id))`,
  `CREATE INDEX IF NOT EXISTS idx_class_teachers_teacher ON class_teachers(teacher_id)`,
  // Satu siswa berada di satu kelas.
  `CREATE TABLE IF NOT EXISTS class_students (
     student_id TEXT PRIMARY KEY, class_id TEXT NOT NULL, code TEXT UNIQUE NOT NULL, joined_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_class_students_class ON class_students(class_id)`,
  `CREATE TABLE IF NOT EXISTS student_sessions (
     token_hash TEXT PRIMARY KEY, student_id TEXT NOT NULL, expires_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_student_sessions_student ON student_sessions(student_id)`,
  `CREATE INDEX IF NOT EXISTS idx_results_student ON results(student_id, at)`,
];

const HARI_SESI = 180;
const MAX_SISWA = 100;
const MAX_KELAS = 30;
const MAX_PENDAMPING = 20;
const HURUF = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // tanpa I, L, O, 0, 1 agar tidak tertukar

function kode(n) {
  let out = '';
  while (out.length < n) {
    for (const b of crypto.getRandomValues(new Uint8Array(n))) if (b < 248 && out.length < n) out += HURUF[b % 31];
  }
  return out;
}
const rapikan = (v) => str(v, 40).toUpperCase().replace(/[^A-Z0-9]/g, '');
const milikKelas = (id) => 'kelas:' + id;

// Salah kode dibatasi per jaringan. Batasnya longgar karena satu sekolah sering memakai satu alamat internet.
const MAX_SALAH = 30;
const kunciIp = async (req) => 'ip:' + (await sha256(req.headers.get('cf-connecting-ip') || 'lokal'));
const TERKUNCI = 'Terlalu banyak kode salah. Coba lagi 15 menit lagi.';

// ---------- Sesi siswa ----------
export async function hapusSesiSiswa(req, db) {
  const token = getCookie(req, 'ssid');
  if (token) await db.prepare('DELETE FROM student_sessions WHERE token_hash = ?').bind(await sha256(token)).run();
}

export async function currentStudent(req, db) {
  const token = getCookie(req, 'ssid');
  if (!token) return null;
  return db
    .prepare(
      `SELECT s.*, cs.code, c.id AS class_id, c.name AS class_name FROM student_sessions ss
       JOIN students s ON s.id = ss.student_id
       JOIN class_students cs ON cs.student_id = s.id
       JOIN classes c ON c.id = cs.class_id
       WHERE ss.token_hash = ? AND ss.expires_at > ?`
    )
    .bind(await sha256(token), Date.now())
    .first();
}

const publicSiswa = (s) => ({
  id: s.id, name: s.name, avatar: s.avatar, level: s.level, mode: s.mode, createdAt: s.created_at, code: s.code, kelas: s.class_name,
});

/** Perangkat menjadi milik siswa ini: sesi akun pendamping di browser yang sama dihapus. */
async function bukaSesiSiswa(req, db, url, siswa, sebelum = []) {
  const token = randomToken();
  const lama = getCookie(req, 'ssid');
  const guru = getCookie(req, 'sid');
  await db.batch([
    ...sebelum,
    db.prepare('DELETE FROM student_sessions WHERE expires_at < ? OR token_hash = ?').bind(Date.now(), lama ? await sha256(lama) : ''),
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(guru ? await sha256(guru) : ''),
    db.prepare('INSERT INTO student_sessions (token_hash, student_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), siswa.id, Date.now() + HARI_SESI * 864e5),
  ]);
  return json({ student: publicSiswa(siswa) }, 200, {}, [
    sessionCookie(token, url, HARI_SESI * 86400, 'ssid'),
    sessionCookie('', url, 0, 'sid'),
  ]);
}

const cariKelas = (db, code) => db.prepare('SELECT * FROM classes WHERE code = ?').bind(code).first();
const cariSiswa = (db, code) =>
  db
    .prepare(
      `SELECT s.*, cs.code, c.id AS class_id, c.name AS class_name FROM class_students cs
       JOIN students s ON s.id = cs.student_id JOIN classes c ON c.id = cs.class_id WHERE cs.code = ?`
    )
    .bind(code)
    .first();

// ---------- Rute siswa: /siswa/* (tanpa akun pendamping) ----------
export async function siswaApi(path, method, body, req, db, url) {
  if (method === 'POST' && ['/siswa/cek', '/siswa/gabung', '/siswa/masuk'].includes(path)) {
    const ip = await kunciIp(req);
    if (await isLocked(db, ip, MAX_SALAH)) return fail(429, TERKUNCI);
    const code = rapikan(body.code);
    const salah = async () => {
      await noteFailure(db, ip);
      return fail(404, 'Kode tidak ditemukan. Periksa lagi kodenya, ya.');
    };

    if (path === '/siswa/masuk') {
      const s = await cariSiswa(db, code);
      return s ? bukaSesiSiswa(req, db, url, s) : salah();
    }

    if (path === '/siswa/cek' && code.length === 8) {
      const s = await cariSiswa(db, code);
      return s ? json({ jenis: 'siswa', name: s.name, avatar: s.avatar, kelas: s.class_name }) : salah();
    }

    const k = await cariKelas(db, code);
    if (!k) return salah();
    if (path === '/siswa/cek') {
      const p = await db.prepare('SELECT t.name FROM class_teachers ct JOIN teachers t ON t.id = ct.teacher_id WHERE ct.class_id = ? ORDER BY ct.joined_at').bind(k.id).all();
      return json({ jenis: 'kelas', name: k.name, level: k.level, open: !!k.is_open, pendamping: p.results.map((x) => x.name) });
    }

    if (!k.is_open) return fail(403, 'Kelas ini sedang tidak menerima siswa baru. Tanya pendampingmu, ya.');
    const name = str(body.name, 20);
    if (!name) return fail(400, 'Nama belum diisi.');
    const isi = await db
      .prepare('SELECT s.name FROM class_students cs JOIN students s ON s.id = cs.student_id WHERE cs.class_id = ?')
      .bind(k.id)
      .all();
    if (isi.results.length >= MAX_SISWA) return fail(409, 'Kelas ini sudah penuh.');
    if (isi.results.some((x) => x.name.toLowerCase() === name.toLowerCase()))
      return fail(409, 'Nama ini sudah ada di kelas. Kalau itu kamu, masuk dengan Kode Siswa. Kalau bukan, tambahkan nama belakang.');
    const now = new Date().toISOString();
    const s = {
      id: crypto.randomUUID(), name, avatar: str(body.avatar, 16) || '🙂', level: k.level,
      mode: body.mode === 'pendamping' ? 'pendamping' : 'mandiri', created_at: now, code: kode(8), class_name: k.name,
    };
    return bukaSesiSiswa(req, db, url, s, [
      db
        .prepare('INSERT INTO students (id, teacher_id, name, avatar, level, mode, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(s.id, milikKelas(k.id), s.name, s.avatar, s.level, s.mode, now, now),
      db.prepare('INSERT INTO class_students (student_id, class_id, code, joined_at) VALUES (?, ?, ?, ?)').bind(s.id, k.id, s.code, now),
    ]);
  }

  if (path === '/siswa/keluar' && method === 'POST') {
    await hapusSesiSiswa(req, db);
    return json({ ok: true }, 200, {}, [sessionCookie('', url, 0, 'ssid')]);
  }

  // --- wajib masuk sebagai siswa; id siswa SELALU dari sesi, bukan dari kiriman perangkat ---
  const s = await currentStudent(req, db);
  if (!s) return fail(401, 'Silakan masuk dengan Kode Siswa.');

  if (path === '/siswa/state' && method === 'GET') {
    const [progress, drafts] = await db.batch([
      db
        .prepare(
          `SELECT student_id AS pid, module_id AS mid, MAX(stars) AS best, COUNT(*) AS plays, MAX(at) AS at
           FROM results WHERE student_id = ? AND teacher_id = ? GROUP BY module_id`
        )
        .bind(s.id, s.teacher_id),
      db.prepare('SELECT student_id AS pid, module_id AS mid, data, at FROM drafts WHERE student_id = ? AND teacher_id = ?').bind(s.id, s.teacher_id),
    ]);
    return json({
      student: publicSiswa(s),
      progress: progress.results,
      drafts: drafts.results.map((d) => ({ ...d, data: d.data ? JSON.parse(d.data) : null })),
    });
  }

  if (path === '/siswa/sync' && method === 'POST') {
    const punya = (x) => x && x.pid === s.id;
    const results = (Array.isArray(body.results) ? body.results.slice(0, 1000) : []).filter((r) => punya(r) && r.level === s.level);
    const drafts = (Array.isArray(body.drafts) ? body.drafts.slice(0, 200) : []).filter(punya);
    const stmts = [...results.map((r) => stmtHasil(db, s.teacher_id, r)), ...drafts.map((d) => stmtDraft(db, s.teacher_id, d))].filter(Boolean);
    for (let i = 0; i < stmts.length; i += 90) await db.batch(stmts.slice(i, i + 90));
    return json({ ok: true, results: results.length });
  }

  return fail(404, 'Alamat API tidak ditemukan.');
}

// ---------- Rute pendamping: /kelas* (wajib masuk dengan akun) ----------
const NAMA_WAJIB = 'Nama kelas wajib diisi.';
const HASIL = `r.id, r.student_id AS pid, r.module_id AS mid, r.at, r.level, r.mode, r.stars, r.correct, r.total, r.wrong, r.help, r.seconds`;
// teacher_id ikut dicocokkan supaya hasil kiriman akun lain untuk id siswa ini tidak pernah ikut terbaca.
const DARI_HASIL = `FROM class_students cs JOIN students s ON s.id = cs.student_id
  JOIN results r ON r.student_id = s.id AND r.teacher_id = s.teacher_id`;

export async function kelasApi(path, method, body, req, db, teacher) {
  const now = new Date().toISOString();

  if (path === '/kelas' && method === 'GET') {
    const r = await db
      .prepare(
        `SELECT c.id, c.name, c.level, c.code, c.is_open AS open, c.owner_id = ?1 AS pemilik,
           (SELECT COUNT(*) FROM class_students x WHERE x.class_id = c.id) AS siswa,
           (SELECT COUNT(*) FROM class_teachers x WHERE x.class_id = c.id) AS pendamping
         FROM class_teachers ct JOIN classes c ON c.id = ct.class_id WHERE ct.teacher_id = ?1 ORDER BY c.created_at`
      )
      .bind(teacher.id)
      .all();
    return json({ kelas: r.results });
  }

  if (path === '/kelas' && method === 'POST') {
    const name = str(body.name, 60);
    const level = JENJANG.includes(body.level) ? body.level : teacher.level;
    if (!level) return fail(400, 'Pilih jenjang dulu.');
    if (!name) return fail(400, NAMA_WAJIB);
    const n = await db.prepare('SELECT COUNT(*) AS n FROM classes WHERE owner_id = ? AND level = ?').bind(teacher.id, level).first();
    if (n.n >= MAX_KELAS) return fail(409, `Satu akun bisa membuat paling banyak ${MAX_KELAS} kelas per jenjang.`);
    const id = crypto.randomUUID();
    await db.batch([
      db
        .prepare('INSERT INTO classes (id, owner_id, name, level, code, staff_code, is_open, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)')
        .bind(id, teacher.id, name, level, kode(6), kode(10), now),
      db.prepare('INSERT INTO class_teachers (class_id, teacher_id, joined_at) VALUES (?, ?, ?)').bind(id, teacher.id, now),
    ]);
    return json({ id, level }, 201);
  }

  if (path === '/kelas/gabung' && method === 'POST') {
    const ip = await kunciIp(req);
    if (await isLocked(db, ip, MAX_SALAH)) return fail(429, TERKUNCI);
    const k = await db.prepare('SELECT * FROM classes WHERE staff_code = ?').bind(rapikan(body.code)).first();
    if (!k) {
      await noteFailure(db, ip);
      return fail(404, 'Kode Pendamping tidak ditemukan.');
    }
    const n = await db.prepare('SELECT COUNT(*) AS n FROM class_teachers WHERE class_id = ? AND teacher_id <> ?').bind(k.id, teacher.id).first();
    if (n.n >= MAX_PENDAMPING) return fail(409, 'Jumlah pendamping kelas ini sudah penuh.');
    await db.prepare('INSERT OR IGNORE INTO class_teachers (class_id, teacher_id, joined_at) VALUES (?, ?, ?)').bind(k.id, teacher.id, now).run();
    return json({ id: k.id, name: k.name, level: k.level });
  }

  const m = path.match(/^\/kelas\/([\w-]{36})(?:\/(kode|siswa|pendamping|riwayat)(?:\/([\w-]{1,64})(?:\/(kode))?)?)?$/);
  if (!m) return fail(404, 'Alamat API tidak ditemukan.');
  const [, id, bagian, sub, aksi] = m;
  // Hanya pendamping kelas ini yang boleh lewat.
  const k = await db
    .prepare('SELECT c.* FROM classes c JOIN class_teachers ct ON ct.class_id = c.id WHERE c.id = ? AND ct.teacher_id = ?')
    .bind(id, teacher.id)
    .first();
  if (!k) return fail(404, 'Kelas tidak ditemukan.');
  const pemilik = k.owner_id === teacher.id;

  if (!bagian && method === 'GET') {
    const [pendamping, siswa, progress, bisa] = await db.batch([
      db
        .prepare('SELECT t.id, t.name, t.school, t.id = ?2 AS pemilik FROM class_teachers ct JOIN teachers t ON t.id = ct.teacher_id WHERE ct.class_id = ?1 ORDER BY ct.joined_at')
        .bind(id, k.owner_id),
      db
        .prepare(
          `SELECT s.id, s.name, s.avatar, s.level, s.mode, cs.code, cs.joined_at AS joinedAt, s.teacher_id = ?2 AS viaKode, t.name AS pemilik
           FROM class_students cs JOIN students s ON s.id = cs.student_id LEFT JOIN teachers t ON t.id = s.teacher_id
           WHERE cs.class_id = ?1 ORDER BY s.name COLLATE NOCASE`
        )
        .bind(id, milikKelas(id)),
      db
        .prepare(
          `SELECT r.student_id AS pid, r.module_id AS mid, MAX(r.stars) AS best, COUNT(*) AS plays, MAX(r.at) AS at,
             SUM(r.correct) AS correct, SUM(r.total) AS total ${DARI_HASIL} WHERE cs.class_id = ? GROUP BY r.student_id, r.module_id`
        )
        .bind(id),
      db
        .prepare('SELECT id, name, avatar FROM students WHERE teacher_id = ? AND level = ? AND id NOT IN (SELECT student_id FROM class_students) ORDER BY name COLLATE NOCASE')
        .bind(teacher.id, k.level),
    ]);
    return json({
      kelas: { id, name: k.name, level: k.level, code: k.code, staffCode: k.staff_code, open: !!k.is_open, pemilik },
      pendamping: pendamping.results,
      siswa: siswa.results,
      progress: progress.results,
      bisaDitambah: bisa.results,
    });
  }

  if (!bagian && method === 'POST') {
    const name = body.name === undefined ? k.name : str(body.name, 60);
    if (!name) return fail(400, NAMA_WAJIB);
    const open = typeof body.open === 'boolean' ? Number(body.open) : k.is_open;
    await db.prepare('UPDATE classes SET name = ?, is_open = ? WHERE id = ?').bind(name, open, id).run();
    return json({ ok: true });
  }

  if (!bagian && method === 'DELETE') {
    if (!pemilik) return fail(403, 'Hanya pembuat kelas yang bisa menghapus kelas.');
    const punya = milikKelas(id);
    await db.batch([
      db.prepare('DELETE FROM student_sessions WHERE student_id IN (SELECT student_id FROM class_students WHERE class_id = ?)').bind(id),
      db.prepare('DELETE FROM results WHERE teacher_id = ?').bind(punya),
      db.prepare('DELETE FROM drafts WHERE teacher_id = ?').bind(punya),
      db.prepare('DELETE FROM students WHERE teacher_id = ?').bind(punya),
      db.prepare('DELETE FROM class_students WHERE class_id = ?').bind(id),
      db.prepare('DELETE FROM class_teachers WHERE class_id = ?').bind(id),
      db.prepare('DELETE FROM classes WHERE id = ?').bind(id),
    ]);
    return json({ ok: true });
  }

  // Ganti kode yang terlanjur tersebar. Siswa/pendamping yang sudah bergabung tidak terpengaruh.
  if (bagian === 'kode' && !sub && method === 'POST') {
    if (body.jenis === 'pendamping') {
      if (!pemilik) return fail(403, 'Hanya pembuat kelas yang bisa mengganti Kode Pendamping.');
      await db.prepare('UPDATE classes SET staff_code = ? WHERE id = ?').bind(kode(10), id).run();
    } else await db.prepare('UPDATE classes SET code = ? WHERE id = ?').bind(kode(6), id).run();
    return json({ ok: true });
  }

  if (bagian === 'riwayat' && !sub && method === 'GET') {
    const r = await db.prepare(`SELECT ${HASIL} ${DARI_HASIL} WHERE cs.class_id = ? ORDER BY r.at DESC LIMIT 20000`).bind(id).all();
    return json({ results: r.results });
  }

  // Pembuat kelas mengeluarkan pendamping, atau pendamping keluar sendiri. Siswa milik akunnya ikut dilepas.
  if (bagian === 'pendamping' && sub && !aksi && method === 'DELETE') {
    if (sub === k.owner_id) return fail(409, 'Pembuat kelas tidak bisa keluar. Hapus kelasnya bila sudah tidak dipakai.');
    if (!pemilik && sub !== teacher.id) return fail(403, 'Hanya pembuat kelas yang bisa mengeluarkan pendamping.');
    const lepas = 'SELECT cs.student_id FROM class_students cs JOIN students s ON s.id = cs.student_id WHERE cs.class_id = ? AND s.teacher_id = ?';
    await db.batch([
      db.prepare(`DELETE FROM student_sessions WHERE student_id IN (${lepas})`).bind(id, sub),
      db.prepare(`DELETE FROM class_students WHERE student_id IN (${lepas})`).bind(id, sub),
      db.prepare('DELETE FROM class_teachers WHERE class_id = ? AND teacher_id = ?').bind(id, sub),
    ]);
    return json({ ok: true });
  }

  if (bagian === 'siswa' && !sub && method === 'POST') {
    // Masukkan siswa yang sudah ada di akun pendamping ini (kemajuannya ikut).
    const ids = [...new Set((Array.isArray(body.ids) ? body.ids : []).map((x) => str(x, 64)).filter(Boolean))].slice(0, MAX_SISWA);
    const n = await db.prepare('SELECT COUNT(*) AS n FROM class_students WHERE class_id = ?').bind(id).first();
    if (n.n + ids.length > MAX_SISWA) return fail(409, `Satu kelas paling banyak ${MAX_SISWA} siswa.`);
    if (ids.length)
      await db.batch(
        ids.map((sid) =>
          db
            .prepare(
              `INSERT OR IGNORE INTO class_students (student_id, class_id, code, joined_at)
               SELECT id, ?1, ?2, ?3 FROM students WHERE id = ?4 AND teacher_id = ?5 AND level = ?6`
            )
            .bind(id, kode(8), now, sid, teacher.id, k.level)
        )
      );
    return json({ ok: true });
  }

  if (bagian === 'siswa' && sub) {
    const s = await db
      .prepare('SELECT s.* FROM class_students cs JOIN students s ON s.id = cs.student_id WHERE cs.class_id = ? AND s.id = ?')
      .bind(id, sub)
      .first();
    if (!s) return fail(404, 'Siswa tidak ditemukan di kelas ini.');
    const viaKode = s.teacher_id === milikKelas(id);

    if (aksi === 'kode' && method === 'POST') {
      // Kode lama mati dan semua perangkat siswa ini harus masuk lagi.
      await db.batch([
        db.prepare('UPDATE class_students SET code = ? WHERE student_id = ?').bind(kode(8), sub),
        db.prepare('DELETE FROM student_sessions WHERE student_id = ?').bind(sub),
      ]);
      return json({ ok: true });
    }
    if (!aksi && method === 'GET') {
      const r = await db
        .prepare(`SELECT ${HASIL} FROM results r WHERE r.student_id = ? AND r.teacher_id = ? ORDER BY r.at DESC LIMIT 5000`)
        .bind(sub, s.teacher_id)
        .all();
      return json({ results: r.results });
    }
    if (!aksi && method === 'DELETE') {
      const stmts = [
        db.prepare('DELETE FROM student_sessions WHERE student_id = ?').bind(sub),
        db.prepare('DELETE FROM class_students WHERE student_id = ?').bind(sub),
      ];
      // Siswa milik akun hanya dilepas dari kelas; siswa yang bergabung lewat kode dihapus beserta datanya.
      if (viaKode)
        stmts.push(
          db.prepare('DELETE FROM results WHERE student_id = ? AND teacher_id = ?').bind(sub, s.teacher_id),
          db.prepare('DELETE FROM drafts WHERE student_id = ? AND teacher_id = ?').bind(sub, s.teacher_id),
          db.prepare('DELETE FROM students WHERE id = ? AND teacher_id = ?').bind(sub, s.teacher_id)
        );
      await db.batch(stmts);
      return json({ ok: true });
    }
  }

  return fail(404, 'Alamat API tidak ditemukan.');
}

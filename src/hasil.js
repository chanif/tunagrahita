// Perintah simpan hasil belajar & autosave, dipakai oleh sinkronisasi akun dan sinkronisasi siswa.
import { str, int } from './util.js';

const DRAFT_MAX = 20000; // batas ukuran satu autosave (karakter)

/** null bila datanya tidak lengkap. */
export function stmtHasil(db, teacherId, r) {
  const id = str(r.id, 64);
  if (!id || !str(r.pid, 64) || !str(r.mid, 64)) return null;
  return db
    .prepare(
      `INSERT OR IGNORE INTO results (id, teacher_id, student_id, module_id, at, level, mode, stars, correct, total, wrong, help, seconds)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(id, teacherId, str(r.pid, 64), str(r.mid, 64), str(r.at, 40) || new Date().toISOString(), str(r.level, 8), str(r.mode, 16),
      int(r.stars), int(r.correct), int(r.total), int(r.wrong), str(r.help, 300), int(r.seconds));
}

/** Hanya untuk siswa milik teacherId, dan simpanan yang lebih lama tidak menimpa yang lebih baru. */
export function stmtDraft(db, teacherId, d) {
  const pid = str(d?.pid, 64);
  const mid = str(d?.mid, 64);
  const at = str(d?.at, 40);
  const data = d?.data ? JSON.stringify(d.data) : null;
  if (!pid || !mid || !at || (data && data.length > DRAFT_MAX)) return null;
  return db
    .prepare(
      `INSERT INTO drafts (student_id, module_id, teacher_id, data, at)
       SELECT ?1, ?2, ?3, ?4, ?5 WHERE EXISTS (SELECT 1 FROM students WHERE id = ?1 AND teacher_id = ?3)
       ON CONFLICT(student_id, module_id) DO UPDATE SET data = excluded.data, at = excluded.at
       WHERE drafts.teacher_id = excluded.teacher_id AND excluded.at > drafts.at`
    )
    .bind(pid, mid, teacherId, data, at);
}

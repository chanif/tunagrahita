// Daftar jenjang, mata pelajaran, dan semua level/modul.
import { SD } from './sd.js';
import { SMP } from './smp.js';
import { SMA } from './sma.js';
import { HEWAN_MODULES } from './hewan.js';
import { HURUF_MODULES } from './huruf.js';

export const LEVELS = {
  SD: { label: 'SD', full: 'Sekolah Dasar', icon: '🎒' },
  SMP: { label: 'SMP', full: 'Sekolah Menengah Pertama', icon: '📘' },
  SMA: { label: 'SMA', full: 'Sekolah Menengah Atas', icon: '🎓' },
};

export const SUBJECTS = {
  huruf: { name: 'Mengenal Huruf', icon: '🔤', desc: 'Huruf vokal, konsonan & alfabet A–Z', say: 'Mengenal huruf. Ayo belajar huruf dari A sampai Z!' },
  literasi: { name: 'Literasi', icon: '📖', desc: 'Membaca & memahami tulisan', say: 'Literasi. Ayo belajar membaca!' },
  numerasi: { name: 'Numerasi', icon: '🔢', desc: 'Angka, berhitung, uang & jam', say: 'Numerasi. Ayo belajar angka dan uang!' },
  kemandirian: { name: 'Kemandirian', icon: '🧺', desc: 'Merawat diri & kegiatan sehari-hari', say: 'Kemandirian. Ayo belajar melakukan sendiri!' },
  hewan: { name: 'Mengenal Hewan', icon: '🐾', desc: '52 hewan, puzzle & suara hewan', say: 'Mengenal hewan. Ayo berkenalan dengan hewan-hewan!', bonus: true },
};

export const MODULES = [...HURUF_MODULES, ...SD, ...SMP, ...SMA, ...HEWAN_MODULES];

export const moduleById = (id) => MODULES.find((m) => m.id === id) || null;

/** Level untuk jenjang & mapel tertentu, urut dari nomor 1. Modul hewan (level '*') untuk semua jenjang. */
export const modulesFor = (level, subject) =>
  MODULES.filter((m) => (m.level === level || m.level === '*') && (!subject || m.subject === subject)).sort((a, b) => a.no - b.no);

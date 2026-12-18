// ===================== MENGENAL HEWAN (untuk semua jenjang) =====================
import { mod, fc, pilih, puzzle, kelompokRonde } from './lib.js';

// id foto: [Nama, kalimat yang dibacakan]
export const HEWAN = {
  kucing: ['Kucing', 'Kucing berbunyi meong, meong! Kucing suka tidur dan bermain.'],
  anjing: ['Anjing', 'Anjing menggonggong: guk, guk! Anjing bisa menjaga rumah.'],
  kelinci: ['Kelinci', 'Telinga kelinci panjang. Kelinci suka makan wortel.'],
  hamster: ['Hamster', 'Hamster kecil dan lucu. Pipinya bisa menyimpan makanan.'],
  marmut: ['Marmut', 'Marmut gemuk dan bulunya lembut.'],
  ikanmas: ['Ikan Mas', 'Ikan mas hidup di air dan berenang dengan siripnya.'],
  beo: ['Burung Beo', 'Burung beo pintar menirukan suara. Halo, halo! Seperti Ciko!'],
  kenari: ['Burung Kenari', 'Bulu burung kenari kuning dan suaranya merdu.'],
  kurakura: ['Kura-kura', 'Kura-kura berjalan pelan dan punya tempurung yang keras.'],
  landak: ['Landak Mini', 'Badan landak mini penuh duri kecil.'],
  sapi: ['Sapi', 'Sapi berbunyi mooo! Sapi memberi kita susu.'],
  kerbau: ['Kerbau', 'Kerbau suka berendam di lumpur dan membantu petani di sawah.'],
  kambing: ['Kambing', 'Kambing berbunyi mbeek! Kambing suka makan rumput.'],
  domba: ['Domba', 'Bulu domba tebal dan bisa dibuat menjadi benang wol.'],
  kuda: ['Kuda', 'Kuda bisa berlari sangat cepat. Hiiik!'],
  keledai: ['Keledai', 'Keledai kuat membawa barang. Telinganya panjang.'],
  ayam: ['Ayam', 'Ayam jantan berkokok: kukuruyuk! Ayam betina bertelur.'],
  bebek: ['Bebek', 'Bebek berbunyi wek, wek, wek! Bebek pandai berenang.'],
  angsa: ['Angsa', 'Leher angsa panjang dan ia pandai berenang.'],
  kalkun: ['Kalkun', 'Kalkun adalah burung besar dengan bulu ekor yang mekar.'],
  babi: ['Babi', 'Babi berbunyi grok, grok! Hidungnya besar dan bulat.'],
  harimau: ['Harimau', 'Harimau sumatra punya loreng hitam dan oranye. Aum!'],
  singa: ['Singa', 'Singa jantan punya surai yang lebat. Ia disebut raja hutan.'],
  gajah: ['Gajah', 'Gajah sangat besar dan punya belalai yang panjang.'],
  jerapah: ['Jerapah', 'Jerapah punya leher yang sangat panjang.'],
  zebra: ['Zebra', 'Badan zebra bergaris hitam dan putih.'],
  beruang: ['Beruang', 'Beruang madu suka makan madu.'],
  komodo: ['Komodo', 'Komodo adalah kadal terbesar di dunia. Komodo hanya ada di Indonesia!'],
  orangutan: ['Orang Utan', 'Orang utan berbulu cokelat kemerahan dan tinggal di hutan Kalimantan dan Sumatra.'],
  badak: ['Badak', 'Badak punya cula di hidungnya dan kulit yang tebal.'],
  tapir: ['Tapir', 'Badan tapir berwarna hitam dan putih. Hidungnya bisa bergerak.'],
  rusa: ['Rusa', 'Rusa jantan punya tanduk yang bercabang.'],
  monyet: ['Monyet', 'Monyet pandai memanjat pohon dan suka makan pisang.'],
  tupai: ['Tupai', 'Tupai lincah melompat dari dahan ke dahan.'],
  hiu: ['Hiu', 'Hiu adalah ikan besar dengan gigi yang tajam.'],
  lumbalumba: ['Lumba-lumba', 'Lumba-lumba pintar dan suka melompat di laut.'],
  gurita: ['Gurita', 'Gurita punya delapan lengan.'],
  cumi: ['Cumi-cumi', 'Cumi-cumi bisa menyemprotkan tinta hitam.'],
  uburubur: ['Ubur-ubur', 'Badan ubur-ubur lunak seperti agar-agar. Hati-hati, bisa menyengat!'],
  kudalaut: ['Kuda Laut', 'Kepala kuda laut mirip kuda, tetapi ia adalah ikan.'],
  bintanglaut: ['Bintang Laut', 'Bintang laut bentuknya seperti bintang dengan lima lengan.'],
  ular: ['Ular', 'Ular tidak punya kaki. Ia bergerak dengan melata. Sss!'],
  buaya: ['Buaya', 'Buaya punya gigi yang tajam dan suka berjemur.'],
  kadal: ['Kadal', 'Kadal kecil suka berjemur di bawah matahari.'],
  bunglon: ['Bunglon', 'Bunglon bisa mengubah warna kulitnya.'],
  tokek: ['Tokek', 'Tokek berbunyi: to-kek, to-kek!'],
  iguana: ['Iguana', 'Iguana punya duri di punggungnya.'],
  katak: ['Katak', 'Katak pandai melompat. Kwak, kwak!'],
  semut: ['Semut', 'Semut kecil tetapi kuat dan suka bekerja sama.'],
  kupukupu: ['Kupu-kupu', 'Sayap kupu-kupu indah dan berwarna-warni.'],
  nyamuk: ['Nyamuk', 'Nyamuk bisa menggigit. Tidur pakai kelambu, ya!'],
  labalaba: ['Laba-laba', 'Laba-laba punya delapan kaki dan membuat sarang.'],
};

const KELOMPOK = [
  ['peliharaan', '🏡', 'Hewan Peliharaan', ['kucing', 'anjing', 'kelinci', 'hamster', 'marmut', 'ikanmas', 'beo', 'kenari', 'kurakura', 'landak']],
  ['ternak', '🐄', 'Hewan Ternak', ['sapi', 'kerbau', 'kambing', 'domba', 'kuda', 'keledai', 'ayam', 'bebek', 'angsa', 'kalkun', 'babi']],
  ['hutan', '🌳', 'Hewan Hutan', ['harimau', 'singa', 'gajah', 'jerapah', 'zebra', 'beruang', 'komodo', 'orangutan', 'badak', 'tapir', 'rusa', 'monyet', 'tupai']],
  ['laut', '🌊', 'Hewan Laut', ['hiu', 'lumbalumba', 'gurita', 'cumi', 'uburubur', 'kudalaut', 'bintanglaut']],
  ['reptil', '🦎', 'Reptil dan Amfibi', ['ular', 'buaya', 'kadal', 'bunglon', 'tokek', 'iguana', 'katak']],
  ['serangga', '🦋', 'Serangga dan Laba-laba', ['semut', 'kupukupu', 'nyamuk', 'labalaba']],
];

const nama = (id) => HEWAN[id][0];
const kartu = (id) => ({ photo: id, word: nama(id).toUpperCase(), say: `${nama(id)}! ${HEWAN[id][1]}` });

function modulKelompok([key, icon, title, ids], i) {
  // Soal "Mana ...?" — pengecoh dari kelompok yang sama
  const soal = ids.slice(0, Math.min(ids.length, 6)).map((id, k) => ({
    prompt: `Mana ${nama(id).toLowerCase()}?`,
    options: [id, ids[(k + 1) % ids.length], ids[(k + 3) % ids.length]].filter((x, j, a) => a.indexOf(x) === j).map((p) => ({ photo: p })),
  }));
  const pz = [ids[0], ids[Math.floor(ids.length / 2)]].map((id) => ({ photo: id, label: nama(id), say: HEWAN[id][1] }));
  return mod(`hewan-${key}`, '*', 'hewan', i + 1, icon, title, `Siswa mengenal ${title.toLowerCase()}: ${ids.map(nama).join(', ')}.`, [
    fc('Flashcard Hewan', ids.map(kartu), 'Balik kartu, sebutkan nama hewan, dan tirukan suaranya bersama-sama. Tanyakan apakah siswa pernah melihatnya.', 'Hewan apa ini? Ketuk kartunya!'),
    pilih('Mana Hewannya?', soal, 'Sebutkan ciri hewan bila siswa ragu (mis. "lehernya panjang").', { acak: true }),
    puzzle('Puzzle Hewan', pz, 'Arahkan siswa melihat bayangan gambar di papan untuk mencari tempat kepingan.'),
  ]);
}

const darat = { id: 'darat', emoji: '🌳', label: 'Darat' };
const air = { id: 'air', emoji: '🌊', label: 'Air' };
const di = (id, g) => ({ photo: id, label: nama(id), say: nama(id).toLowerCase(), group: g });

export const HEWAN_MODULES = [
  ...KELOMPOK.map(modulKelompok),
  mod('hewan-rumah', '*', 'hewan', 7, '🏞️', 'Di Mana Hewan Tinggal?', 'Siswa mengelompokkan hewan yang hidup di darat dan di air.', [
    kelompokRonde('Darat atau Air?', [
      { prompt: 'Geser hewan ke tempat tinggalnya!', groups: [darat, air], items: [di('kucing', 'darat'), di('gajah', 'darat'), di('ikanmas', 'air'), di('hiu', 'air')] },
      { prompt: 'Geser hewan ke tempat tinggalnya!', groups: [darat, air], items: [di('jerapah', 'darat'), di('kambing', 'darat'), di('gurita', 'air'), di('lumbalumba', 'air'), di('kudalaut', 'air')] },
      { prompt: 'Geser hewan ke tempat tinggalnya!', groups: [darat, air], items: [di('harimau', 'darat'), di('kuda', 'darat'), di('bintanglaut', 'air'), di('uburubur', 'air')] },
    ], 'Tanyakan: "Hewan ini bisa bernapas di dalam air atau tidak?"'),
  ]),
  mod('hewan-suara', '*', 'hewan', 8, '🔊', 'Suara Hewan', 'Siswa menghubungkan suara dengan hewannya.', [
    pilih('Suara Siapa Ini?', [
      ['Meong, meong! Suara siapa ini?', 'kucing', 'anjing', 'sapi'],
      ['Guk, guk! Suara siapa ini?', 'anjing', 'kucing', 'ayam'],
      ['Kukuruyuk! Suara siapa ini?', 'ayam', 'bebek', 'kambing'],
      ['Wek, wek, wek! Suara siapa ini?', 'bebek', 'ayam', 'kucing'],
      ['Mooo! Suara siapa ini?', 'sapi', 'kambing', 'kuda'],
      ['Mbeek! Suara siapa ini?', 'kambing', 'sapi', 'anjing'],
      ['Kwak, kwak! Suara siapa ini?', 'katak', 'bebek', 'ular'],
      ['Aum! Suara siapa ini?', 'harimau', 'kelinci', 'kucing'],
    ].map(([s, ...ids]) => ({ prompt: s, say: s, options: ids.map((p) => ({ photo: p })) })),
    'Tirukan suara hewan dengan ekspresif; ajak siswa ikut menirukan.', { acak: true }),
  ]),
];

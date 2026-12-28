// Hitungan murni di balik demo di dalam toko, tanpa tampilan, supaya mudah diuji.

/* ---------- Pengurutan. Tiap yield = satu langkah: satu perbandingan atau satu pemindahan, pada posisi [i, j] ---------- */
const tukar = (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
export const URUT = {
  'Bubble sort': function* (a) {
    for (let n = a.length - 1, ada = true; ada && n > 0; n--) {
      ada = false;
      for (let i = 0; i < n; i++) {
        yield [i, i + 1];
        if (a[i] > a[i + 1]) { tukar(a, i, i + 1); ada = true; yield [i, i + 1]; }
      }
    }
  },
  'Insertion sort': function* (a) {
    for (let k = 1; k < a.length; k++) for (let i = k; i > 0; i--) {
      yield [i - 1, i];
      if (a[i - 1] <= a[i]) break;
      tukar(a, i - 1, i);
      yield [i - 1, i];
    }
  },
  'Merge sort': function* urut(a, kiri = 0, kanan = a.length) {
    if (kanan - kiri < 2) return;
    const tengah = (kiri + kanan) >> 1;
    yield* urut(a, kiri, tengah);
    yield* urut(a, tengah, kanan);
    const b = a.slice(kiri, kanan), m = tengah - kiri;
    for (let i = 0, j = m, k = kiri; k < kanan; k++) {
      if (i < m && j < b.length) yield [kiri + i, kiri + j];
      a[k] = j >= b.length || i < m && b[i] <= b[j] ? b[i++] : b[j++];
      yield [k, k];
    }
  },
  'Quick sort': function* urut(a, kiri = 0, kanan = a.length - 1) {
    if (kiri >= kanan) return;
    let batas = kiri;
    for (let i = kiri; i < kanan; i++) {
      yield [i, kanan];
      if (a[i] < a[kanan]) { if (i !== batas) { tukar(a, i, batas); yield [i, batas]; } batas++; }
    }
    if (batas !== kanan) { tukar(a, batas, kanan); yield [batas, kanan]; }
    yield* urut(a, kiri, batas - 1);
    yield* urut(a, batas + 1, kanan);
  }
};
export const DATA = {
  Acak: n => { const a = DATA['Hampir urut'](n, 0); for (let i = n - 1; i > 0; i--) tukar(a, i, Math.floor(Math.random() * (i + 1))); return a; },
  'Hampir urut': (n, geser = 3) => { const a = Array.from({ length: n }, (_, i) => i + 1); for (let k = 0; k < geser; k++) { const i = Math.floor(Math.random() * (n - 1)); tukar(a, i, i + 1); } return a; },
  Terbalik: n => Array.from({ length: n }, (_, i) => n - i)
};

/* ---------- Pohon pencarian biner. Simpul: { v, kiri, kanan } ---------- */
// Jalur yang dilewati saat mencari v; simpul terakhir adalah v itu sendiri bila ada.
export const telusuri = (akar, v) => {
  const jalur = [];
  for (let s = akar; s; s = v < s.v ? s.kiri : s.kanan) { jalur.push(s); if (s.v === v) break; }
  return jalur;
};
export const tanam = (akar, v) => {
  const baru = { v, kiri: null, kanan: null }, induk = telusuri(akar, v).at(-1);
  if (!induk) return baru;
  if (induk.v !== v) induk[v < induk.v ? 'kiri' : 'kanan'] = baru;
  return akar;
};
export const cabut = (s, v) => {
  if (!s) return null;
  if (v < s.v) s.kiri = cabut(s.kiri, v);
  else if (v > s.v) s.kanan = cabut(s.kanan, v);
  else if (!s.kiri || !s.kanan) return s.kiri || s.kanan;
  else { let g = s.kanan; while (g.kiri) g = g.kiri; s.v = g.v; s.kanan = cabut(s.kanan, g.v); }
  return s;
};
export const berurutan = s => s ? [...berurutan(s.kiri), s.v, ...berurutan(s.kanan)] : [];
export const tinggi = s => s ? 1 + Math.max(tinggi(s.kiri), tinggi(s.kanan)) : 0;
export const seimbang = v => {
  if (!v.length) return null;
  const m = v.length >> 1;
  return { v: v[m], kiri: seimbang(v.slice(0, m)), kanan: seimbang(v.slice(m + 1)) };
};

/* ---------- AHP: matriks perbandingan berpasangan menjadi bobot (rata-rata geometrik) dan rasio konsistensi ---------- */
const jumlah = a => a.reduce((x, y) => x + y, 0);
const RI = [0, 0, 0, .58, .9, 1.12, 1.24, 1.32, 1.41]; // indeks acak Saaty
export const ahp = m => {
  const n = m.length, g = m.map(b => b.reduce((x, y) => x * y, 1) ** (1 / n)), bobot = g.map(x => x / jumlah(g));
  const lambda = jumlah(m.map((b, i) => jumlah(b.map((x, j) => x * bobot[j])) / bobot[i])) / n;
  return { bobot, cr: Math.max(0, (lambda - n) / (n - 1) / RI[n]) };
};

/* ---------- TOPSIS: nilai 0 sampai 1, makin dekat ke kondisi ideal makin tinggi. makin[j] = false bila makin kecil makin baik ---------- */
export const topsis = (data, bobot, makin) => {
  const panjang = bobot.map((_, j) => Math.hypot(...data.map(b => b[j])));
  const v = data.map(b => b.map((x, j) => x / panjang[j] * bobot[j]));
  const ujung = f => bobot.map((_, j) => Math[makin[j] === f ? 'max' : 'min'](...v.map(b => b[j])));
  const jarak = (b, u) => Math.hypot(...b.map((x, j) => x - u[j]));
  const baik = ujung(true), buruk = ujung(false);
  return v.map(b => { const p = jarak(b, baik), q = jarak(b, buruk); return q / (p + q); });
};

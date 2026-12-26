// Membaca dan memeriksa semua isi situs. Bila ada data yang salah, build berhenti
// dengan nama file dan kolomnya, sehingga situs yang sudah daring tidak ikut rusak.
import { z } from 'astro/zod';
import profilJson from '../data/profil.json';
import karyaJson from '../data/karya.json';
import prestasiJson from '../data/prestasi.json';
import peranJson from '../data/peran.json';
import sangkimaJson from '../data/sangkima.json';
import riwayatJson from '../data/riwayat.json';
import posterJson from '../data/poster.json';
import { ETALASE, HATS, P } from './gambar.js';

const teks = z.string().trim().min(1, 'wajib diisi');
const bebas = z.string().nullish().transform(v => v ?? '');
const url = z.string().regex(/^https?:\/\//, 'harus diawali http:// atau https://');
const urlBebas = bebas.refine(v => !v || /^https?:\/\//.test(v), 'harus diawali http:// atau https://');
const warna = z.string().regex(/^#[0-9a-f]{6}$/i, 'harus kode warna seperti #2f6f8f');
const daftar = isi => z.array(isi).nullish().transform(v => v ?? []);
const salahSatu = objek => z.enum(Object.keys(objek));

const baca = (nama, bentuk, isi) => {
  const hasil = z.object(bentuk).safeParse(isi);
  if (hasil.success) return hasil.data;
  throw new Error(`Data src/data/${nama}.json perlu diperbaiki:\n` + hasil.error.issues.map(i => `- ${i.path.join(' > ')}: ${i.message}`).join('\n'));
};

export const profil = baca('profil', {
  nama: teks, peran: z.array(teks).min(1), status: teks, lokasi: teks, email: z.email(),
  tautan: daftar(z.object({ teks, tombol: teks, url })), studi: daftar(teks), keahlian: daftar(teks)
}, profilJson);

export const { kategori } = baca('karya', {
  kategori: z.array(z.object({
    nama: teks,
    karya: z.array(z.object({ nama: teks, ruko: bebas, ket: teks, bahan: daftar(teks), link: urlBebas, warna, gambar: salahSatu(ETALASE), foto: bebas })).min(1)
  })).min(1)
}, karyaJson);

export const prestasi = baca('prestasi', {
  utama: z.object({ gelar: teks, lomba: teks, ket: teks, tautan: daftar(z.object({ teks, url })) }),
  piala: daftar(z.object({ juara: z.number().int().min(1), lomba: teks, ket: bebas }))
}, prestasiJson);

export const peran = baca('peran', {
  daftar: z.array(z.object({ label: teks, topi: salahSatu(HATS), baju: warna, mik: z.boolean().nullish() })).min(1)
}, peranJson).daftar;

export const sangkima = baca('sangkima', {
  ket: teks,
  program: daftar(z.object({ benda: salahSatu(P), nama: teks, isi: teks, link: urlBebas, aksi: bebas }))
}, sangkimaJson);

export const riwayat = baca('riwayat', {
  daftar: z.array(z.object({ peran: teks, tempat: teks, waktu: teks })).min(1)
}, riwayatJson).daftar;

export const poster = baca('poster', {
  daftar: z.array(z.object({ judul: teks, kecil: teks, warna, gambar: z.enum(['saya', 'kertas', 'piagam']), isi: z.array(teks).min(1) })).min(1)
}, posterJson).daftar;

// Alamat di dalam situs, tetap benar bila situs dipasang di subfolder (misalnya GitHub Pages).
export const alamat = jalur => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + jalur.replace(/^\//, '');

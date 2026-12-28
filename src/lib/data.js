// Membaca dan memeriksa semua isi situs. Bila ada data yang salah, build berhenti
// dengan nama file dan kolomnya, sehingga situs yang sudah daring tidak ikut rusak.
import { existsSync, statSync } from 'node:fs';
import { z } from 'astro/zod';
import { ETALASE, HATS, P } from './gambar.js';

const berkas = import.meta.glob('../data/*.json', { eager: true, import: 'default' });

const teks = z.string().trim().min(1, 'wajib diisi');
const bebas = z.string().nullish().transform(v => (v ?? '').trim());
const warna = z.string().regex(/^#[0-9a-f]{6}$/i, 'harus kode warna seperti #2f6f8f');
const daftar = isi => z.array(isi).nullish().transform(v => v ?? []);
const salahSatu = objek => z.enum(Object.keys(objek));
const ya = z.boolean().nullish().transform(Boolean);
// Dua kolom yang ada di hampir semua entri: album foto dan daftar tautan.
const foto = daftar(z.object({ gambar: teks, ket: bebas }));
const tautan = daftar(z.object({
  teks: bebas.transform(v => v || 'Buka tautan'),
  url: z.string().trim().regex(/^https?:\/\//, 'harus diawali http:// atau https://')
}));

const baca = (nama, bentuk) => {
  const hasil = bentuk.safeParse(berkas[`../data/${nama}.json`]);
  if (hasil.success) return hasil.data;
  const letak = p => p.map(k => typeof k === 'number' ? `nomor ${k + 1}` : k).join(' > ');
  throw new Error(`Data src/data/${nama}.json perlu diperbaiki:\n` + hasil.error.issues.map(i => `- ${letak(i.path)}: ${i.message}`).join('\n'));
};
const satu = (nama, bentuk) => baca(nama, z.object(bentuk));
const banyak = (nama, bentuk) => baca(nama, z.array(z.object(bentuk)));

/* ---------- Bagian tunggal ---------- */
export const profil = satu('profil', {
  nama: teks, foto: bebas, peran: z.array(teks).min(1), status: teks, lokasi: teks, email: z.email(),
  tautan: daftar(z.object({ teks, tombol: teks, url: z.string().regex(/^https?:\/\//, 'harus diawali http:// atau https://') })),
  studi: daftar(teks), keahlian: daftar(teks)
});
// Cara mengirim email, dari yang jalan di semua peramban sampai yang butuh aplikasi.
const ke = encodeURIComponent(profil.email);
export const surat = {
  gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${ke}`,
  aplikasi: `mailto:${profil.email}`
};
export const tentang = satu('tentang', { isi: z.array(teks).min(1), tautan, foto });
export const desa = satu('desa', { nama: teks, ket: teks, tautan, foto });
const bagian = z.object({ menu: teks, judul: teks }), poster = z.object({ judul: teks, kecil: teks });
export const tampilan = satu('tampilan', {
  seo: z.object({ judul: teks, ket: teks, gambar: bebas }),
  lab: z.object({ sapaan: teks, papan: teks, bukti: daftar(z.object({ besar: teks, kecil: teks, tuju: z.enum(['prestasi', 'publikasi', 'praktikum', 'sertifikat', 'karya', 'riwayat']) })) }),
  karya: bagian, prestasi: bagian, peran: bagian, desa: z.object({ menu: teks }),
  riwayat: bagian.extend({ ket: bebas }), dokumentasi: bagian.extend({ ket: bebas }),
  kontak: bagian.extend({ papan: teks, kapal: teks }),
  poster: z.object({ tentang: poster, publikasi: poster, sertifikat: poster }),
  gim: z.object({ tampil: ya, menu: teks, judul: teks, ket: teks, tombol: teks }),
  paspor: z.object({ tampil: ya, judul: teks, ket: teks, penuh: teks })
});

/* ---------- Koleksi: tiap berkas adalah daftar entri, urutannya mengikuti admin ---------- */
const cerita = z.object({ masalah: bebas, peran: bebas, cara: bebas, hasil: bebas }).nullish();
const karya = banyak('karya', { nama: teks, kategori: teks, ruko: bebas, ket: teks, cerita, bahan: daftar(teks), tautan, foto, pajangan: foto, piagam: daftar(teks), warna, gambar: salahSatu(ETALASE), demo: z.enum(['', 'tidak', 'urut', 'pohon', 'bursa', 'esp32']).nullish() });
// Kategori mengikuti urutan di admin. Kategori lama yang namanya sudah diganti tetap tampil di belakang.
const nama = [...new Set([...satu('kategori', { daftar: daftar(z.object({ nama: teks })) }).daftar.map(k => k.nama), ...karya.map(k => k.kategori)])];
export const kategori = nama.map(n => ({ nama: n, karya: karya.filter(k => k.kategori === n) })).filter(k => k.karya.length);

export const prestasi = banyak('prestasi', { gelar: teks, lomba: teks, waktu: bebas, utama: ya, ket: bebas, tautan, foto });
export const peran = banyak('peran', { label: teks, topi: salahSatu(HATS), baju: warna, mik: ya, tautan, foto });
export const program = banyak('program', { nama: teks, isi: teks, benda: salahSatu(P), tautan, foto });
export const riwayat = banyak('riwayat', { peran: teks, tempat: teks, waktu: teks, tautan, foto });
export const publikasi = banyak('publikasi', { judul: teks, terbit: teks, posisi: bebas, tautan, foto });
export const sertifikat = banyak('sertifikat', { nama: teks, penerbit: bebas, tautan, foto });
export const dokumentasi = banyak('dokumentasi', { judul: teks, tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}/, 'tanggal wajib diisi'), tempat: bebas, ket: bebas, tautan, foto })
  .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

// Alamat di dalam situs, tetap benar bila situs dipasang di subfolder (misalnya GitHub Pages).
export const alamat = jalur => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + jalur.replace(/^\//, '');

/* ---------- CV: PDF di public/cv. Bernilai null bila belum ada berkasnya, dan semua bagian CV ikut hilang ---------- */
const { berkas: pdf, tanggal, ...isiCv } = satu('cv', { judul: teks, ket: bebas, berkas: bebas, tanggal: bebas });
const letakCv = `public${decodeURI(pdf)}`;
export const cv = pdf && existsSync(letakCv) ? {
  ...isiCv,
  alamat: alamat(pdf),
  ukuran: `${Math.ceil(statSync(letakCv).size / 1024)} KB`,
  bulan: tanggal && new Date(tanggal).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
} : null;

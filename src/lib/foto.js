// Foto dari admin disimpan di src/foto. Saat build, tiap foto dipotong ke ukuran tampilnya (WebP),
// jadi pengunjung tidak pernah mengunduh berkas aslinya.
import { getImage } from 'astro:assets';

const berkas = import.meta.glob('/src/foto/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', { eager: true, import: 'default' });
const cari = alamat => {
  const ada = berkas['/' + decodeURI(alamat).replace(/^\//, '')];
  if (!ada) console.warn(`[foto] ${alamat} tidak ditemukan di src/foto, jadi dilewati.`);
  return ada;
};
const SISI = 1400;

// Foto kecil yang tampil di adegan. Ukurannya dalam piksel layar; dibuat dua kali lipat supaya tajam.
// 'attention' memotong di sekitar bagian yang paling menonjol. Untuk foto orang, 'top' lebih aman supaya kepala tidak terpotong.
export const kecil = async (alamat, lebar, tinggi, position = 'attention') => {
  const src = alamat && cari(alamat);
  return src ? (await getImage({ src, width: lebar * 2, height: tinggi * 2, fit: 'cover', position, format: 'webp', quality: 68 })).src : '';
};

// Gambar saat tautan situs dibagikan. JPEG, karena sebagian aplikasi belum menampilkan WebP.
export const pratinjau = async alamat => {
  const src = alamat && cari(alamat);
  return src ? (await getImage({ src, width: 1200, height: 630, fit: 'cover', position: 'attention', format: 'jpeg', quality: 80 })).src : '';
};

// Satu album: foto pertama dapat versi kecil, semuanya dapat versi besar yang baru diunduh saat dibuka.
export const album = async (daftar, lebar, tinggi, semua = false) => Promise.all(
  daftar.filter(f => cari(f.gambar)).map(async (f, i) => {
    const src = cari(f.gambar), skala = Math.min(1, SISI / Math.max(src.width, src.height));
    const besar = await getImage({ src, width: Math.round(src.width * skala), height: Math.round(src.height * skala), format: 'webp', quality: 76 });
    return { ket: f.ket, besar: besar.src, kecil: i && !semua ? '' : await kecil(f.gambar, lebar, tinggi) };
  })
);

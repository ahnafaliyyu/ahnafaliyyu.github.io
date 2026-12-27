// Membuat gambar tiap halaman CV dari berkas PDF di admin, supaya pratinjaunya di situs selalu sama dengan PDF-nya.
// Berjalan otomatis sebelum `npm run dev` dan `npm run build`. Hasilnya di src/cv dan tidak ikut disimpan di GitHub.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const LEBAR = 1400, PALING_BANYAK = 4, tujuan = 'src/cv';
mkdirSync(tujuan, { recursive: true });
const { berkas } = JSON.parse(readFileSync('src/data/cv.json', 'utf8'));
const asal = berkas && `public${decodeURI(berkas)}`;
let jumlah = 0;
if (asal && !existsSync(asal)) console.warn(`[cv] ${asal} tidak ditemukan, jadi bagian CV disembunyikan.`);
else if (asal) try {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await getDocument({ data: new Uint8Array(readFileSync(asal)), verbosity: 0 }).promise;
  const banyak = Math.min(pdf.numPages, PALING_BANYAK);
  for (let i = 1; i <= banyak; i++) {
    const hal = await pdf.getPage(i), viewport = hal.getViewport({ scale: LEBAR / hal.getViewport({ scale: 1 }).width });
    const { canvas } = pdf.canvasFactory.create(Math.round(viewport.width), Math.round(viewport.height));
    await hal.render({ canvas, viewport }).promise;
    writeFileSync(`${tujuan}/halaman-${i}.png`, canvas.toBuffer('image/png'));
  }
  jumlah = banyak;
} catch (e) {
  console.warn(`[cv] Gambar halaman tidak bisa dibuat (${e.message}). Tombol unduhnya tetap ada.`);
}
// Hanya halaman sampai angka ini yang dipakai situs, jadi sisa gambar dari CV lama tidak ikut tampil.
writeFileSync(`${tujuan}/jumlah.json`, JSON.stringify(jumlah));
console.log(`[cv] ${jumlah} halaman`);

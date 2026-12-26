// Menyalin Sveltia CMS dari node_modules ke public/admin/cms supaya admin tidak bergantung pada CDN,
// sekaligus menerjemahkan tulisan yang sering terlihat (scripts/bahasa-admin.json).
// Berjalan otomatis sebelum `npm run dev` dan `npm run build`.
import { cpSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
const asal = 'node_modules/@sveltia/cms', tujuan = 'public/admin/cms';
rmSync(tujuan, { recursive: true, force: true });
cpSync(`${asal}/dist`, tujuan, { recursive: true, filter: f => !f.endsWith('.map') && !f.endsWith('.mjs') });

// Teks aslinya dicari persis. Bila berubah di versi baru, tulisan itu kembali berbahasa Inggris dan tidak ada yang rusak.
const baca = f => JSON.parse(readFileSync(f, 'utf8'));
const inggris = baca(`${asal}/locales/en-US.json`), indonesia = baca('scripts/bahasa-admin.json');
const petik = s => '`' + s.replace(/[\\`]|\$\{/g, '\\$&') + '`';
const berkas = `${tujuan}/sveltia-cms.js`;
let isi = readFileSync(berkas, 'utf8');
const lewat = Object.entries(indonesia).filter(([kunci, baru]) => {
  const lama = kunci.split('.').reduce((o, k) => o?.[k], inggris), nama = kunci.split('.').at(-1);
  if (typeof lama !== 'string') return true;
  const cari = `${nama}:${petik(lama)}`;
  if (!isi.includes(cari)) return true;
  isi = isi.replaceAll(cari, () => `${nama}:${petik(baru)}`);
}).map(([kunci]) => kunci);
writeFileSync(berkas, isi);
if (lewat.length) console.log(`[admin] ${lewat.length} tulisan tetap berbahasa Inggris: ${lewat.join(', ')}`);

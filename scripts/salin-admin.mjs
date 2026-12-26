// Menyalin Sveltia CMS dari node_modules ke public/admin/cms supaya admin tidak bergantung pada CDN.
// Berjalan otomatis sebelum `npm run dev` dan `npm run build`.
import { cpSync, rmSync } from 'node:fs';
const asal = 'node_modules/@sveltia/cms/dist', tujuan = 'public/admin/cms';
rmSync(tujuan, { recursive: true, force: true });
cpSync(asal, tujuan, { recursive: true, filter: f => !f.endsWith('.map') && !f.endsWith('.mjs') });

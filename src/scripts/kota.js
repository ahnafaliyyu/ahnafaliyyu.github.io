// Satu-satunya JavaScript di situs publik: gerak dan interaksi. Isi halaman sudah jadi HTML saat build.
import './foto.js';
import './salin.js';
import { capToko, capDemo, capGim, umumkan } from './paspor.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const nomor = (e, el) => [...el.children].indexOf(e.target.closest('button'));
const tekan = (tombol, i) => tombol.forEach((b, k) => b.setAttribute('aria-pressed', k === i));

/* ---------- Pejalan: mengejar kursor, atau mengikuti gulir bila tidak ada kursor ---------- */
const kejar = (x, gambar) => {
  let tujuan = x, raf = 0, lalu = 0;
  const langkah = kini => {
    const d = tujuan - x;
    if (Math.abs(d) < 1.5) { x = tujuan; raf = 0; gambar(x, 0); return; }
    x += d * (1 - Math.exp((lalu - kini) / 260)); lalu = kini;
    gambar(x, d);
    raf = requestAnimationFrame(langkah);
  };
  gambar(x, 0);
  return v => {
    tujuan = v;
    if (calm) { x = v; gambar(x, 0); } else if (!raf) { lalu = performance.now(); raf = requestAnimationFrame(langkah); }
  };
};
const adegan = $$('.sc');
const lampu = $$('#lampu li');
const nyala = x => { for (const li of lampu) { const r = li.getBoundingClientRect(); if (r.left + r.width / 2 < x + 40) li.classList.add('on'); } };
let xLampu = 0;
const jalan = adegan.map(s => {
  if (s.id === 'lab') {
    const me = $('#me'), ke = kejar(715, x => me.setAttribute('transform', `translate(${x.toFixed(1)} 0)`));
    return v => { const m = me.ownerSVGElement.getScreenCTM(); ke(Math.max(470, Math.min(990, (v - m.e) / m.a))); };
  }
  const w = $('.walker', s);
  if (!w) return () => {};
  return kejar(s.id === 'sangkima' ? 300 : 60, (x, d) => {
    const cepat = Math.abs(d) > 12;
    w.style.transform = `translateX(${x.toFixed(1)}px)`;
    w.classList.toggle('go', cepat);
    if (cepat) w.firstElementChild.style.transform = d < 0 ? 'scaleX(-1)' : '';
    if (s.id === 'riwayat') nyala(xLampu = x);
  });
});
if (calm) lampu.forEach(l => l.classList.add('on'));
$('#lampu').addEventListener('scroll', () => nyala(xLampu), { passive: true });
$('#lampu').addEventListener('pointerover', e => e.target.closest('li')?.classList.add('on'));
const kursor = new Set();
adegan.forEach((s, i) => {
  s.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { kursor.add(i); jalan[i](e.clientX); } });
  s.addEventListener('pointerleave', () => kursor.delete(i));
});

/* ---------- Waktu: langit, matahari, dan jam mengikuti gulir ---------- */
const LANGIT = [['f8dcc0', 'f3c4a4'], ['a9d8dd', 'd3ecec'], ['f6cf8f', 'f3c383'], ['f5b48a', 'ee9c78'], ['5d4a7a', 'f2a05e'], ['18223f', '2a3866'], ['121a33', '22305a']].map(p => p.map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))));
const PUKUL = [7, 12, 15.5, 16.5, 17.75, 19, 21];
const campur = (a, b, f) => a + (b - a) * f;
const jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const langit = $('#sky'), surya = $('#sun'), bulan = $('#moon'), bintang = $('#stars'), jam = $('#jam b'), saat = $('#jam em'), menu = $$('#nav a');
let antre = 0;
const waktu = () => {
  antre = 0;
  const H = innerHeight, L = innerWidth, c = H / 2 + 28;
  let i = adegan.findIndex(s => s.getBoundingClientRect().bottom > c);
  if (i < 0) i = adegan.length - 1;
  const r = adegan[i].getBoundingClientRect(), f = jepit((c - r.top) / r.height);
  const t = jepit(i + f - .5, 0, 6), k = Math.min(5, Math.floor(t)), g = t - k;
  // Warna tetap di tengah adegan dan berganti di sekitar perbatasan.
  const e = jepit((g - .28) / .44), s = e * e * (3 - 2 * e);
  ['--a', '--b'].forEach((n, q) => langit.style.setProperty(n, `rgb(${LANGIT[k][q].map((v, j) => Math.round(campur(v, LANGIT[k + 1][q][j], s)))})`));
  const p = t / 4.4;
  surya.style.transform = `translate(${(campur(.1, .52, p) * L).toFixed()}px,${((.62 - 1.9 * p * (1.12 - p) + Math.max(0, t - 3.4) * .9) * H).toFixed()}px)`;
  bulan.style.transform = `translate(${Math.min(.84 * L, L - 84).toFixed()}px,${(campur(1.1, L < 760 ? .21 : .1, jepit((t - 4.4) / .6)) * H).toFixed()}px)`;
  bintang.style.opacity = jepit((t - 4.3) / .6);
  const menit = Math.round(campur(PUKUL[k], PUKUL[k + 1], g) * 12) * 5, j = menit / 60;
  jam.textContent = `${Math.floor(j)}.${menit % 60}`.replace(/\d+/g, n => n.padStart(2, '0'));
  saat.textContent = j < 10.5 ? 'pagi' : j < 15 ? 'siang' : j < 17.5 ? 'sore' : j < 18.5 ? 'senja' : 'malam';
  menu.forEach((a, q) => q + 1 === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  if (i && !kursor.has(i)) jalan[i](campur(.14, .86, f) * L);
};
const minta = () => { antre ||= requestAnimationFrame(waktu); };
addEventListener('scroll', minta, { passive: true });
addEventListener('resize', minta);
waktu();

/* ---------- Tombol geser: tampil hanya bila deretnya lebih lebar dari layar ---------- */
const geser = (deret, induk) => {
  const alat = document.createElement('div');
  alat.className = 'geser';
  alat.innerHTML = '<button aria-label="Geser ke kiri">&lsaquo;</button><button aria-label="Geser ke kanan">&rsaquo;</button>';
  induk.append(alat);
  const kini = () => deret.find(d => !d.hidden);
  const segar = () => {
    const d = kini(), sisa = d.scrollWidth - d.clientWidth;
    alat.hidden = sisa < 60 || getComputedStyle(d).overflowX === 'visible';
    [d.scrollLeft < 8, d.scrollLeft > sisa - 8].forEach((habis, i) => alat.children[i].setAttribute('aria-disabled', habis));
  };
  alat.addEventListener('click', e => { const i = nomor(e, alat), d = kini(); if (i >= 0) d.scrollBy({ left: (i ? .75 : -.75) * d.clientWidth, behavior: calm ? 'auto' : 'smooth' }); });
  const ukur = new ResizeObserver(segar);
  deret.forEach(d => { d.addEventListener('scroll', segar, { passive: true }); ukur.observe(d); });
};
adegan.forEach(s => { const d = $$(':scope>.deret', s); if (d.length) geser(d, s); });
geser([$('.posters')], $('.papan'));

/* ---------- Karya ---------- */
const arah = $('.arah'), deret = $$('.ruko'), resep = $$('.resep article');
// Foto di dalam SVG baru diunduh saat adegannya dekat dan barisnya tampil.
const muat = s => $$('[data-href]', s).forEach(g => { if (!g.closest('[hidden]')) { g.setAttribute('href', g.dataset.href); g.removeAttribute('data-href'); } });
const dekat = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { muat(e.target); dekat.unobserve(e.target); } }), { rootMargin: '600px 0px' });
adegan.forEach(s => dekat.observe(s));
const pilih = (c, i) => {
  tekan([...arah.children], c);
  deret.forEach((d, k) => { d.hidden = k !== c; });
  muat(deret[c]);
  [...deret[c].children].forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
  resep.forEach(a => { a.hidden = a.dataset.k !== `${c},${i}`; });
};
arah.addEventListener('click', e => { const c = nomor(e, arah); if (c >= 0) { pilih(c, 0); deret[c].scrollLeft = 0; } });
/* ---------- Masuk ke toko: pintu terbuka, layar mendekat, lalu bagian dalamnya tampak ---------- */
const toko = $('#toko'), jalanKarya = $('#karya');
let pulang = null;
const masuk = (c, i, asal) => {
  if (toko.open) return;
  pilih(c, i);
  pulang = asal;
  const b = deret[c].children[i], cetakan = $(`template[data-toko="${c},${i}"]`), r = b.getBoundingClientRect(), s = jalanKarya.getBoundingClientRect();
  // Letak pintu di dalam gambar ruko, dijaga tetap di dalam layar.
  const x = jepit(r.left + r.width * .78, 20, innerWidth - 20), y = jepit(r.top + r.height * .78, 80, innerHeight - 20);
  $('.isi-toko').replaceChildren(cetakan.content.cloneNode(true));
  toko.style.cssText = `--w:${cetakan.dataset.warna};--x:${x}px;--y:${y}px`;
  // Dibuka sejak awal tetapi baru terlihat setelah pintu terbuka, supaya isinya sudah siap saat layar mendekat.
  toko.showModal();
  capToko(`${c},${i}`);
  $('.ruang').scrollTop = 0;
  const demo = $('[data-demo]', toko);
  if (demo) (demo.dataset.demo === 'esp32' ? import('./demo/esp32.js') : import('./demo/demo.js')).then(m => m.pasang(demo)).catch(() => { demo.textContent = 'Demonya gagal dimuat. Periksa koneksi, lalu muat ulang halaman.'; });
  if (calm) return;
  jalan[1](x);
  b.classList.add('buka');
  jalanKarya.style.transformOrigin = `${x - s.left}px ${y - s.top}px`;
  setTimeout(() => toko.open && !toko.classList.contains('tutup') && jalanKarya.classList.add('dekat'), 260);
};
const keluar = () => {
  if (calm) return toko.close();
  if (toko.classList.contains('tutup')) return;
  toko.classList.add('tutup');
  jalanKarya.classList.remove('dekat');
  setTimeout(() => toko.close(), 400);
};
// Demo dianggap dicoba begitu alatnya disentuh, bukan saat tokonya dimasuki.
for (const ev of ['click', 'input']) toko.addEventListener(ev, e => { const d = e.target.closest('[data-demo]'); if (d && e.target.closest('button,input,canvas')) capDemo(d.dataset.demo); });
// Kota di belakang tidak ikut tergulir ketika isi toko sudah muat di layar.
toko.addEventListener('wheel', e => { const r = $('.ruang'); if (r.scrollHeight <= r.clientHeight) e.preventDefault(); }, { passive: false });
$('.keluar').addEventListener('click', keluar);
toko.addEventListener('cancel', e => { e.preventDefault(); keluar(); });
toko.addEventListener('close', () => {
  toko.classList.remove('tutup');
  jalanKarya.classList.remove('dekat');
  $$('.buka').forEach(b => b.classList.remove('buka'));
  pulang?.focus({ preventScroll: true });
  umumkan();
});
deret.forEach((d, c) => d.addEventListener('click', e => { const i = nomor(e, d); if (i >= 0) masuk(c, i, d.children[i]); }));
$('.resep').addEventListener('click', e => { const b = e.target.closest('.masuk-toko'); if (b) masuk(...b.dataset.tokoKe.split(',').map(Number), b); });
$$('[data-pick]').forEach(a => a.addEventListener('click', () => pilih(...a.dataset.pick.split(',').map(Number))));

/* ---------- Halte: bisa diseret, bus berangkat ke Sangkima ---------- */
const halte = $('#halte'), bus = $('.bus');
let dari = null, diseret = false;
halte.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && !e.button) { dari = [e.clientX, halte.scrollLeft]; diseret = false; } });
addEventListener('pointermove', e => { if (dari) { diseret ||= Math.abs(e.clientX - dari[0]) > 6; halte.classList.add('drag'); halte.scrollLeft = dari[1] - (e.clientX - dari[0]) * 2; } });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { dari = null; halte.classList.remove('drag'); });
halte.addEventListener('dragstart', e => e.preventDefault());
halte.addEventListener('click', e => { if (diseret) { e.preventDefault(); e.stopPropagation(); diseret = false; } }, true);
bus.closest('a').addEventListener('click', e => {
  if (calm) return;
  e.preventDefault();
  bus.classList.add('pergi');
  setTimeout(() => { $('#sangkima').scrollIntoView(); setTimeout(() => bus.classList.remove('pergi'), 1200); }, 750);
});

/* ---------- Sangkima: kartu menggerakkan bendanya di desa ---------- */
const kartu = $('.cards');
const sorot = id => $$('[data-v]').forEach(g => g.classList.toggle('hit', g.dataset.v === id));
kartu.addEventListener('pointerover', e => sorot(e.target.closest('.card')?.dataset.p));
kartu.addEventListener('pointerleave', () => sorot());

/* ---------- Dermaga ---------- */
const papan = $('.posters'), dialog = $$('dialog:not(#lihat,#toko,#gim,#paspor)');
papan.addEventListener('click', e => dialog[nomor(e, papan)]?.showModal());
[...dialog, ...$$('#paspor')].forEach(d => d.addEventListener('click', e => {
  if (e.target !== d) return;
  const r = d.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
}));

// Papan bukti di layar pertama membuka daftarnya langsung, tanpa pindah adegan.
$$('[data-buka]').forEach(a => a.addEventListener('click', e => { const d = $(`#poster-${a.dataset.buka}`); if (d) { e.preventDefault(); d.showModal(); } }));

// Tanpa skrip, atau dengan Ctrl, tautan CV langsung membuka PDF-nya.
$$('[data-cv]').forEach(a => a.addEventListener('click', e => { if (!e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); $('#cv').showModal(); } }));
$$('[data-surat]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); $('#surat').showModal(); }));

/* ---------- Mini game: mesinnya baru diunduh saat pertama kali dibuka ---------- */
const gim = $('#gim');
let bukaGim;
const kunjungi = (c, i) => {
  jalanKarya.scrollIntoView({ behavior: 'instant' });
  pilih(c, i);
  const b = deret[c].children[i];
  b.scrollIntoView({ behavior: 'instant', block: 'nearest', inline: 'center' });
  masuk(c, i, b);
};
$$('[data-coba]').forEach(b => b.addEventListener('click', () => kunjungi(...b.dataset.coba.split(',').map(Number))));
$$('[data-gim]').forEach(a => a.addEventListener('click', async e => {
  e.preventDefault();
  gim.showModal();
  try {
    bukaGim ??= (await import('./gim.js')).siapkan(gim, kunjungi);
    $$('[data-mulai]', gim).forEach(b => { b.disabled = false; });
    bukaGim();
  } catch {
    $('[data-terbaik]', gim).textContent = 'Gim gagal dimuat. Periksa koneksi, lalu muat ulang halaman.';
  }
}));
gim?.addEventListener('click', e => { if (e.target.closest('[data-mulai]')) capGim(); });
gim?.addEventListener('close', umumkan);
gim?.addEventListener('wheel', e => { if (!e.target.closest('section')) e.preventDefault(); }, { passive: false });

const pesut = $('#pesut');
const lompat = () => { pesut.classList.remove('lompat'); pesut.getBoundingClientRect(); pesut.classList.add('lompat'); };
pesut.addEventListener('click', lompat);

/* ---------- Gerak hanya berjalan di adegan yang terlihat ---------- */
const mata = new IntersectionObserver(es => es.forEach(({ target: s, isIntersecting: tampak }) => {
  if (tampak && s.id === 'kontak' && !s.classList.contains('live')) lompat();
  s.classList.toggle('live', tampak);
}), { rootMargin: '-25% 0px -25% 0px' });
adegan.forEach(s => mata.observe(s));

/* ---------- Menu ponsel ---------- */
const kepala = $('.top'), burger = $('#burger');
const buka = ya => { kepala.classList.toggle('open', ya); burger.setAttribute('aria-expanded', ya); burger.setAttribute('aria-label', ya ? 'Tutup menu' : 'Buka menu'); };
burger.addEventListener('click', () => buka(!kepala.classList.contains('open')));
$('#nav').addEventListener('click', () => buka(false));
addEventListener('keydown', e => { if (e.key === 'Escape') buka(false); });

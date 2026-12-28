// Demo yang bisa dicoba di dalam toko. Baru diunduh kota.js saat pengunjung masuk ke toko yang punya demo.
import './demo.css';
import { URUT, DATA } from './hitung.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// Memanggil f tiap bingkai sampai f mengembalikan false atau pengunjung keluar dari toko.
const gerak = (el, f) => { const putar = t => { if (el.isConnected && el.closest('dialog').open && f(t) !== false) requestAnimationFrame(putar); }; requestAnimationFrame(putar); };
const pilihan = (el, f) => el.addEventListener('click', e => { const b = e.target.closest('button'); if (b && el.getAttribute('aria-disabled') !== 'true') { [...el.children].forEach(x => x.setAttribute('aria-pressed', x === b)); f(b.textContent); } });

/* ---------- Arena Algoritma: tebak jalur yang selesai dengan langkah paling sedikit ---------- */
const urut = el => {
  const N = 24, LAJU = 75; // langkah tiap detik
  const SEBAB = {
    Acak: 'Quick sort membagi data menjadi dua bagian terus-menerus, jadi langkahnya sedikit saat datanya acak.',
    'Hampir urut': 'Insertion sort hampir tidak perlu memindahkan apa pun, jadi ia unggul saat data sudah hampir urut.',
    Terbalik: 'Merge sort selalu membagi dua sama rata. Tiga lainnya mendapat kasus yang berat saat data terbalik.'
  };
  el.innerHTML = `<div class="pilih" role="group" aria-label="Susunan data awal">${Object.keys(DATA).map((d, i) => `<button aria-pressed="${!i}">${d}</button>`).join('')}</div>
    <p class="pesan" role="status"></p>
    <div class="lintasan">${Object.keys(URUT).map(n => `<button><b>${n}</b><small></small><span aria-hidden="true">${'<i></i>'.repeat(N)}</span></button>`).join('')}</div>
    <button class="utama" hidden>Balapan lagi</button>`;
  const [jenis, pesan, lintasan, lagi] = el.children, jalur = [...lintasan.children];
  let mulai, data, nama = 'Acak';
  const lukis = (k, a, pegang = []) => [...jalur[k].lastElementChild.children].forEach((b, i) => { b.style.transform = `scaleY(${a[i] / N})`; b.classList.toggle('pegang', pegang.includes(i)); });
  const siap = () => {
    mulai = false;
    data = DATA[nama](N);
    jalur.forEach((b, k) => { b.className = ''; b.removeAttribute('aria-disabled'); b.children[1].textContent = 'Pilih jalur ini'; lukis(k, data); });
    pesan.textContent = 'Semua jalur mendapat data yang sama. Tebak siapa yang paling hemat langkah, lalu klik jalurnya.';
    lagi.hidden = true;
  };
  const balap = tebakan => {
    if (mulai) return;
    mulai = true;
    jenis.setAttribute('aria-disabled', 'true');
    pesan.textContent = `Kamu menebak ${Object.keys(URUT)[tebakan]}. Balapan dimulai.`;
    const lari = Object.values(URUT).map(f => { const a = [...data]; return { a, jalan: f(a), n: 0, usai: false }; });
    jalur.forEach((b, k) => { b.setAttribute('aria-disabled', 'true'); b.classList.toggle('tebakan', k === tebakan); });
    let awal = 0;
    const maju = (l, k, sampai) => {
      if (l.usai) return;
      let pegang;
      while (l.n < sampai) { const { value, done } = l.jalan.next(); if (done) { l.usai = true; break; } l.n++; pegang = value; }
      if (l.usai) jalur[k].classList.add('usai');
      if (pegang || l.usai) lukis(k, l.a, l.usai ? [] : pegang);
      jalur[k].children[1].textContent = `${l.n} langkah${l.usai ? ', selesai' : ''}`;
    };
    const tamat = () => {
      const sedikit = Math.min(...lari.map(l => l.n)), juara = lari.findIndex(l => l.n === sedikit);
      jalur[juara].classList.add('juara');
      pesan.textContent = `${juara === tebakan ? 'Tebakanmu benar!' : 'Belum tepat.'} ${Object.keys(URUT)[juara]} menang dengan ${sedikit} langkah. ${SEBAB[nama]}`;
      jenis.removeAttribute('aria-disabled');
      lagi.hidden = false;
      lagi.focus({ preventScroll: true });
    };
    if (calm) { lari.forEach((l, k) => maju(l, k, Infinity)); return tamat(); }
    gerak(el, t => {
      awal ||= t;
      lari.forEach((l, k) => maju(l, k, (t - awal) / 1000 * LAJU));
      if (lari.every(l => l.usai)) { tamat(); return false; }
    });
  };
  pilihan(jenis, d => { nama = d; siap(); });
  lintasan.addEventListener('click', e => { const k = jalur.indexOf(e.target.closest('button')); if (k >= 0) balap(k); });
  lagi.addEventListener('click', () => { siap(); jalur[0].focus({ preventScroll: true }); });
  siap();
};

const DEMO = { urut };
export const pasang = el => DEMO[el.dataset.demo](el);

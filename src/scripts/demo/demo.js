// Demo yang bisa dicoba di dalam toko. Baru diunduh kota.js saat pengunjung masuk ke toko yang punya demo.
import './demo.css';
import { URUT, DATA, telusuri, tanam, cabut, berurutan, tinggi, seimbang, ahp, topsis } from './hitung.js';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const angka = (v, n = 2) => v.toLocaleString('id-ID', { minimumFractionDigits: n, maximumFractionDigits: n });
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

/* ---------- Kebun Struktur Data: pohon pencarian biner yang tumbuh ke atas dari potnya ---------- */
const pohon = el => {
  const MAKS = 12, AWAL = [50, 30, 70, 20, 40, 60, 85], NS = 'http://www.w3.org/2000/svg';
  el.innerHTML = `<form class="baris"><label>Angka 1–99<input type="number" min="1" max="99" required inputmode="numeric" value="45"></label>
      <button value="tanam">Tanam</button><button value="cari">Cari</button><button value="cabut">Cabut</button></form>
    <p class="pesan" role="status"></p>
    <svg class="kebun" role="img"><g class="dahan"></g><g></g></svg>
    <div class="baris"><button data-a="panen">Panen dari terkecil</button><button data-a="seimbang">Seimbangkan</button><button data-a="ulang">Tanam ulang</button></div>`;
  const form = el.children[0], isi = form.querySelector('input'), pesan = el.children[1], svg = el.children[2], [dahan, buah] = svg.children;
  let akar, urutan, titik = new Map(), nomor = 0;
  const kata = t => { pesan.textContent = t; };
  // Letak mendatar mengikuti urutan nilai, letak tegak mengikuti kedalaman.
  const tata = () => {
    const v = berurutan(akar), dalam = Math.max(3, tinggi(akar)), L = Math.max(330, v.length * 44 + 30), T = 300, turun = Math.min(66, (T - 78) / (dalam - 1 || 1));
    svg.setAttribute('viewBox', `0 0 ${L} ${T}`);
    svg.setAttribute('aria-label', v.length ? `Pohon berisi ${v.join(', ')} dengan ${tinggi(akar)} tingkat` : 'Pot kosong');
    const baru = new Map(), xAkar = akar ? L / 2 + (v.indexOf(akar.v) - (v.length - 1) / 2) * 44 : L / 2;
    const taruh = (s, d, induk) => {
      if (!s) return;
      const tuju = [L / 2 + (v.indexOf(s.v) - (v.length - 1) / 2) * 44, T - 58 - d * turun];
      let t = titik.get(s.v);
      if (!t) {
        const g = document.createElementNS(NS, 'g');
        g.innerHTML = `<circle r="19"/><path d="M0-19Q3-29 13-29Q12-19 0-19z"/><text text-anchor="middle" y="7">${s.v}</text>`;
        buah.append(g);
        t = { g, kini: induk ? [...induk.tuju] : [xAkar, T - 30] };
      }
      t.tuju = tuju; t.induk = induk; t.dari = [...t.kini];
      baru.set(s.v, t);
      taruh(s.kiri, d + 1, t); taruh(s.kanan, d + 1, t);
    };
    taruh(akar, 0, null);
    for (const [n, t] of titik) if (!baru.has(n)) t.g.remove();
    titik = baru;
    const lukis = f => {
      const e = 1 - (1 - f) ** 3;
      for (const t of titik.values()) { t.kini = t.dari.map((a, i) => a + (t.tuju[i] - a) * e); t.g.setAttribute('transform', `translate(${t.kini.map(x => x.toFixed(1)).join(' ')})`); }
      const pangkal = akar ? titik.get(akar.v).kini[0] : L / 2;
      dahan.innerHTML = [...titik.values()].map(t => { const [x, y] = t.kini, [a, b] = t.induk?.kini ?? [x, T - 26]; return `<path d="M${a} ${b}Q${x} ${b} ${x} ${y}"/>`; }).join('') + `<path class="pot" d="M${pangkal - 40} ${T - 30}h80l-9 30h-62z"/>`;
    };
    const ini = ++nomor;
    if (calm) return lukis(1);
    let awal = 0;
    lukis(0);
    gerak(el, t => { awal ||= t; const f = Math.min(1, (t - awal) / 420); if (ini !== nomor) return false; lukis(f); return f < 1; });
  };
  // Menyorot simpul satu per satu, lalu menjalankan sesudah().
  let sorotan = 0;
  const sorot = (nilai, sesudah, jeda = 330) => {
    const ini = ++sorotan;
    buah.querySelectorAll('.lewat,.temu').forEach(g => g.classList.remove('lewat', 'temu'));
    nilai.forEach((v, i) => setTimeout(() => ini === sorotan && titik.get(v)?.g.classList.add('lewat'), calm ? 0 : i * jeda));
    setTimeout(() => ini === sorotan && sesudah(), calm ? 0 : nilai.length * jeda);
  };
  const miring = () => tinggi(akar) > Math.ceil(Math.log2(urutan.length + 1)) + 1;
  const kerja = (apa, v) => {
    const jalur = telusuri(akar, v), nilai = jalur.map(s => s.v), ada = nilai.at(-1) === v, n = nilai.length;
    if (apa === 'tanam') {
      if (!ada && urutan.length >= MAKS) return kata(`Kebunnya penuh, paling banyak ${MAKS} buah. Cabut satu dulu.`);
      kata(`Mencari tempat untuk ${v}…`);
      sorot(nilai, () => {
        if (ada) return kata(`${v} sudah ada di pohon. Setiap angka hanya ditanam sekali.`);
        akar = tanam(akar, v); urutan.push(v); tata();
        kata(!n ? `${v} menjadi akar pohon.` : miring() ? `${v} tertanam, tetapi pohonnya makin miring. Coba tekan Seimbangkan.` : `${v} tertanam di ${v < nilai.at(-1) ? 'kiri' : 'kanan'} ${nilai.at(-1)}, karena nilainya lebih ${v < nilai.at(-1) ? 'kecil' : 'besar'}.`);
      });
    } else if (apa === 'cari') {
      kata(`Mencari ${v}…`);
      sorot(nilai, () => {
        if (ada) titik.get(v)?.g.classList.add('temu');
        kata(ada ? `${v} ketemu dalam ${n} langkah. Kalau diperiksa satu per satu menurut urutan tanam, perlu ${urutan.indexOf(v) + 1} langkah.` : `${v} tidak ada. Itu diketahui setelah memeriksa ${n} dari ${urutan.length} buah.`);
      });
    } else {
      if (!ada) return kata(`${v} tidak ada di pohon.`);
      kata(`Mencabut ${v}…`);
      sorot(nilai, () => {
        akar = cabut(akar, v); urutan = urutan.filter(x => x !== v); tata();
        kata(urutan.length ? `${v} dicabut, dan pohonnya tetap terurut.` : 'Kebunnya kosong. Tanam satu angka untuk memulai lagi.');
      });
    }
  };
  form.addEventListener('submit', e => { e.preventDefault(); kerja(e.submitter?.value || 'tanam', +isi.value); isi.select(); });
  buah.addEventListener('click', e => { const t = e.target.closest('g')?.querySelector('text'); if (t) isi.value = t.textContent; });
  const awal = () => { sorotan++; akar = null; urutan = [...AWAL]; AWAL.forEach(v => { akar = tanam(akar, v); }); tata(); kata('Angka kecil tumbuh ke kiri, angka besar ke kanan. Tanam angkamu sendiri, atau cari 40.'); };
  el.lastElementChild.addEventListener('click', e => {
    const a = e.target.dataset.a;
    if (a === 'ulang') awal();
    if (!akar) return a && kata('Kebunnya kosong. Tanam satu angka dulu.');
    if (a === 'panen') { const v = berurutan(akar); kata('Memanen dari kiri ke kanan…'); sorot(v, () => kata(`Hasil panen sudah urut: ${v.join(', ')}.`), 210); }
    if (a === 'seimbang') { const d = tinggi(akar); sorotan++; akar = seimbang(berurutan(akar)); tata(); const b = tinggi(akar); kata(b < d ? `Pohonnya turun dari ${d} menjadi ${b} tingkat, jadi pencarian paling lama hanya ${b} langkah.` : `Pohonnya sudah seimbang: ${b} tingkat untuk ${urutan.length} buah.`); }
  });
  awal();
};

/* ---------- Bursa AHP-TOPSIS: bandingkan kriteria, lihat peringkatnya berubah ---------- */
const bursa = el => {
  const KRITERIA = [['Laba', 'Laba', '%', true, 0], ['Kas lancar', 'Kas', '×', true, 1], ['Utang rendah', 'Utang', '×', false, 1]];
  const DATA_CONTOH = { 'Perusahaan A': [24, .9, 2.1], 'Perusahaan B': [15, 1.8, .9], 'Perusahaan C': [9, 2.6, .4], 'Perusahaan D': [19, 1.3, 1.5], 'Perusahaan E': [12, 1.1, 1.8] };
  const PASANG = [[0, 1, -2], [0, 2, -1], [1, 2, 1]], nama = Object.keys(DATA_CONTOH), data = Object.values(DATA_CONTOH);
  el.innerHTML = `<div class="bursa"><div class="kendali">
      ${PASANG.map(([a, b, v]) => `<label class="timbang"><span><b>${KRITERIA[a][0]}</b><b>${KRITERIA[b][0]}</b></span><input type="range" min="-8" max="8" value="${v}"><output></output></label>`).join('')}
      <div class="bobot" role="img">${KRITERIA.map(() => '<i></i>').join('')}</div><p class="cr"></p></div>
    <ol class="peringkat">${nama.map((n, i) => `<li><b></b><span><strong>${n}</strong><small>${KRITERIA.map((k, j) => `${k[1]} ${angka(data[i][j], k[4])}${k[2]}`).join(' · ')}</small><i></i></span><em></em></li>`).join('')}</ol></div>
    <p class="pesan" role="status"></p><button class="utama">Kembalikan ke awal</button>`;
  const geser = [...el.querySelectorAll('input')], batang = el.querySelector('.bobot'), cr = el.querySelector('.cr'), baris = [...el.querySelectorAll('li')], pesan = el.querySelector('.pesan');
  let teratas = -1;
  const hitung = () => {
    const m = [[1, 1, 1], [1, 1, 1], [1, 1, 1]];
    PASANG.forEach(([a, b], k) => {
      const v = +geser[k].value, kali = Math.abs(v) + 1, menang = KRITERIA[v < 0 ? a : b][0];
      m[a][b] = v < 0 ? kali : 1 / kali; m[b][a] = 1 / m[a][b];
      const teks = v ? `${menang} ${kali}× lebih penting` : 'Sama penting';
      geser[k].nextElementSibling.textContent = teks;
      geser[k].setAttribute('aria-valuetext', teks);
    });
    const h = ahp(m), nilai = topsis(data, h.bobot, KRITERIA.map(k => k[3])), urut = nilai.map((_, i) => i).sort((a, b) => nilai[b] - nilai[a]);
    const persen = h.bobot.map(b => Math.round(b * 100));
    [...batang.children].forEach((i, j) => { i.style.flexGrow = h.bobot[j]; i.textContent = persen[j] >= 14 ? `${persen[j]}%` : ''; });
    batang.setAttribute('aria-label', `Bobot: ${KRITERIA.map((k, j) => `${k[0]} ${persen[j]}%`).join(', ')}`);
    const taat = h.cr <= .1;
    cr.classList.toggle('kacau', !taat);
    cr.textContent = taat ? `Penilaianmu konsisten (CR ${angka(h.cr)}, batasnya 0,10).` : `Penilaianmu saling bertentangan (CR ${angka(h.cr)}, batasnya 0,10). Coba geser salah satunya.`;
    urut.forEach((i, p) => { const l = baris[i]; l.style.setProperty('--p', p); l.classList.toggle('juara', !p); l.setAttribute('aria-posinset', p + 1); l.children[0].textContent = p + 1; l.children[1].lastElementChild.style.transform = `scaleX(${nilai[i]})`; l.children[2].textContent = angka(nilai[i]); });
    if (teratas !== urut[0]) { pesan.textContent = `${nama[urut[0]]} ${teratas < 0 ? 'ada' : 'naik'} di peringkat satu. Geser kriterianya untuk mengubah urutan.`; teratas = urut[0]; }
  };
  geser.forEach(g => g.addEventListener('input', hitung));
  el.lastElementChild.addEventListener('click', () => { PASANG.forEach((p, k) => { geser[k].value = p[2]; }); hitung(); });
  hitung();
};

const DEMO = { urut, pohon, bursa };
export const pasang = el => DEMO[el.dataset.demo](el);

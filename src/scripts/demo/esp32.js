// Papan ESP32-S3 tiga dimensi di Bengkel TinyML. Digambar sendiri di canvas, tanpa pustaka 3D.
// Baru diunduh kota.js saat pengunjung masuk ke tokonya.
import './demo.css';

const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const INK = '#1b1a19', PCB = '#23506b', LOGAM = '#c9d0cf', EMAS = '#f2c14e', HITAM = '#33383b';

/* ---------- Bentuk papan: kumpulan balok dalam milimeter. x ke kanan, y ke arah USB, z ke atas ---------- */
const balok = (id, x, y, z, l, p, t, warna) => ({ id, a: [x - l / 2, y - p / 2, z], b: [x + l / 2, y + p / 2, z + t], warna });
const KAKI = [...Array(22)].map((_, i) => -24.7 + i * 2.54);
const PAPAN = balok('', 0, 3, -1.6, 25.4, 63, 1.6, PCB);
const MODUL = balok('antena', 0, -21.75, 0, 18, 25.5, .8, '#1c3d4f');
const PELINDUNG = balok('chip', 0, -18.6, .8, 16.6, 17.8, 2.3, LOGAM);
const LAMPU = balok('led', 0, 17.5, 0, 4.2, 4.2, 1.5, '#fff1d0');
const USB = [-5.6, 5.6].map(x => balok('usb', x, 32, 0, 8, 6.6, 2.8, LOGAM));
const BENDA = [
  PAPAN, MODUL, PELINDUNG, LAMPU, ...USB,
  ...[-6.4, 6.4].flatMap(x => [balok('tombol', x, 23.4, 0, 4.4, 4, 1.6, LOGAM), balok('tombol', x, 23.4, 1.6, 2.2, 2.2, .8, '#c4453a')]),
  balok('daya', -4.6, 7.6, 0, 6.4, 3.6, 1.7, HITAM), balok('daya', -4.6, 4.9, 0, 3.4, 1.8, .7, LOGAM),
  balok('', 4.6, 5, 0, 5, 5, .9, HITAM),
  ...[[-6, -3], [-3, -3], [5.4, -3], [4.6, 11.4], [-5.6, 13.4]].map(([x, y]) => balok('', x, y, 0, 2, 1.1, .8, '#a9764a')),
  ...[-11.2, 11.2].flatMap(x => [balok('pin', x, 2, -4.1, 2.5, 56, 2.5, HITAM), ...KAKI.map(y => balok('pin', x, y, -10, .7, .7, 5.9, EMAS))])
];

/* ---------- Penjelasan tiap bagian, dan sudut pandang terbaik untuk melihatnya ---------- */
const UTUH = { putar: -58, miring: 52, dekat: 1, pusat: [0, 0, 0] };
const BAGIAN = {
  chip: ['Chip', 'Di bawah pelindung logam ini ada prosesor dua inti sampai 240 MHz dan memori SRAM 512 KB. Model TinyML dihitung di sini, dibantu instruksi vektor.', -48, 42, 1.5, balok('', 6.4, -24.6, .8, 1, 1, 2.3)],
  antena: ['Antena', 'Antena untuk Wi-Fi 2,4 GHz dan Bluetooth LE. Jalurnya dibuat berliku supaya cukup panjang di tempat yang sempit.', -140, 46, 1.55, balok('', 0, -31.5, 0, 18, 6, .8)],
  pin: ['Pin', 'Ada 44 pin dalam dua baris. Sensor dan relay tersambung ke papan lewat sini.', -62, 76, 1.12, balok('', -11.2, 2, -10, 2.5, 56, 8)],
  daya: ['Daya', 'Komponen ini menurunkan 5 volt dari USB menjadi 3,3 volt yang dibutuhkan chip.', -40, 48, 1.7, balok('', -4.6, 7, 0, 6.4, 4, 1.7)],
  led: ['Lampu', 'Lampu RGB ini warnanya diatur oleh program, misalnya sebagai tanda hasil hitungan model.', -40, 50, 1.7, LAMPU],
  tombol: ['Tombol', 'RST menyalakan ulang papan. Tahan BOOT lalu tekan RST untuk masuk ke mode unggah program.', -34, 48, 1.65, balok('', 6.4, 23.4, 0, 4.4, 4, 2.4)],
  usb: ['USB', 'Dua porta USB ini memberi daya dan mengirim program dari komputer ke papan.', -28, 60, 1.6, USB[1]]
};
const ALUR = [
  ['pin', 'Sensor mengirim angka ke papan lewat pin, misalnya suhu atau getaran.'],
  ['chip', 'Model yang sudah dilatih di komputer menghitung angka itu langsung di chip.'],
  ['led', 'Hasilnya langsung dipakai, misalnya untuk menyalakan lampu atau relay.'],
  ['antena', 'Yang dikirim lewat Wi-Fi cukup hasilnya. Data mentahnya tetap di papan.']
];
const PANDANG = { 'Lihat utuh': UTUH, 'Dari atas': { ...UTUH, putar: -90, miring: 0 }, 'Sisi bawah': { ...UTUH, miring: 128 } };

/* ---------- Hitungan ---------- */
const gelap = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// Enam sisi balok: sumbu, sisi atas atau bawah sumbu itu, dan terang cahayanya.
const SISI = [[2, 1, 1], [2, 0, .62], [0, 1, .84], [0, 0, .72], [1, 1, .78], [1, 0, .66]];
const sudut = (o, s, atas) => {
  const [u, v] = [0, 1, 2].filter(i => i !== s), n = atas ? o.b[s] : o.a[s];
  return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const p = []; p[s] = n; p[u] = i ? o.b[u] : o.a[u]; p[v] = j ? o.b[v] : o.a[v]; return p; });
};
for (const o of BENDA) o.sisi = SISI.map(([s, atas, terang]) => ({ s, atas, warna: gelap(o.warna, terang), titik: sudut(o, s, atas) }));

// Balok a tidak mungkin menutupi b bila ada bidang pemisah dan mata berada di sisi b.
const bebas = (a, b, mata) => { for (let i = 0; i < 3; i++) if ((a.b[i] <= b.a[i] + .001 && mata[i] >= a.b[i]) || (a.a[i] >= b.b[i] - .001 && mata[i] <= a.a[i])) return true; return false; };
// Urutan gambar dari yang paling belakang: sebuah balok boleh digambar bila tidak menutupi balok lain yang belum digambar.
const antre = mata => {
  const sisa = [...BENDA], hasil = [];
  while (sisa.length) {
    let i = sisa.findIndex(a => sisa.every(b => a === b || bebas(a, b, mata)));
    if (i < 0) i = 0;
    hasil.push(sisa.splice(i, 1)[0]);
  }
  return hasil;
};

export const pasang = el => {
  el.innerHTML = `<div class="esp"><div class="meja-esp"><canvas tabindex="0" role="img" aria-label="Papan ESP32-S3 tiga dimensi. Tombol panah memutarnya."></canvas>
      <div class="sudut" role="group" aria-label="Sudut pandang">${Object.keys(PANDANG).map(n => `<button>${n}</button>`).join('')}</div></div>
    <div><div class="pilih" role="group" aria-label="Bagian papan">${Object.entries(BAGIAN).map(([k, b]) => `<button data-b="${k}" aria-pressed="false">${b[0]}</button>`).join('')}</div>
      <p class="pesan" role="status"></p><button class="utama"></button></div></div>`;
  const kanvas = el.querySelector('canvas'), c = kanvas.getContext('2d'), tombol = [...el.querySelectorAll('[data-b]')], pesan = el.querySelector('.pesan'), alur = el.querySelector('.utama');
  const tulisan = getComputedStyle(el).getPropertyValue('--hand') || 'sans-serif';
  let L = 0, T = 0, pilih = '', langkah = -1, poligon = [], raf = 0, luncur = 0, tween = null;
  let kini = { ...UTUH, putar: calm ? UTUH.putar : UTUH.putar - 130, miring: calm ? UTUH.miring : 74 };

  /* ---------- Menggambar ---------- */
  const lukis = () => {
    const f = kini.putar * Math.PI / 180, m = kini.miring * Math.PI / 180, [cf, sf, cm, sm] = [Math.cos(f), Math.sin(f), Math.cos(m), Math.sin(m)];
    const D = 210, [px, py, pz] = kini.pusat, k = Math.min(L / 80, T / 58) * kini.dekat;
    const mata = [px + D * sm * sf, py + D * sm * cf, pz + D * cm];
    const ke = ([x, y, z]) => {
      x -= px; y -= py; z -= pz;
      const x1 = x * cf - y * sf, y1 = x * sf + y * cf, s = D / (D - (y1 * sm + z * cm)) * k;
      return [L / 2 + x1 * s, T / 2 + (y1 * cm - z * sm) * s];
    };
    const bidang = (titik, isi, garis, tebal) => {
      const t = titik.map(ke);
      c.beginPath(); t.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath();
      if (isi) { c.fillStyle = isi; c.fill(); }
      if (garis) { c.strokeStyle = garis; c.lineWidth = tebal; c.stroke(); }
      return t;
    };
    const datar = (x0, y0, x1, y1, z, isi) => bidang([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], isi);
    const jalur = (titik, warna, tebal) => { c.beginPath(); titik.map(ke).forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.strokeStyle = warna; c.lineWidth = tebal * k; c.stroke(); };
    // Tulisan rebah di papan, membaca ke arah USB.
    const teks = (t, x, y, z, besar, warna) => {
      const [o, u, v] = [[x, y, z], [x, y + 1, z], [x - 1, y, z]].map(ke), r = devicePixelRatio > 1 ? 2 : 1;
      c.save(); c.setTransform((u[0] - o[0]) * r, (u[1] - o[1]) * r, (v[0] - o[0]) * r, (v[1] - o[1]) * r, o[0] * r, o[1] * r);
      c.font = `${besar}px ${tulisan}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = warna; c.fillText(t, 0, 0); c.restore();
    };
    c.clearRect(0, 0, L, T);
    c.lineJoin = 'round';
    poligon = [];
    const nyala = pilih === 'led';
    for (const o of antre(mata)) {
      const kena = pilih && o.id === pilih;
      for (const s of o.sisi) {
        if (s.atas ? mata[s.s] <= o.b[s.s] : mata[s.s] >= o.a[s.s]) continue;
        const kecil = o.id === 'pin' && o.warna === EMAS;
        const t = bidang(s.titik, o === LAMPU && nyala ? '#7fe0a0' : s.warna, kena ? '#f0603f' : INK, kena ? (kecil ? 1.2 : 3) : kecil ? .6 : 1.3);
        if (o.id) poligon.push([o.id, t]); else poligon.push(['', t]);
        if (s.s === 1 && s.atas && o.id === 'usb') bidang([[o.a[0] + 1.1, o.b[1], .7], [o.b[0] - 1.1, o.b[1], .7], [o.b[0] - 1.1, o.b[1], 2.1], [o.a[0] + 1.1, o.b[1], 2.1]], INK);
        if (s.s !== 2) continue;
        if (o === PAPAN) {
          const z = s.atas ? 0 : -1.6;
          for (const x of [-11.2, 11.2]) for (const y of KAKI) datar(x - .75, y - .75, x + .75, y + .75, z, EMAS);
          if (s.atas) {
            for (const [x, y] of [[-8.6, 5], [-1, 0], [1.4, 10], [8.2, 14]]) jalur([[x, y, 0], [x, y + 6, 0], [x * .7, y + 9, 0]], '#4f86a3', .35);
            teks('BOOT', -6.4, 19.4, 0, 2.2, '#fff'); teks('RST', 6.4, 19.4, 0, 2.2, '#fff');
          }
        }
        if (o === MODUL && s.atas) jalur([[-7.6, -29, .8], ...[...Array(7)].flatMap((_, i) => { const x = -7.6 + i * 2.5, y = i % 2 ? [-29.6, -33.6] : [-33.6, -29.6]; return [[x, y[1], .8], [x, y[0], .8]]; })], kena ? '#f0603f' : EMAS, .8);
        if (o === PELINDUNG && s.atas) { teks('ESP32-S3', 1.6, -18.6, 3.1, 4.6, INK); teks('Wi-Fi + Bluetooth LE', -3.4, -18.6, 3.1, 1.75, '#3b3a38'); }
        if (o === LAMPU && nyala && s.atas) {
          const [x, y] = ke([0, 17.5, 1.5]), g = c.createRadialGradient(x, y, 0, x, y, 9 * k);
          g.addColorStop(0, '#d9ffe6e0'); g.addColorStop(1, '#7fe0a000'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 9 * k, 0, 7); c.fill();
        }
      }
    }
    // Nama bagian yang dipilih, selalu di atas segalanya. Garisnya menunjuk balok terakhir di BAGIAN.
    if (pilih) {
      const o = BAGIAN[pilih][5], [x, y] = ke([(o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2, kini.miring > 90 ? o.a[2] : o.b[2]]), nama = BAGIAN[pilih][0].toUpperCase();
      c.font = `24px ${tulisan}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      const l = c.measureText(nama).width + 22, lx = Math.max(l / 2 + 8, Math.min(L - l / 2 - 8, x)), ly = Math.max(10, y - 86);
      c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(lx, ly + 32); c.lineTo(x, y); c.stroke();
      c.fillStyle = INK; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); c.fillRect(lx - l / 2 - 2, ly - 2, l + 4, 36);
      c.fillStyle = EMAS; c.fillRect(lx - l / 2, ly, l, 32); c.fillStyle = INK; c.fillText(nama, lx, ly + 24);
    }
  };

  /* ---------- Gerak: hanya menggambar ulang selama ada yang berubah ---------- */
  const minta = () => { raf ||= requestAnimationFrame(bingkai); };
  const bingkai = t => {
    raf = 0;
    if (!el.isConnected || !el.closest('dialog').open) return;
    if (tween) {
      tween.awal ??= t;
      const f = Math.min(1, (t - tween.awal) / tween.lama), e = 1 - (1 - f) ** 3, { dari, ke } = tween, antara = n => dari[n] + (ke[n] - dari[n]) * e;
      kini = { putar: antara('putar'), miring: antara('miring'), dekat: antara('dekat'), pusat: dari.pusat.map((v, i) => v + (ke.pusat[i] - v) * e) };
      if (f === 1) tween = null;
    } else if (luncur) { kini.putar += luncur; luncur = Math.abs(luncur) < .12 ? 0 : luncur * .94; }
    lukis();
    if (tween || luncur) minta();
  };
  const menuju = (tuju, lama = 750) => {
    luncur = 0;
    // Lewat jalan memutar yang terpendek.
    const putar = kini.putar + ((tuju.putar - kini.putar) % 360 + 540) % 360 - 180;
    if (calm) { kini = { ...tuju, putar }; tween = null; } else tween = { dari: { ...kini }, ke: { ...tuju, putar }, lama };
    minta();
  };
  const tandai = k => { pilih = k; tombol.forEach(b => b.setAttribute('aria-pressed', b.dataset.b === k)); };
  const lihat = (k, kata) => {
    const [, isi, putar, miring, dekat, o] = BAGIAN[k];
    tandai(k);
    pesan.textContent = kata || isi;
    menuju({ putar, miring, dekat: L < 480 ? 1 + (dekat - 1) * .7 : dekat, pusat: [0, 1, 2].map(i => (o.a[i] + o.b[i]) / 2 * .8) });
  };
  const berhenti = () => { langkah = -1; alur.textContent = 'Ikuti alur data TinyML'; };
  const bebaskan = () => { berhenti(); tandai(''); pesan.textContent = 'Seret papannya untuk memutar, atau pilih satu bagian.'; };

  /* ---------- Kendali ---------- */
  tombol.forEach(b => b.addEventListener('click', () => { berhenti(); if (pilih === b.dataset.b) { bebaskan(); menuju(UTUH); } else lihat(b.dataset.b); }));
  el.querySelector('.sudut').addEventListener('click', e => { const p = PANDANG[e.target.textContent]; if (p) { bebaskan(); menuju(p); } });
  alur.addEventListener('click', () => {
    if (++langkah >= ALUR.length) { bebaskan(); return menuju(UTUH); }
    lihat(ALUR[langkah][0], `Langkah ${langkah + 1} dari ${ALUR.length}. ${ALUR[langkah][1]}`);
    alur.textContent = langkah === ALUR.length - 1 ? 'Selesai' : 'Lanjut';
  });
  const dalam = (x, y, t) => { let d = false; for (let i = 0, j = t.length - 1; i < t.length; j = i++) if (t[i][1] > y !== t[j][1] > y && x < (t[j][0] - t[i][0]) * (y - t[i][1]) / (t[j][1] - t[i][1]) + t[i][0]) d = !d; return d; };
  const kenai = e => { const r = kanvas.getBoundingClientRect(); return poligon.findLast(p => dalam(e.clientX - r.left, e.clientY - r.top, p[1]))?.[0]; };
  const jepit = v => Math.max(0, Math.min(170, v));
  let pegang = null;
  kanvas.addEventListener('pointerdown', e => { if (e.button) return; pegang = { x: e.clientX, y: e.clientY, jauh: 0 }; tween = null; luncur = 0; kanvas.setPointerCapture(e.pointerId); });
  kanvas.addEventListener('pointermove', e => {
    if (!pegang) { if (e.pointerType === 'mouse') kanvas.style.cursor = kenai(e) ? 'pointer' : ''; return; }
    const dx = e.clientX - pegang.x, dy = e.clientY - pegang.y;
    pegang.jauh += Math.abs(dx) + Math.abs(dy);
    if (pegang.jauh < 5) return;
    kanvas.style.cursor = 'grabbing';
    const arah = kini.miring > 90 ? 1 : -1;
    pegang.laju = dx * .45 * arah;
    kini.putar += pegang.laju;
    if (e.pointerType === 'mouse') kini.miring = jepit(kini.miring - dy * .4);
    pegang.x = e.clientX; pegang.y = e.clientY; pegang.t = e.timeStamp;
    minta();
  });
  kanvas.addEventListener('pointerup', e => {
    if (!pegang) return;
    if (pegang.jauh < 5) { const k = kenai(e); if (k) { berhenti(); lihat(k); } } else if (!calm && e.timeStamp - pegang.t < 60) { luncur = Math.max(-9, Math.min(9, pegang.laju)); minta(); }
    pegang = null; kanvas.style.cursor = '';
  });
  kanvas.addEventListener('pointercancel', () => { pegang = null; });
  kanvas.addEventListener('keydown', e => {
    const g = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (!g) return;
    e.preventDefault(); tween = null; luncur = 0; kini.putar += g[0]; kini.miring = jepit(kini.miring + g[1]); minta();
  });
  new ResizeObserver(() => {
    const r = devicePixelRatio > 1 ? 2 : 1;
    L = kanvas.clientWidth; T = kanvas.clientHeight; kanvas.width = L * r; kanvas.height = T * r; c.setTransform(r, 0, 0, r, 0, 0);
    if (L) lukis();
  }).observe(kanvas);
  document.fonts.ready.then(minta);
  bebaskan();
  menuju(UTUH, 1700);
};

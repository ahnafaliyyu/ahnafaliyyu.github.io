// Mini game "Antar kiriman": ketinting menyusuri Mahakam dan mengambil paket untuk ruko di Jalan Karya.
// Berkas ini baru diunduh saat gimnya dibuka. Daftar rukonya diambil dari halaman, jadi selalu mengikuti data Karya.
const $ = (s, el = document) => el.querySelector(s);
const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const acak = (a, b) => a + Math.random() * (b - a);
const kocok = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- Angka yang mengatur permainan ---------- */
const NYAWA = 3, PER_WAKTU = 10; // paket sebelum jembatan berikutnya
const WAKTU = [
  { nama: 'Pagi', air: '#79b8b6', darat: '#6fa36a', gelap: 0 },
  { nama: 'Siang', air: '#4d9fb3', darat: '#5f9a5c', gelap: 0 },
  { nama: 'Sore', air: '#c9935c', darat: '#7f8f4e', gelap: .08 },
  { nama: 'Senja', air: '#6a5a8c', darat: '#4d6654', gelap: .26 },
  { nama: 'Malam', air: '#23406b', darat: '#27483f', gelap: .46 }
].map(w => ({ ...w, air: rgb(w.air), darat: rgb(w.darat) }));
function rgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
const campur = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));

/* ---------- Gambar, dilihat dari atas. Tiap lapis: [warna, jalur, tebal garis tepi] ---------- */
const INK = '#1b1a19', lapis = a => a.map(([w, d, g]) => [w, new Path2D(d), g]);
const bulat = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const GAMBAR = {
  perahu: lapis([
    [INK, 'M-2 50H2V80H-2z'],
    ['#f2c14e', 'M0-60C15-40 20-10 19 24L14 54H-14L-19 24C-20-10-15-40 0-60z', 3],
    ['#7c4430', 'M0-42C9-28 13-8 12 22L9 46H-9L-12 22C-13-8-9-28 0-42z'],
    ['#f0603f', 'M-13 30Q-13 18 0 18T13 30V38H-13z'],
    [INK, bulat(0, 26, 8.5)], ['#d79a6c', 'M-6 21Q0 13 6 21Q0 24-6 21z']
  ]),
  kayu: lapis([
    ['#7a4a2b', 'M-52-12H46Q56-12 56 0T46 12H-52z', 3], ['#5d3520', 'M-30-4H20V-1H-30zM-10 4H38V7H-10z'],
    ['#7a4a2b', 'M8-12L18-26L26-24L20-12z', 3], ['#d9ac78', 'M-52-12a8 12 0 1 0 .1 0z', 3]
  ]),
  pelampung: lapis([['#fff1d0', bulat(0, 0, 19), 3], ['#f0603f', bulat(0, 0, 13)], ['#fff1d0', bulat(0, 0, 6)]]),
  ponton: lapis([
    ['#c4453a', 'M-40-96H40L44 84H-44z', 3], ['#5b6468', 'M-32-84H32V60H-32z'],
    [INK, 'M-26-74Q0-92 26-74Q34-52 24-36Q34-14 26 6Q32 34 20 52Q0 62-20 52Q-32 30-25 6Q-34-16-24-36Q-34-54-26-74z'],
    ['#4a4a4c', 'M-14-66L2-72L10-56L-6-50zM-8-20L10-26L14-8L-6-4zM-14 24L4 18L10 36L-8 42z'], ['#fff1d0', 'M-34 66H34V78H-34z']
  ]),
  taksi: lapis([
    ['#2f6f8f', 'M62 0Q44-20 8-20H-50V20H8Q44 20 62 0z', 3], ['#fff1d0', 'M-42-14H20V14H-42z'], ['#8e2f2a', 'M-42-14H20V-6H-42zM-42 6H20V14H-42z']
  ]),
  pesut: lapis([
    ['#7488a0', 'M-10-6L-34 12L-12 14zM10-6L34 12L12 14zM0 40L-22 62L0 54L22 62z', 2.5],
    ['#a9bccd', 'M0-48C18-46 20-20 17 0C14 24 6 38 0 48C-6 38-14 24-17 0C-20-20-18-46 0-48z', 2.5],
    ['#7488a0', 'M0-2L5 16H-5z'], [INK, bulat(-9, -28, 2.4) + bulat(9, -28, 2.4)]
  ]),
  pohon: lapis([['#2f6148', bulat(0, 0, 30)], ['#3d7a56', bulat(-6, -6, 22)], ['#5b9a6d', bulat(-10, -10, 10)]])
};
// Ukuran yang dihitung saat bertabrakan, sedikit lebih kecil daripada gambarnya supaya terasa adil.
const UKUR = { kayu: [100, 20], pelampung: [30, 30], ponton: [80, 176], taksi: [100, 32], paket: [54, 50], pesut: [56, 90] };

// Label pengenalan untuk pemain baru; angkanya = berapa kali label itu ditampilkan.
const KENALAN = { paket: ['Ambil', 2], pesut: ['Penolong', 1], kayu: ['Hindari', 1], pelampung: ['Hindari', 1], ponton: ['Hindari', 1], taksi: ['Hindari', 1] };

const cap = (c, gambar) => {
  for (const [w, d, g] of gambar) {
    c.fillStyle = w;
    if (g) { c.strokeStyle = INK; c.lineWidth = g; c.stroke(d); }
    c.fill(d);
  }
};

export const siapkan = (dialog, kunjungi) => {
  const kanvas = $('canvas', dialog), c = kanvas.getContext('2d', { alpha: false });
  const [awal, jeda, akhir] = ['awal', 'jeda', 'akhir'].map(n => $(`[data-panel=${n}]`, dialog));
  const kabar = $('.kabar', dialog), angka = $('[data-angka]', dialog), nyawaEl = $('.nyawa', dialog), tombolJeda = $('[data-jeda]', dialog);
  const ruko = [...document.querySelectorAll('template[data-toko]')].map(t => ({ id: t.dataset.toko, warna: t.dataset.warna, nama: $('h2', t.content).textContent.trim() }));
  const tulisan = getComputedStyle($('h2', dialog)).fontFamily;

  let terbaik = 0;
  try { terbaik = +localStorage.getItem('kiriman-terbaik') || 0; } catch { /* penyimpanan diblokir: rekor hanya berlaku selama gim terbuka */ }

  /* ---------- Ukuran: sungai di tengah, titik nol di tengah sungai ---------- */
  let skala = 1, T = 760, L = 400, S = 340, main = false, bingkai = 0, lalu = 0;
  let p, benda, darat, riak, jejak, antrean, dibawa;
  const dikenal = {}; // berapa kali tiap benda sudah diberi label
  const ukur = () => {
    const w = kanvas.clientWidth, h = kanvas.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
    if (!w || !h) return;
    kanvas.width = w * d; kanvas.height = h * d;
    T = jepit(h, 520, 800); skala = h / T; L = w / skala;
    const lama = S;
    S = Math.min(L - 28, jepit(L * .5, 330, 560));
    if (p) { for (const o of [p, ...benda]) o.x *= S / lama; p.tujuan = null; hiasi(); }
    c.setTransform(d * skala, 0, 0, d * skala, w * d / 2, 0);
    gambar();
  };

  /* ---------- Isi sungai dan tepinya ---------- */
  const rumah = y => {
    for (const sisi of [-1, 1]) for (let x = S / 2 + 74; x < L / 2 + 60; x += 118) {
      const r = Math.random();
      if (r < .88) darat.push({ x: sisi * (x + acak(-10, 10)), y: y + acak(-14, 14), warna: r < .5 && ruko[Math.floor(Math.random() * ruko.length)]?.warna, u: acak(.8, 1.15) });
    }
  };
  const hiasi = () => { darat = []; for (let y = T + 60; y > -120; y -= 124) rumah(y); p.rumah = 0; };
  const baru = () => {
    p = { x: 0, vx: 0, tujuan: null, arah: 0, y: T * .72, nyawa: NYAWA, kiriman: 0, waktu: 0, warna: 1, kebal: 0, laju: 0, t: 0, jarak: T * .45, bebas: 1, jembatan: false, sejakPesut: 0, muatan: [], rumah: 0 };
    benda = []; jejak = []; antrean = []; dibawa = new Map();
    riak = Array.from({ length: 30 }, () => ({ x: acak(-.5, .5), y: acak(0, 1), l: acak(14, 46), k: Math.random() < .3 }));
    hiasi();
  };
  const taruh = (j, x, y, lain) => {
    const label = !terbaik && KENALAN[j] && (dikenal[j] = (dikenal[j] || 0) + 1) <= KENALAN[j][1] && KENALAN[j][0];
    benda.push({ j, x, y, w: UKUR[j]?.[0], h: UKUR[j]?.[1], label, ...lain });
  };

  // Satu baris rintangan. Selalu ada satu celah kosong yang bisa dicapai dari celah sebelumnya.
  const baris = () => {
    const y = -130, jarak = Math.max(205, p.laju * .76);
    if (p.jembatan) { p.jembatan = false; taruh('jembatan', 0, y, { nama: WAKTU[(p.waktu + 1) % WAKTU.length].nama }); return jarak + 60; }
    const n = Math.max(3, Math.round(S / 95)), lebar = S / n, letak = i => (i + .5) * lebar - S / 2;
    const paket = i => {
      antrean = antrean.length ? antrean : kocok(ruko);
      if (antrean.length) taruh('paket', letak(i) + acak(-8, 8), y, { ruko: antrean.pop() });
    };
    p.sejakPesut++;
    if (p.waktu > 0 && Math.random() < .14) {
      const arah = Math.random() < .5 ? -1 : 1;
      taruh('taksi', -arah * S * .36, y, { vx: arah * acak(46, 84) });
      return jarak + 40;
    }
    const bebas = p.bebas = jepit(p.bebas + Math.round(acak(-2, 2)), 0, n - 1);
    const isi = Array.from({ length: n }, (_, i) => i !== bebas && Math.random() < Math.min(.66, .34 + p.kiriman * .008));
    if (!isi.some(Boolean)) isi[(bebas + 1) % n] = true;
    let tambah = 0;
    isi.forEach((ada, i) => {
      if (!ada) return;
      const r = Math.random();
      if (p.kiriman > 4 && r < .22 && !tambah) { taruh('ponton', letak(i), y - 60); tambah = 150; }
      else if (r < .62 && lebar > 92 || r < .5) taruh('kayu', letak(i), y + acak(-16, 16), { putar: acak(-.3, .3), kecil: Math.min(1, lebar / 112) });
      else taruh('pelampung', letak(i) + acak(-12, 12), y + acak(-20, 20));
    });
    if (p.nyawa < NYAWA && p.sejakPesut > 9 && Math.random() < .3) { p.sejakPesut = 0; taruh('pesut', letak(bebas), y); }
    else if (Math.random() < .78) paket(bebas);
    return jarak + tambah;
  };

  /* ---------- Satu langkah permainan ---------- */
  const tulis = (teks, warna, lama = 2200) => {
    kabar.textContent = teks;
    kabar.style.setProperty('--w', warna);
    kabar.hidden = false;
    kabar.getAnimations().forEach(a => a.cancel());
    kabar.animate([{ opacity: 1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: lama }).onfinish = () => { kabar.hidden = true; };
  };
  const papan = () => {
    angka.textContent = p.kiriman;
    nyawaEl.setAttribute('aria-label', `Nyawa ${p.nyawa} dari ${NYAWA}`);
    [...nyawaEl.children].forEach((s, i) => s.classList.toggle('habis', i >= p.nyawa));
  };
  const kena = o => {
    if (o.j === 'jembatan') { if (!o.lewat && o.y > p.y) { o.lewat = true; p.waktu++; p.warna = 0; tulis(`Hari sudah ${o.nama.toLowerCase()}`, '#f2c14e'); } return false; }
    if (Math.abs(o.x - p.x) > (o.w * (o.kecil || 1) + 26) / 2 || Math.abs(o.y - p.y) > (o.h + 92) / 2) return false;
    if (o.j === 'paket') {
      p.kiriman++;
      p.muatan = [o.ruko.warna, ...p.muatan].slice(0, 2);
      dibawa.set(o.ruko.id, o.ruko);
      if (p.kiriman % PER_WAKTU === 0) p.jembatan = true;
      tulis(`Paket untuk ${o.ruko.nama}`, o.ruko.warna);
      papan();
      return true;
    }
    if (o.j === 'pesut') { p.nyawa++; tulis('Pesut menolong. Nyawa bertambah satu', '#a9bccd'); papan(); return true; }
    if (p.kebal > 0) return false;
    p.nyawa--; p.kebal = 1.7; p.laju *= .5;
    navigator.vibrate?.(70);
    papan();
    if (p.nyawa <= 0) selesai(); else tulis(p.nyawa === 1 ? 'Terbentur. Tinggal satu nyawa' : `Terbentur. Sisa ${p.nyawa} nyawa`, '#f0603f');
    return false;
  };
  const langkah = dt => {
    p.t += dt;
    const batas = Math.min(T * .58, 205 + p.t * 3.4);
    p.laju += (batas - p.laju) * Math.min(1, dt * 1.6);
    p.kebal = Math.max(0, p.kebal - dt);
    p.warna = Math.min(1, p.warna + dt / 1.4);
    const mau = p.arah ? p.arah * 390 : p.tujuan === null ? 0 : jepit((p.tujuan - p.x) * 11, -560, 560);
    p.vx += (mau - p.vx) * Math.min(1, dt * 14);
    p.x = jepit(p.x + p.vx * dt, 20 - S / 2, S / 2 - 20);
    p.y = T * .72;
    const d = p.laju * dt;
    jejak = jejak.map(j => ({ x: j.x, y: j.y + d })).filter(j => j.y < T + 20);
    jejak.unshift({ x: p.x, y: p.y + 52 });
    for (const r of riak) if ((r.y += d / (T + 40)) > 1) { r.y -= 1; r.x = acak(-.5, .5); }
    for (const o of darat) o.y += d;
    darat = darat.filter(o => o.y < T + 80);
    if ((p.rumah += d) > 124) { p.rumah -= 124; rumah(-110); }
    if ((p.jarak -= d) <= 0) p.jarak += baris();
    for (const o of benda) { o.y += d; if (o.vx) { o.x += o.vx * dt; if (Math.abs(o.x) > S / 2 - 54) o.vx = -Math.sign(o.x) * Math.abs(o.vx); } }
    benda = benda.filter(o => o.y < T + 140 && !kena(o));
  };

  /* ---------- Menggambar ---------- */
  const pada = (x, y, r, s, f) => { c.save(); c.translate(x, y); if (r) c.rotate(r); if (s !== 1) c.scale(s, s); f(); c.restore(); };
  const kuas = c;
  const kotak = (w, x, y, l, t, c = kuas) => { c.fillStyle = w; c.fillRect(x, y, l, t); };
  const paket = (warna, u, c = kuas) => {
    c.lineWidth = 3; c.strokeStyle = INK;
    c.strokeRect(-u, -u, 2 * u, 2 * u); kotak(warna, -u, -u, 2 * u, 2 * u, c);
    kotak('#fff1d0', -u, -u * .2, 2 * u, u * .4, c); kotak('#fff1d0', -u * .2, -u, u * .4, 2 * u, c);
  };
  const buih = (o, w, h) => { c.strokeStyle = '#ffffff8c'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, w, h, 0, 0, 7); c.stroke(); };
  const gambar = () => {
    if (!p) return;
    const kini = WAKTU[p.waktu % 5], dulu = WAKTU[(p.waktu + 4) % 5], f = p.waktu ? p.warna : 1;
    const air = campur(dulu.air, kini.air, f), tanah = campur(dulu.darat, kini.darat, f), gelap = dulu.gelap + (kini.gelap - dulu.gelap) * f;
    c.save();
    if (p.kebal > 1.4 && !calm) c.translate(acak(-5, 5), acak(-4, 4));
    kotak(`rgb(${air})`, -L / 2 - 9, -9, L + 18, T + 18);
    for (const r of riak) kotak(r.k ? '#f2c14e80' : '#ffffff40', r.x * S - r.l / 2, r.y * (T + 40) - 20, r.l, 3);

    // Jejak air di belakang perahu
    c.lineCap = 'round'; c.lineWidth = 4;
    for (const sisi of [-1, 1]) {
      c.strokeStyle = '#ffffff70'; c.beginPath();
      jejak.forEach((j, i) => { if (i % 3 === 0) c[i ? 'lineTo' : 'moveTo'](j.x + sisi * (8 + (j.y - p.y - 52) * .13), j.y); });
      c.stroke();
    }

    const atas = [];
    for (const o of benda) {
      if (o.j === 'jembatan') { atas.push(o); continue; }
      const s = o.kecil || 1;
      if (o.j === 'paket') pada(o.x, o.y, Math.sin(p.t * 3 + o.x) * .12, 1, () => { buih(o, 34, 32); paket(o.ruko.warna, 19); });
      else if (o.j === 'taksi') pada(o.x, o.y, o.vx < 0 ? Math.PI : 0, 1, () => { buih(o, 72, 27); cap(c, GAMBAR.taksi); });
      else pada(o.x, o.y, o.putar || 0, s, () => {
        if (o.j !== 'ponton') buih(o, ...{ kayu: [70, 25], pelampung: [28, 26], pesut: [36, 62] }[o.j]);
        cap(c, GAMBAR[o.j]);
      });
    }
    if (!(p.kebal > 0 && p.t * 9 % 1 < .4)) pada(p.x, p.y, jepit(p.vx / 1500, -.3, .3), 1, () => {
      cap(c, GAMBAR.perahu);
      p.muatan.forEach((w, i) => pada(0, 4 - i * 19, 0, 1, () => paket(w, 7.5)));
    });

    // Label pengenalan di atas benda yang baru pertama kali muncul
    c.font = `25px ${tulisan}`; c.textAlign = 'center';
    for (const o of benda) if (o.label && o.y < p.y + 40) {
      const l = c.measureText(o.label.toUpperCase()).width + 22, x = jepit(o.x, l / 2 - S / 2 + 4, S / 2 - l / 2 - 4), y = o.y + o.h / 2 + (o.j === 'ponton' ? 12 : 22);
      kotak(INK, x - l / 2 - 2, y - 2, l + 4, 36); kotak(o.label === 'Hindari' ? '#f0603f' : '#f2c14e', x - l / 2, y, l, 32);
      c.fillStyle = INK; c.fillText(o.label.toUpperCase(), x, y + 25);
    }

    // Daratan di kiri dan kanan
    for (const sisi of [-1, 1]) {
      const x = sisi < 0 ? -L / 2 - 9 : S / 2, l = L / 2 - S / 2 + 9;
      kotak(`rgb(${tanah})`, x, -9, l, T + 18);
      kotak('#e8dcc6', sisi < 0 ? -S / 2 - 8 : S / 2, -9, 8, T + 18);
      kotak('#a98c62', sisi < 0 ? -S / 2 : S / 2 - 3, -9, 3, T + 18);
    }
    for (const o of darat) pada(o.x, o.y, 0, o.u, () => {
      if (!o.warna) return cap(c, GAMBAR.pohon);
      kotak('#0003', -34, -28, 78, 70);
      kotak(INK, -41, -37, 82, 72); kotak(o.warna, -38, -34, 76, 66); kotak('#0003', -38, 0, 76, 32); kotak('#fff1d0', -38, -3, 76, 5);
    });
    if (gelap) for (const sisi of [-1, 1]) kotak(`rgba(18,26,51,${gelap})`, sisi < 0 ? -L / 2 - 9 : S / 2, -9, L / 2 - S / 2 + 9, T + 18);

    // Jembatan melintas di atas semuanya dan menandai pergantian waktu
    for (const o of atas) {
      kotak('#00000038', -L / 2 - 9, o.y - 20, L + 18, 78);
      kotak(INK, -L / 2 - 9, o.y - 44, L + 18, 84); kotak('#5e6aa3', -L / 2 - 9, o.y - 41, L + 18, 78); kotak('#454d52', -L / 2 - 9, o.y - 31, L + 18, 58);
      for (let x = -Math.ceil(L / 180) * 90; x < L / 2; x += 90) kotak('#fff1d0', x + 13, o.y - 4, 64, 5);
      kotak(INK, -74, o.y - 27, 148, 50);
      c.fillStyle = '#fff'; c.font = `34px ${tulisan}`; c.textAlign = 'center'; c.fillText(o.nama.toUpperCase(), 0, o.y + 11);
    }
    c.restore();
  };

  /* ---------- Jalannya permainan ---------- */
  const panel = ini => {
    [awal, jeda, akhir].forEach(e => { e.hidden = e !== ini; });
    tombolJeda.hidden = Boolean(ini);
    if (ini) $('button', ini).focus({ preventScroll: true }); else kanvas.focus({ preventScroll: true });
  };
  const putar = kini => {
    if (!main) return;
    langkah(Math.min(.034, (kini - lalu) / 1000));
    lalu = kini;
    gambar();
    if (main) bingkai = requestAnimationFrame(putar);
  };
  const jalankan = () => { cancelAnimationFrame(bingkai); main = true; p.arah = 0; tekanan.clear(); panel(); lalu = performance.now(); bingkai = requestAnimationFrame(putar); };
  const berhenti = () => { if (main) { main = false; panel(jeda); } };
  const mulai = () => {
    baru(); papan(); kabar.hidden = true; jalankan();
    if (!terbaik) tulis(matchMedia('(pointer:coarse)').matches ? 'Geser jari ke kiri atau kanan untuk membelok' : 'Gerakkan mouse, atau tekan panah kiri dan kanan', '#f2c14e', 4200);
  };
  const selesai = () => {
    main = false;
    kabar.hidden = true;
    const rekor = p.kiriman > terbaik;
    if (rekor) { terbaik = p.kiriman; try { localStorage.setItem('kiriman-terbaik', terbaik); } catch { /* lihat di atas */ } }
    $('h2', akhir).textContent = p.kiriman ? `${p.kiriman} paket terangkut` : 'Perahunya karam';
    const hari = Math.floor(p.waktu / 5) + 1;
    $('[data-hasil]', akhir).textContent = p.kiriman
      ? `${p.waktu ? `Kamu berlayar sampai ${WAKTU[p.waktu % 5].nama.toLowerCase()}${hari > 1 ? ` hari ke-${hari}` : ''}` : 'Perahunya karam saat hari masih pagi'}. ${rekor ? 'Ini rekor barumu.' : `Rekormu ${terbaik} paket.`}`
      : 'Belum ada paket yang terangkut. Kotak berpita itu paketnya.';
    const daftar = $('[data-ruko]', akhir);
    daftar.parentElement.hidden = !dibawa.size;
    daftar.replaceChildren(...[...dibawa.values()].map(r => {
      const b = document.createElement('button');
      b.textContent = r.nama;
      b.style.setProperty('--w', r.warna);
      b.addEventListener('click', () => { dialog.close(); kunjungi(...r.id.split(',').map(Number)); });
      return b;
    }));
    panel(akhir);
    akhir.scrollTop = 0;
  };

  /* ---------- Kendali: mouse, sentuhan, dan papan ketik ---------- */
  const tekanan = new Set(), TOMBOL = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };
  const kemudi = e => { p.arah = 0; p.tujuan = (e.offsetX - kanvas.clientWidth / 2) / skala; };
  kanvas.addEventListener('pointerdown', e => { if (main) { kanvas.setPointerCapture(e.pointerId); kemudi(e); } });
  kanvas.addEventListener('pointermove', e => { if (main) kemudi(e); });
  const arahkan = () => { p.arah = [...tekanan].reduce((_, k) => TOMBOL[k], 0); };
  dialog.addEventListener('keydown', e => {
    if (!main) return;
    if (TOMBOL[e.key]) { e.preventDefault(); tekanan.add(e.key); p.tujuan = null; arahkan(); }
    else if (e.key === 'p' || e.key === 'P' || e.key === ' ' && e.target === kanvas) { e.preventDefault(); berhenti(); }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault();
  });
  dialog.addEventListener('keyup', e => { if (tekanan.delete(e.key)) arahkan(); });
  // Escape menjeda dahulu; sekali lagi menutup gimnya.
  dialog.addEventListener('cancel', e => { if (main) { e.preventDefault(); berhenti(); } });
  dialog.addEventListener('close', () => { main = false; });
  addEventListener('blur', berhenti);
  document.addEventListener('visibilitychange', () => { if (document.hidden) berhenti(); });
  tombolJeda.addEventListener('click', berhenti);
  dialog.addEventListener('click', e => {
    const b = e.target.closest('[data-mulai],[data-lanjut]');
    if (b) b.matches('[data-lanjut]') ? jalankan() : mulai();
  });
  new ResizeObserver(ukur).observe(kanvas);

  // Gambar pengenalan di panel awal
  for (const k of dialog.querySelectorAll('[data-benda]')) {
    const n = k.dataset.benda, g = k.getContext('2d'), s = { ponton: .5, kayu: .92, taksi: .84, pesut: .74 }[n] || 1.15;
    k.width = 120; k.height = 104;
    g.setTransform(s, 0, 0, s, 60, 52);
    if (n === 'taksi') g.translate(-6, 0);
    n === 'paket' ? paket('#2b7a74', 32, g) : cap(g, GAMBAR[n]);
  }

  // Dipanggil tiap kali gimnya dibuka.
  return () => {
    baru(); papan(); ukur();
    kabar.hidden = true;
    $('[data-terbaik]', awal).textContent = terbaik ? `Rekormu ${terbaik} paket.` : '';
    panel(awal);
  };
};

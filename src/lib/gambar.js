// Pustaka gambar SVG. Dijalankan saat build, tidak pernah dikirim ke peramban pengunjung.
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const INK = '#1b1a19', SKIN = '#d79a6c';

/* ---------- Karakter ---------- */
export const HATS = {
  tanpa: `<path d="M74 176C66 96 108 76 152 80S236 104 226 176C214 150 196 136 170 138S92 140 74 176Z" fill="${INK}"/>`,
  baret: `<path d="M74 176C72 130 100 120 150 120S230 134 226 176C206 146 98 146 74 176Z" fill="${INK}"/><path d="M58 128C52 70 130 44 196 66S252 134 226 138C170 124 110 124 58 128Z" fill="#27436b"/><path d="M146 58L152 38" stroke="#27436b" stroke-width="9" stroke-linecap="round"/>`,
  helm: `<path d="M74 136C74 76 108 56 150 56S226 76 226 136Z" fill="#f2c14e"/><path d="M134 56H166V136H134Z" fill="#fff1d0"/><path d="M54 132H246V150H54Z" fill="#d9a02e"/>`,
  detektif: `<path d="M82 140C82 84 112 68 150 68S218 84 218 140Z" fill="#a9764a"/><path d="M82 118H218V140H82Z" fill="#5d3a24"/><path d="M38 150C80 128 220 128 262 150C220 160 80 160 38 150Z" fill="#8b5d38"/>`,
  koki: `<path d="M86 142V92C46 84 62 28 104 40C122 6 180 6 196 40C240 28 254 84 214 92V142Z" fill="#fffdf6"/><path d="M86 118H214V142H86Z" fill="#e4dccb"/>`,
  kapten: `<path d="M60 104C74 58 226 58 240 104L220 126H80Z" fill="#fffdf6"/><path d="M80 118H220V142H80Z" fill="#27436b"/><path d="M84 142H216C206 164 94 164 84 142Z" fill="${INK}"/><circle cx="150" cy="122" r="13" fill="#f2c14e"/>`,
  toga: `<path d="M88 104H212V144H88Z" fill="#27436b"/><path d="M150 46L262 92L150 138L38 92Z" fill="#1f2a30"/><path d="M150 92L236 104V160" fill="none" class="tas" stroke="#f2c14e" stroke-width="6"/><circle cx="236" cy="164" r="9" fill="#f2c14e"/>`
};
// pose: 'angkat' (melambai) atau 'jalan'
export const person = ({ topi = 'tanpa', baju = '#f0603f', pose = 'angkat' }) => `
  ${pose === 'angkat'
    ? `<path class="arm" d="M242 372Q306 350 290 246" fill="none" stroke="${baju}" stroke-width="38" stroke-linecap="round"/><circle cx="288" cy="222" r="24" fill="${SKIN}"/><path d="M276 208L268 184M289 202V174M301 208L311 186" fill="none" stroke="${SKIN}" stroke-width="12" stroke-linecap="round"/>`
    : `<path class="arm" d="M240 380Q306 392 312 330" fill="none" stroke="${baju}" stroke-width="38" stroke-linecap="round"/><circle cx="312" cy="306" r="23" fill="${SKIN}"/>`}
  <path d="M26 520C22 368 64 304 150 304S278 368 274 520Z" fill="${baju}"/>
  <path class="sh" d="M26 520C23 440 38 390 66 350C76 400 78 460 74 520Z" fill="#0002"/>
  <path d="M126 236H174V304C174 334 126 334 126 304Z" fill="#bd8056"/>
  <circle cx="76" cy="190" r="17" fill="${SKIN}"/><circle cx="224" cy="190" r="17" fill="${SKIN}"/>
  <path d="M78 164C78 106 222 106 222 164V196C222 292 78 292 78 196Z" fill="${SKIN}"/>
  <circle cx="102" cy="218" r="13" fill="#e2745c" opacity=".6"/><circle cx="198" cy="218" r="13" fill="#e2745c" opacity=".6"/>
  <g transform="translate(${pose === 'jalan' ? 14 : 0} 0)"><circle cx="122" cy="188" r="6.5" fill="${INK}"/><circle cx="178" cy="188" r="6.5" fill="${INK}"/>
  <path d="M108 170Q120 160 134 168M166 168Q180 160 192 170M150 194Q160 212 148 214M128 234Q150 254 174 232" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
  ${HATS[topi]}`;
export const sticker = art => `<g class="ol">${art}</g>${art}`;

/* Gambar bersama */
// Teks: x, y, isi, ukuran, { m: mono, c: warna, a: perataan, b: tebal }
export const T = (x, y, s, z, o = {}) => `<text x="${x}" y="${y}" font-size="${z}" ${o.m ? 'class="m" ' : ''}fill="${o.c || INK}" text-anchor="${o.a || 'start'}" ${o.b ? 'font-weight="500"' : ''}>${o.m ? s : s.toUpperCase()}</text>`;
// Kotak: x, y, lebar, tinggi, warna, atribut tambahan
export const R = (x, y, w, h, f, s = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${s}/>`;
// Letakkan gambar di x, y dengan skala s
export const at = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
export const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const mid = (x, y, t, z, c = INK) => T(x, y, esc(t), z, { a: 'middle', c });
export const LINE = `stroke="${INK}"`;
export const CUP = (c, d, n) => `<path d="M-52 -168C-100 -168 -92 -96 -34 -100M52 -168C100 -168 92 -96 34 -100" fill="none" stroke="${d}" stroke-width="13"/><path d="M-56 -186H56C56 -120 40 -78 0 -78S-56 -120 -56 -186Z" fill="${c}"/><path d="M20 -186H56C56 -120 40 -78 0 -78C20 -96 24 -140 20 -186Z" fill="${d}"/><path d="M-11 -82H11V-46H-11Z" fill="${d}"/>${R(-48, -48, 96, 48, INK)}${T(0, -124, n, 40, { a: 'middle' })}`;
export const MIC = `${R(-5, 0, 10, 100, INK)}${R(-30, 96, 60, 12, INK)}${R(-19, -66, 38, 70, '#5b6468', 'rx="19"')}<path d="M-19 -44H19M-19 -28H19" stroke="#aab4b8" stroke-width="4"/>`;
export const LEAF = `<path d="M40 60C4 10 -16 0 -30 4C-22 40 4 56 40 60C34 -10 44 -40 62 -48C76 -10 64 30 40 60C64 20 94 10 112 18C102 48 74 60 40 60Z" fill="#3d7a56"/>`;
export const ESP = `${R(0, 0, 150, 66, '#1f3d4a', 'rx="5"')}${R(14, 12, 56, 42, '#c9d0cf')}${T(42, 40, 'ESP32', 16, { a: 'middle' })}<path d="M4 4H146M4 62H146" stroke="#f2c14e" stroke-width="5" stroke-dasharray="5 6"/><circle cx="96" cy="33" r="7" fill="#f0603f"/>${R(120, 22, 26, 22, '#8f9896')}`;
export const POT = `<path d="M-6 60H86L76 120H4Z" fill="#fff1d0"/>`;
export const dokArt = `${R(0, 0, 440, 330, INK, 'rx="12"')}${R(14, 14, 412, 302, '#fff')}${R(14, 14, 412, 52, '#1c7c75')}${R(28, 24, 32, 32, '#fff', 'rx="6"')}<path d="M44 29V51M33 40H55" stroke="#33b0a6" stroke-width="8"/>${T(72, 52, 'Jadwal hari ini', 30, { c: '#fff' })}${['Dokter', 'Pasien', 'Unit'].map((t, i) => T(34, 118 + i * 72, t, 16, { m: 1 }) + [0, 1, 2].map(k => R(124 + k * 98, 88 + i * 72, 86, 50, [['#a8c3a4', '#f2c14e', '#a8c3a4'], ['#7fb3a6', '#7fb3a6', '#f3a9b5'], ['#f2c14e', '#a8c3a4', '#7fb3a6']][i][k], 'rx="5"')).join('')).join('')}<path d="M167 138V160M265 138V160M363 138V160M167 210V232M265 210V232M363 210V232" stroke="${INK}" stroke-width="4"/>`;
export const ROS = (atas, bawah) => `<path d="M-30 40L-46 126L-12 104L0 130L12 104L46 126L30 40Z" fill="#a33428"/><circle r="64" fill="#f0603f"/><circle r="50" fill="#fff1d0"/>${mid(0, 0, atas, Math.min(25, 170 / Math.max(1, atas.length)))}${mid(0, 30, bawah, 32)}`;
export const P = {
  siram: `<path d="M60 20C90 60 96 74 88 92A32 32 0 0 1 32 92C24 74 30 60 60 20Z" fill="#2f6f8f"/><path d="M110 112V60M110 78C130 74 140 60 140 46C120 48 112 60 110 78" fill="#3d7a56" stroke="#3d7a56" stroke-width="7"/>`,
  alarm: `<path d="M56 92V62A34 34 0 0 1 124 62V92Z" fill="#f0603f"/>${R(42, 92, 96, 16, INK)}<path d="M90 8V20M34 26L44 36M146 26L136 36" stroke="${INK}" stroke-width="7"/>`,
  hadir: `${R(60, 10, 60, 106, INK, 'rx="9"')}${R(66, 20, 48, 84, '#fff')}<path d="M76 62L88 74L106 48" fill="none" stroke="#3d8b74" stroke-width="9"/>`,
  surya: `<circle cx="136" cy="32" r="18" fill="#f0603f"/><path d="M42 44H118L138 102H22Z" fill="#27436b"/><path d="M34 72H128M68 44L60 102M92 44L100 102" stroke="#fff" stroke-width="3"/>`,
  situs: `${R(26, 16, 128, 92, '#fff')}${R(26, 16, 128, 16, INK)}<path d="M52 72L90 44L128 72V100H52Z" fill="#f0603f"/>${R(80, 78, 20, 22, INK)}`,
  air: `<path d="M56 16H124L116 112H64Z" fill="#fff"/><path d="M59 52Q76 42 90 52T121 52L116 112H64Z" fill="#2f6f8f"/><circle cx="82" cy="82" r="6" fill="#fff"/><circle cx="100" cy="70" r="4" fill="#fff"/>`
};
export const pal = (x, y, s) => at(x, y, s, `<path d="M0 0Q-10 -90 6 -170" fill="none" stroke="#7c4430" stroke-width="13"/><path d="M6 -170Q-60 -190 -84 -130Q-40 -160 6 -170Q-40 -230 -90 -214Q-30 -210 6 -170Q20 -240 80 -230Q40 -210 6 -170Q70 -190 94 -130Q50 -160 6 -170Z" fill="#2f6b49"/>`);
HATS.headset = `${HATS.tanpa}<path class="arm2" d="M70 190C60 50 240 50 230 190" fill="none" stroke="#1f2a30" stroke-width="16"/>${R(54, 168, 30, 52, '#f0603f', 'rx="10"')}${R(216, 168, 30, 52, '#f0603f', 'rx="10"')}<path d="M70 220Q80 262 122 256" fill="none" stroke="#1f2a30" stroke-width="8"/>`;
HATS.robot = `<path d="M150 66V30" stroke="#5b6468" stroke-width="9"/><circle cx="150" cy="24" r="14" fill="#f0603f"/><path d="M78 146V104C78 56 222 56 222 104V146Z" fill="#aab4b8"/>${R(78, 122, 144, 24, '#5b6468')}<circle cx="104" cy="134" r="5" fill="#fff"/><circle cx="150" cy="134" r="5" fill="#fff"/><circle cx="196" cy="134" r="5" fill="#fff"/>`;

/* ---------- Etalase ruko ---------- */
export const kertas = R(0, 0, 90, 116, '#fff', LINE) + seq(6, i => R(12, 16 + i * 15, i % 3 ? 64 : 48, 6, i === 2 ? '#f0603f' : '#c9d0cf'));
export const koran = R(0, 0, 100, 120, '#fff', LINE) + R(8, 8, 84, 18, INK) + mid(50, 23, 'Berita', 16, '#fff') + R(8, 32, 38, 32, '#7fb3a6') + seq(3, i => R(52, 34 + i * 11, 40, 5, INK)) + ['#a8c3a4', '#f2c14e', '#f3a9b5'].map((c, i) => R(8, 70 + i * 15, 84, 10, c)).join('');
export const tabel = (x, y, c, n) => R(x, y, 66, 18 + n * 13, '#fff', LINE) + R(x, y, 66, 16, c) + seq(n, i => R(x + 8, y + 23 + i * 13, 40 - i % 2 * 12, 5, '#8f9896'));
export const simpul = (x, y, t, c) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}" ${LINE}/>` + mid(x, y + 6, t, 18);
export const ETALASE = {
  dok: at(6, 24, .36, dokArt),
  rag: at(16, 28, 1, `<g transform="rotate(-7 45 58)">${kertas}</g>`) + at(70, 34, 1, kertas),
  berita: at(6, 32, 1, `<g transform="rotate(-6 50 60)">${koran}</g>`) + at(74, 36, .95, koran),
  tinyml: at(14, 66, .95, ESP) + `<path d="M8 40H46L58 22L72 56L84 40H164" fill="none" stroke="#f0603f" stroke-width="5"/>`,
  jurnal: R(18, 18, 136, 140, '#fff', LINE) + T(30, 46, 'IJODAS', 24) + [34, 52, 44, 74, 92].map((h, i) => R(30 + i * 23, 150 - h, 17, h, ['#a8c3a4', '#7fb3a6', '#f3a9b5', '#f2c14e', '#f0603f'][i])).join(''),
  sampah: ['#f2c14e', '#f0603f', '#7fb3a6'].map((c, i) => `<path d="M${10 + i * 52} 76H${58 + i * 52}L${53 + i * 52} 152H${15 + i * 52}Z" fill="${c}"/>${R(7 + i * 52, 66, 54, 11, INK)}<path d="M${34 + i * 52} 96L${46 + i * 52} 120H${22 + i * 52}Z" fill="none" stroke="#fff" stroke-width="5"/>`).join('') + R(28, 24, 13, 34, '#2f6f8f') + R(76, 32, 24, 26, '#a9764a') + R(130, 30, 18, 28, '#8f9896'),
  erd: `<path d="M78 48H98M50 96V84H130V76" fill="none" stroke="${INK}" stroke-width="4"/>` + tabel(12, 22, '#f2c14e', 3) + tabel(98, 26, '#f3a9b5', 3) + tabel(20, 98, '#a8c3a4', 3),
  pohon: `<path d="M86 36L48 82M86 36L124 82M48 82L24 130M48 82L72 130M124 82L146 130" stroke="${INK}" stroke-width="4"/>` + simpul(86, 36, '8', '#f2c14e') + simpul(48, 82, '3', '#fff1d0') + simpul(124, 82, '10', '#fff1d0') + simpul(24, 132, '1', '#a8c3a4') + simpul(72, 132, '6', '#a8c3a4') + simpul(146, 132, '14', '#a8c3a4'),
  urut: [30, 48, 68, 86, 106, 128].map((h, i) => R(14 + i * 25, 154 - h, 19, h, ['#a8c3a4', '#7fb3a6', '#f2c14e', '#f3a9b5', '#f0603f', '#2f6f8f'][i])).join('') + R(8, 154, 158, 5, INK),
  kode: R(10, 26, 154, 126, INK, 'rx="4"') + ['nilai = [80, 92]', 'for n in nilai:', '  total += n', 'print(total)'].map((t, i) => `<text xml:space="preserve" x="20" y="${56 + i * 26}" class="m" font-size="14" fill="${['#fff', '#f2c14e', '#fff', '#a8c3a4'][i]}">${t}</text>`).join('')
};

/* ---------- Kota ---------- */
const TINGGI = [150, 230, 180, 290, 130, 210, 260, 160, 240, 190, 300, 140, 220];
// Deret gedung. Semua jendela digabung menjadi satu path supaya HTML tetap kecil.
export const kota = (alas, k, warna, jendela, geser = 0) => {
  let d = '';
  const gedung = seq(13, i => {
    const h = Math.round(TINGGI[(i + geser) % 13] * k), x = i * 116 - 20;
    if (jendela) for (let r = 0; r < Math.floor((h - 24) / 34); r++) for (let q = 0; q < 3; q++) if ((i * 5 + r * 3 + q * 2 + geser) % 4) d += `M${x + 14 + q * 28} ${alas - h + 16 + r * 34}h16v18h-16z`;
    return `M${x} ${alas - h}h104v${h + 80}h-104z`;
  });
  return `<path d="${gedung}" fill="${warna}"/>${d ? `<path d="${d}" fill="${jendela}"/>` : ''}`;
};
// Karakter berdiri lengkap dengan kaki
export const orang = (o = {}) => `<path class="kaki" d="M84 500H138V640H74V626Q74 612 84 612Z" fill="#27333a"/><path class="kaki" d="M162 500H216V612Q226 612 226 626V640H162Z" fill="#27333a"/>${person({ baju: '#2f6f8f', pose: 'jalan', ...o })}`;
export const bus = nama => `${R(0, -290, 520, 250, '#f0603f', 'rx="22"')}${R(0, -110, 520, 30, '#fff1d0')}${seq(4, i => R(28 + i * 92, -232, 76, 84, '#dff3f5', 'rx="6"'))}${R(404, -232, 88, 178, '#dff3f5', 'rx="6"')}<path d="M448 -232V-54" stroke="${INK}" stroke-width="5"/>${R(110, -282, 250, 40, INK)}${mid(235, -252, nama, Math.min(30, 380 / nama.length), '#f2c14e')}${[110, 420].map(x => `<circle cx="${x}" cy="-34" r="36" fill="${INK}"/><circle cx="${x}" cy="-34" r="14" fill="#c9d0cf"/>`).join('')}`;

/* ---------- Ketinting bermuatan paket: di dermaga, dan di atas pikap di layar pertama ---------- */
const dus = (x, y, w) => R(x, y, 40, 34, w, LINE) + R(x + 16, y, 8, 34, '#fff1d0');
export const perahu = `${at(18, 2, .2, person({ baju: '#f0603f' }))}${dus(92, 64, '#2b7a74')}${dus(136, 64, '#f2c14e')}${dus(114, 30, '#b04a2f')}
  <path d="M4 74L-26 116" stroke="${INK}" stroke-width="5"/><path d="M-6 82Q110 108 262 58Q246 128 190 130H30Q4 128 -6 82Z" fill="#c4453a"/><path d="M-6 82Q110 108 262 58L257 72Q110 120 -2 94Z" fill="#fff1d0"/>`;
const roda = x => `<g transform="translate(${x} 168)"><g class="roda"><circle r="25" fill="${INK}"/><circle r="11" fill="#c9b897"/><path d="M-11 0H11M0-11V11" stroke="${INK}" stroke-width="4"/></g></g>`;
// Pikap pengangkut ketinting; papan di baknya mengajak main.
export const pikap = (ajak, judul) => `${at(34, -10, .92, perahu)}
  <path d="M302 164V62H362Q376 62 384 76L402 108H424Q436 108 436 122V164Z" fill="#2f6f8f"/><path d="M322 78H360Q368 78 372 86L384 108H322Z" fill="#dff3f5"/>${R(302, 124, 134, 8, '#fff1d0')}${R(424, 134, 12, 14, '#f2c14e')}
  ${R(6, 106, 300, 56, '#f2c14e', `stroke="${INK}" stroke-width="4"`)}${R(6, 106, 84, 56, INK)}${mid(48, 145, ajak, Math.min(33, 150 / ajak.length), '#fff')}${mid(197, 145, judul, Math.min(33, 430 / judul.length))}
  ${roda(72)}${roda(364)}`;

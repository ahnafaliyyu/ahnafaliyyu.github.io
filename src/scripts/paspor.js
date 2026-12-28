// Paspor kota: mencatat toko, demo, dan gim yang sudah dikunjungi. Catatannya hanya di peramban pengunjung.
const saku = document.querySelector('.saku'), buku = document.querySelector('#paspor');
const stempel = buku ? [...buku.querySelectorAll('.cap')] : [];
const KUNCI = 'paspor-kota';
let punya = new Set(), baru = [], hilang;
try { punya = new Set(JSON.parse(localStorage.getItem(KUNCI)) || []); } catch { /* penyimpanan diblokir atau rusak: stempel berlaku selama halaman terbuka */ }
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify([...punya])); } catch { /* lihat di atas */ } };

const segar = () => {
  if (!buku) return;
  let n = 0;
  for (const s of stempel) {
    const ada = punya.has(s.dataset.cap);
    n += ada;
    s.classList.toggle('ada', ada);
    s.setAttribute('aria-label', `${s.dataset.nama}, ${ada ? 'sudah' : 'belum'} distempel`);
  }
  document.querySelectorAll('[data-jumlah]').forEach(b => { b.textContent = `${n}/${stempel.length}`; });
  saku.lastElementChild.setAttribute('aria-label', `Paspor, ${n} dari ${stempel.length} stempel`);
  buku.style.setProperty('--maju', n / stempel.length);
  buku.querySelector('.tamat').hidden = n < stempel.length;
  return n;
};
const cap = s => {
  if (!s || punya.has(s.dataset.cap)) return;
  punya.add(s.dataset.cap); baru.push(s);
  simpan(); segar();
};
export const capToko = ke => cap(stempel.find(s => s.dataset.coba === ke && s.dataset.cap.startsWith('toko:')));
export const capDemo = jenis => cap(stempel.find(s => s.dataset.cap === `demo:${jenis}`));
export const capGim = () => cap(stempel.find(s => s.dataset.cap === 'gim'));

// Dipanggil setelah toko atau gim ditutup, supaya kabarnya tidak mengganggu di dalam.
export const umumkan = () => setTimeout(() => {
  if (!baru.length || document.querySelector('dialog[open]')) return;
  const kabar = saku.firstElementChild, nama = baru.map(s => s.dataset.nama);
  kabar.textContent = segar() === stempel.length ? 'Paspormu penuh! Buka untuk melihatnya.'
    : nama.length > 1 ? `${nama.length} stempel baru: ${nama.slice(0, -1).join(', ')} dan ${nama.at(-1)}` : `Stempel baru: ${nama[0]}`;
  stempel.forEach(s => s.classList.toggle('baru', baru.includes(s)));
  baru = [];
  kabar.hidden = false;
  saku.classList.remove('sembunyi'); saku.classList.add('dapat');
  clearTimeout(hilang);
  hilang = setTimeout(() => { kabar.hidden = true; saku.classList.remove('dapat'); }, 4500);
}, 300);

if (buku) {
  segar();
  saku.lastElementChild.addEventListener('click', () => { saku.firstElementChild.hidden = true; buku.showModal(); buku.querySelector('.gulung').scrollTop = 0; });
  // Ditutup lebih dulu (fase capture), baru kota.js membuka toko atau gim yang dituju.
  buku.addEventListener('click', e => { if (e.target.closest('.cap')) buku.close(); }, true);
  buku.addEventListener('close', () => stempel.forEach(s => s.classList.remove('baru')));
  buku.querySelector('[data-kosongkan]').addEventListener('click', () => { punya.clear(); baru = []; simpan(); segar(); });
  new IntersectionObserver(([e]) => saku.classList.toggle('sembunyi', e.isIntersecting), { rootMargin: '-45% 0px -45% 0px' }).observe(document.querySelector('#lab'));
}

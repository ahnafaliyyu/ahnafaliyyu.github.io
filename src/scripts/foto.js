// Pembesar foto, dipakai di kota dan di halaman dokumentasi.
const $ = (s, el = document) => el.querySelector(s);

const lihat = $('#lihat'), besar = $('img', lihat), judul = $('figcaption', lihat);
let isi = [], ke = 0;
const tampil = i => {
  ke = (i + isi.length) % isi.length;
  const { ket } = isi[ke].dataset;
  besar.src = isi[ke].getAttribute('href');
  besar.alt = ket || isi[ke].getAttribute('aria-label').replace('Lihat ', '');
  judul.innerHTML = '<span></span><span></span>';
  judul.firstChild.textContent = ket;
  judul.lastChild.textContent = isi.length > 1 ? `${ke + 1}/${isi.length}` : '';
};
document.addEventListener('click', e => {
  const a = e.target.closest('[data-album] a');
  if (!a || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  isi = [...a.closest('[data-album]').children];
  lihat.querySelectorAll('.ganti').forEach(b => { b.hidden = isi.length < 2; });
  tampil(isi.indexOf(a));
  lihat.showModal();
});
lihat.addEventListener('click', e => { const b = e.target.closest('.ganti'); if (b) tampil(ke + +b.dataset.ke); });
lihat.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) tampil(ke + d); });
let sentuh = 0;
lihat.addEventListener('touchstart', e => { sentuh = e.touches.length === 1 ? e.touches[0].clientX : 0; }, { passive: true });
lihat.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sentuh; if (sentuh && isi.length > 1 && Math.abs(d) > 50) tampil(ke + (d < 0 ? 1 : -1)); });
lihat.addEventListener('close', () => besar.removeAttribute('src'));
lihat.addEventListener('click', e => {
  const r = lihat.getBoundingClientRect();
  if (e.target === lihat && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) lihat.close();
});

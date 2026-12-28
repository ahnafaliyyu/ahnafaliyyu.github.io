// Tombol ber-data-salin menyalin isinya. Bila peramban menolak, teksnya disorot supaya bisa disalin sendiri.
document.addEventListener('click', async e => {
  const b = e.target.closest?.('[data-salin]');
  if (!b) return;
  const asli = b.dataset.asli ??= b.textContent;
  try {
    await navigator.clipboard.writeText(b.dataset.salin);
    b.textContent = 'Tersalin';
  } catch {
    getSelection().selectAllChildren(b.previousElementSibling);
    b.textContent = matchMedia('(pointer:coarse)').matches ? 'Tahan teksnya' : 'Tekan Ctrl+C';
  }
  clearTimeout(b.jam);
  b.jam = setTimeout(() => { b.textContent = asli; }, 2500);
});

# Portofolio Ahnaf Aliyyu

Situs statis dengan [Astro](https://astro.build). Isi disunting lewat halaman admin ([Sveltia CMS](https://sveltiacms.app)) dan disimpan sebagai JSON di `src/data`. Tidak ada database atau server.

## Menjalankan

Perlu Node.js 22 atau lebih baru.

```
npm install      # sekali saja
npm run dev      # situs di http://localhost:4321
npm run build    # hasil siap unggah di folder dist
npm run preview  # melihat hasil build
```

## Menyunting isi di komputer sendiri

1. Jalankan `npm run dev`.
2. Buka <http://localhost:4321/admin/> dengan **Chrome atau Edge**.
3. Klik **Sunting di komputer ini**, lalu pilih folder proyek ini (yang berisi `package.json`).
4. Sunting, klik **Simpan**. Situs langsung berubah.

Tidak perlu login. Folder harus berupa repositori Git (sudah disiapkan).

## Menyunting isi setelah situs daring

Alamat situs: <https://ahnafaliyyu.github.io>. Dipasang otomatis oleh GitHub Actions (`.github/workflows/deploy.yml`) setiap ada perubahan di `main`.

1. Buat *fine-grained personal access token* di GitHub, hanya untuk repositori ini, dengan izin **Contents: Read and write**.
2. Buka <https://ahnafaliyyu.github.io/admin/>, klik **Masuk dengan token GitHub**, tempel token.

Setiap **Simpan** menjadi commit, lalu situs dibangun ulang otomatis. Token tersimpan di peramban, jadi jangan masuk dari komputer umum dan jangan pernah menaruh token di kode.

Bila ada isian yang salah, build berhenti dan menyebutkan file serta kolomnya. Situs yang sudah daring tetap memakai versi terakhir yang benar.

## Menu admin

| Menu | Isinya | Tambah, gandakan, urutkan, hapus |
|---|---|---|
| Dokumentasi | Album kegiatan di halaman `/dokumentasi/`, terbaru di atas | Ya, urut menurut tanggal |
| Karya, Prestasi, Peran, Program desa, Riwayat, Publikasi, Sertifikat | Entri di tiap adegan | Ya |
| Profil dan kontak | Nama, foto profil, status, email, tautan kontak, pendidikan, keahlian | Baris di dalamnya |
| CV | Berkas PDF, judul, keterangan, tanggal diperbarui. Gambar halamannya dibuat otomatis dari PDF | Kosongkan berkasnya untuk menyembunyikan |
| Tentang saya, Desa Sangkima | Cerita, foto, tautan | Foto dan tautannya |
| Kategori karya | Papan arah di Jalan Karya | Ya |
| Judul dan tulisan | Judul adegan, nama menu, judul di Google, mini game (tulisan dan sakelar tampil), papan bukti di layar pertama, paspor kota | Hanya diubah |

## Tautan dan foto

Semua entri punya kolom **Tautan** (sampai 6, tiap tautan punya tulisan sendiri) dan **Foto** (sampai 30, dengan keterangan). Di halte Peran, hanya tautan pertama yang dipakai, dan terbuka lewat papan namanya.

- Karya punya dua kolom tambahan untuk isi tokonya: **Pajangan di dalam toko** (sertifikat atau foto terkait) dan **Piagam bertulisan** (tulisan pendek berbingkai). Keduanya digantung di dinding saat pintu ruko dibuka, bersama foto karya. **Cerita pembuatannya** (masalah, peran, cara kerja, hasil) tampil sebagai papan bacaan di dinding kanan; bagian yang kosong dilewati. Tampilannya ada di `src/components/Toko.astro`.
- **Demo di dalam toko** memasang alat yang bisa dicoba (pengurutan, pohon biner, AHP-TOPSIS, atau ESP32 3D) di toko itu.
- Foto pertama tampil kecil di adegannya, sisanya muncul di pembesar saat diklik. Tanpa foto, gambar kartunnya tetap dipakai.
- Admin mengecilkan foto ke 1600 px (WebP) sebelum menyimpan ke `src/foto`. Data lokasi GPS ikut hilang. Foto yang disalin manual ke folder itu tidak melewati langkah ini.
- Saat build, Astro membuat versi kecil dan versi besar (1400 px). Versi besar baru diunduh saat dibuka.
- Foto yang dihapus tetapi masih dipakai akan dilewati, dengan peringatan di log build.

## Letak kode

| Yang ingin diubah | File |
|---|---|
| Isi situs | `src/data/*.json`, lewat admin |
| Satu adegan (HTML dan CSS) | `src/components/Lab.astro`, `Karya.astro`, `Juara.astro`, `Peran.astro`, `Sangkima.astro`, `Riwayat.astro`, `Kontak.astro` |
| Header, langit, latar kota | `Kepala.astro`, `Langit.astro`, `Latar.astro`, `Malam.astro` |
| Warna, jalan, gaya bersama | `src/styles/kota.css` |
| Gerak dan interaksi | `src/scripts/kota.js`, pembesar foto di `foto.js` |
| Mini game Antar kiriman | Jendela di `src/components/Gim.astro`, permainan di `src/scripts/gim.js` (baru diunduh saat dibuka) |
| Demo di dalam toko | `src/scripts/demo/`: hitungan di `hitung.js`, tampilan di `demo.js` dan `demo.css` (baru diunduh saat masuk toko). ESP32 3D terpisah di `esp32.js`. Judul dan petunjuknya di `src/lib/demo.js` |
| Paspor kota | Buku dan stempelnya di `src/components/Paspor.astro`, catatannya di `src/scripts/paspor.js` (disimpan di peramban pengunjung, tidak dikirim ke mana pun) |
| Gambar SVG (karakter, topi, etalase) | `src/lib/gambar.js` |
| Album dan pembesar foto | `Album.astro`, `Lihat.astro`, `src/lib/foto.js` |
| Aturan pemeriksaan data | `src/lib/data.js` |
| Versi ringkas, halaman dokumentasi | `src/pages/ringkas.astro`, `dokumentasi.astro` |
| Halaman untuk alamat yang salah | `src/pages/404.astro` |
| Gambar saat tautan dibagikan | `public/pratinjau.png`, atau ganti lewat admin di **Judul dan tulisan** |
| Formulir admin | `public/admin/config.yml` |
| Terjemahan admin | `scripts/bahasa-admin.json` |

Menambah kolom baru: tambahkan di `config.yml` dan `data.js`, lalu pakai di komponennya.
Menambah gambar etalase: tambahkan di `ETALASE` (`gambar.js`) dan di pilihan `gambar` (`config.yml`).

## Menjaga tetap ringan

- Gambar dan teks menjadi HTML saat build, jadi pengunjung tidak mengunduh pustaka gambar atau data.
- Animasi hanya berjalan di adegan yang terlihat, dan mati bila perangkat meminta gerak dikurangi.
- Admin (sekitar 3 MB) hanya dimuat di `/admin/`, tidak pernah oleh pengunjung.
- Foto dibuat kecil saat build dan baru diunduh saat adegannya dekat.

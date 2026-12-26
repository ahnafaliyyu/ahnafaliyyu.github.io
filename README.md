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
2. Buka <http://localhost:4321/admin/index.html> dengan **Chrome atau Edge**.
3. Klik **Work with Local Repository**, lalu pilih folder proyek ini (yang berisi `package.json`).
4. Sunting, klik **Save**. Situs langsung berubah.

Tidak perlu login. Folder harus berupa repositori Git (sudah disiapkan).

## Menyunting isi setelah situs daring

Alamat situs: <https://ahnafaliyyu.github.io>. Dipasang otomatis oleh GitHub Actions (`.github/workflows/deploy.yml`) setiap ada perubahan di `main`.

1. Buat *fine-grained personal access token* di GitHub, hanya untuk repositori ini, dengan izin **Contents: Read and write**.
2. Buka <https://ahnafaliyyu.github.io/admin/>, klik **Sign In Using Access Token**, tempel token.

Setiap **Save** menjadi commit, lalu situs dibangun ulang otomatis. Token tersimpan di peramban, jadi jangan masuk dari komputer umum dan jangan pernah menaruh token di kode.

Bila ada isian yang salah, build berhenti dan menyebutkan file serta kolomnya. Situs yang sudah daring tetap memakai versi terakhir yang benar.

## Letak kode

| Yang ingin diubah | File |
|---|---|
| Isi situs | `src/data/*.json`, lewat admin |
| Satu adegan (HTML dan CSS) | `src/components/Lab.astro`, `Karya.astro`, `Juara.astro`, `Peran.astro`, `Sangkima.astro`, `Riwayat.astro`, `Kontak.astro` |
| Header, langit, latar kota | `Kepala.astro`, `Langit.astro`, `Latar.astro`, `Malam.astro` |
| Warna, jalan, gaya bersama | `src/styles/kota.css` |
| Gerak dan interaksi | `src/scripts/kota.js` |
| Gambar SVG (karakter, topi, etalase) | `src/lib/gambar.js` |
| Aturan pemeriksaan data | `src/lib/data.js` |
| Versi ringkas | `src/pages/ringkas.astro` |
| Formulir admin | `public/admin/config.yml` |

Menambah kolom baru: tambahkan di `config.yml` dan `data.js`, lalu pakai di komponennya.
Menambah gambar etalase: tambahkan di `ETALASE` (`gambar.js`) dan di pilihan `gambar` (`config.yml`).

## Menjaga tetap ringan

- Gambar dan teks menjadi HTML saat build, jadi pengunjung tidak mengunduh pustaka gambar atau data.
- Animasi hanya berjalan di adegan yang terlihat, dan mati bila perangkat meminta gerak dikurangi.
- Admin (sekitar 3 MB) hanya dimuat di `/admin/`, tidak pernah oleh pengunjung.
- Foto karya sebaiknya WebP di bawah 50 KB.

import { kategori } from './data.js';

// Demo yang bisa dicoba di dalam toko. Alatnya dibuat scripts/demo/demo.js saat pengunjung masuk.
export const DEMO = {
  urut: {
    judul: 'Adu cepat pengurutan', pendek: 'Adu algoritma',
    ket: 'Empat algoritma mengurutkan 24 batang yang sama. Satu langkah berarti satu perbandingan atau satu pemindahan.',
    cara: 'pilih susunan data, lalu pilih algoritma yang menurutmu paling hemat langkah.'
  },
  pohon: {
    judul: 'Kebun pohon biner', pendek: 'Pohon biner',
    ket: 'Tiap buah adalah satu angka. Karena letaknya teratur, mencari satu angka cukup mengikuti satu dahan.',
    cara: 'tekan Cari untuk mencari 45, lalu Tanam. Buah yang menyala adalah jalur yang diperiksa.'
  },
  bursa: {
    judul: 'Timbang dan urutkan', pendek: 'AHP-TOPSIS',
    ket: 'AHP mengubah perbandinganmu menjadi bobot, lalu TOPSIS mengurutkan perusahaan menurut kedekatannya dengan kondisi ideal. Laba diukur dengan ROE, kas dengan current ratio, dan utang dengan DER.',
    cara: 'geser ke arah kriteria yang menurutmu lebih penting, lalu lihat urutan perusahaannya berubah.',
    catatan: 'Data contoh untuk peragaan: bukan angka dari makalah, dan bukan saran investasi.'
  },
  esp32: {
    judul: 'Bongkar ESP32-S3', pendek: 'ESP32 3D',
    ket: 'TinyML menjalankan model langsung di mikrokontroler, jadi hasilnya keluar tanpa menunggu server. Papan jenis ini juga terpasang di panel penyiraman Desa Sangkima.',
    cara: 'seret papannya untuk memutar, lalu tekan satu bagian untuk melihat fungsinya.',
    catatan: 'Bentuknya disederhanakan dari papan pengembang ESP32-S3.'
  }
};
// Jalan pintas ke semua toko yang punya demo, supaya terlihat dari kategori mana pun.
export const coba = kategori.flatMap((k, c) => k.karya.map((p, i) => DEMO[p.demo] && { jenis: p.demo, ke: `${c},${i}`, teks: DEMO[p.demo].pendek, warna: p.warna })).filter(Boolean);

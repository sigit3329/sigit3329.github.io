# Hasil pengujian

- 101 rute indeks lama dan 10 rute baru memberikan HTTP 200 pada server lokal.
- 30 rute sitemap lolos pemeriksaan metadata, aset, tautan lokal, fragmen, dan JSON-LD.
- 25 kombinasi rute dan viewport diperiksa pada lebar 360, 390, 768, 1024 dan 1440 piksel. Tidak ditemukan overflow horizontal pada halaman yang diuji.
- Tidak ada exception JavaScript pada skenario Chrome yang dijalankan.
- Subdomain Robotik dan OSN masing-masing merespons HTTP 200.

## Skenario yang dijalankan

- Empty state, search and combined category/status filters
- Theme toggles and persists on reload and project navigation
- Calculator, dashboard and configurator routes smoke-tested
- 3D cabinet layout, controller placement and rotation control
- Compound interest calculation yields a result
- IPO Tracker saves to LocalStorage and survives reload
- CV URL serves valid PDF header

## Batas pengujian

- Pengujian smoke test mengonfirmasi halaman SMC, Dana Pendidikan, kalkulator penjatahan IPO, dan Tools Online dapat dibuka. Perhitungan pada setiap utilitas belum diuji mendalam.
- Tidak ada build frontend terpisah. Pengujian menggunakan server HTTP lokal dan Chrome. Deployment GitHub Pages dan tampilan hasil crawl belum dijalankan.
- Tidak dilakukan audit riwayat Git menyeluruh, pengukuran Lighthouse, atau validasi ulang seluruh tautan eksternal arsip.

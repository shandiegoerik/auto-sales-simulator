# Sales Simulator: Road to the Top

Game simulasi karier sales otomotif mobile landscape 16:9 berbasis web/PWA (HTML/CSS/JavaScript murni, tanpa dependency), offline setelah pertama dimuat, dan tersimpan otomatis di browser.

## Fitur utama

- Beranda ala game mobile: karakter sales, Customer Deals, Unit Terjual, target, promo, misi harian, dan HP Sales Tools.
- Map kota RPG: mulai dari Rumah, jalan ke Dealer, Pasar, SPBU/Pom Bensin, Carwash, Department Store, Mall, Leasing, Café, Sirkuit, dan lokasi lain.
- Tutorial 6 langkah: walk-in pertama, gali kebutuhan, penawaran, booking, delivery, lalu pameran Pasar. Tutorial bisa dilewati.
- Customer engine: 10 persona dengan kebutuhan, budget DP/cicilan, trust, urgency, patience, preferensi pembayaran, dan alasan penolakan penawaran.
- Pipeline: Baru → Terkontak → Qualified → Penawaran → Test Drive → Booking/SPK → Finance Pending → Ready DO → Delivery. Booking tidak menambah unit terjual; komisi masuk saat delivery.
- HP Sales Tools: Chat, Iklan, Kalkulator Kredit, CRM, Katalog, Kalender, dan Bank/Ledger.
- Pameran berlevel hard gate: Pasar Lv1, Pom Bensin Lv3, Carwash Lv5, Department Store Lv8, Mall Lv12, Bank Expo Lv20, GAW Lv30, IIMS Lv45, GIIAS Lv60.
- Ekonomi: modal awal Rp500 rb, energi + jam virtual, biaya hidup harian, ledger, stok unit, iklan berbasis budget/CPL, dan kalkulator kredit flat.
- Karier: Probation target 3 unit/bulan, naik jabatan sampai Regional Manager, SP, pecat, pindah brand, database lead kebawa.
- Save v2 dengan backup dan migrasi dari save SPK Hunter lama.

## Cara main

Buka `index.html` di browser atau main lewat GitHub Pages repo ini. Di HP, putar ke landscape 16:9. Setelah termuat sekali, game dapat dipasang sebagai PWA dan dimainkan offline.

1. Mulai Probation dengan pipeline kosong.
2. Ikuti tutorial: ke Dealer, layani walk-in, gali kebutuhan, buat penawaran, booking, delivery.
3. Cari lead dari walk-in, pameran sesuai level, konten, iklan, fleet, atau database lama.
4. Proses lead lewat chat/HP: gali kebutuhan, penawaran, test drive, nego, booking, finance, delivery.
5. Akhir bulan gaji/bonus dibayar, target dievaluasi, SP/promosi/pecat diproses.

## Struktur

- `index.html` — struktur halaman dan PWA metadata
- `style.css` — tampilan mobile landscape responsif
- `game.js` — logic game, data balancing, customer engine, exhibition system, save/migrasi
- `manifest.webmanifest`, `sw.js` — PWA offline
- `dashboard-bg.jpg`, `map-bg.jpg`, `showroom-bg.jpg`, `mall-bg.jpg` — aset visual generik tanpa logo merek nyata
- `tests/game.test.js` — tes logic Node

## Tes

```bash
node --check game.js
node tests/game.test.js
```

## Catatan

Semua brand, customer, chat, iklan, dan transaksi di game bersifat fiktif. Nama event besar dipakai sebagai label level pameran dalam prototipe; untuk rilis publik komersial, periksa izin merek/aset terlebih dahulu.

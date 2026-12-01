# SPK Hunter — Sales Otomotif Simulator

Game simulasi karier sales mobil berbasis web (HTML/CSS/JavaScript murni, tanpa dependency).

## Cara main

Buka `index.html` di browser, atau main langsung lewat GitHub Pages repo ini.

1. Mulai sebagai **Probation Sales** dengan target **3 unit/bulan** selama 3 bulan.
2. Setiap hari pakai energi buat prospecting (konten sosmed, jaga showroom, pameran mall, database lama, fleet) dan mengolah pipeline lead.
3. Lead punya 10 tipe pembeli berbeda: Pembeli Serius, Pembanding Harga, Keluarga Muda, Sultan Cash Keras, Fleet Perusahaan, Tukar Tambah, Kredit Pas-pasan, Fans Brand, PHP/Ghosting, dan Test Drive Hunter. Tiap tipe beda minat, kesabaran, risiko kredit, dan kerasnya nego.
4. Dorong lead lewat tahapan: Baru → Terkontak → Test Drive → Negosiasi → SPK → DO. Unit dihitung saat DO, komisi masuk tabungan.
5. Akhir bulan: gaji + komisi dibayar, target dievaluasi. Capai target 3 bulan beruntun buat promosi. Gagal target kena SP; SP menumpuk = dipecat.
6. Tangga karier: Probation → Sales Consultant → Senior Sales → Supervisor → Sales Manager → Kepala Cabang → Regional Manager. Mulai SPV kamu mengelola tim.
7. Dipecat bukan game over: level, skill, dan tabungan kebawa. Lamar brand lain (mainstream, niche AWD, EV, premium, niaga/fleet) yang beda traffic, komisi, dan targetnya. Bisa juga resign sukarela buat pindah brand.
8. Naik level dari XP (closing, target tercapai) dan alokasikan poin skill: Komunikasi, Product Knowledge, Negosiasi, Follow-up, Digital Marketing, Jaringan.

Progress tersimpan otomatis di `localStorage` browser.

## Struktur

- `index.html` — struktur halaman
- `style.css` — tampilan (dark theme, responsif)
- `game.js` — seluruh logika game (karier, lead, event, ekonomi)

## Lisensi

Proyek pribadi untuk hiburan. Nama brand di game adalah fiksi.

# urBANtul — Katalog Parfum & Dashboard Analisa Urban Perfume Point Bantul

Website katalog parfum sekaligus purwarupa **Dashboard Kepala Toko & Analisa Penjualan** untuk toko **urBANtul**, cabang Bantul dari **Urban Perfume Point**.
Dibuat dengan HTML, CSS, dan JavaScript murni (tanpa framework dan tanpa proses build).

> **Catatan:** ini proyek portofolio pribadi, **bukan situs resmi** Urban Perfume Point.
> Nama, alamat, dan informasi cabang diambil dari sumber publik untuk keperluan demo.
> **Privasi Data:** seluruh data transaksi penjualan yang ditampilkan pada Dashboard (Desember 2026) adalah **data simulasi (*dummy*)** yang di-generate secara acak untuk keperluan demonstrasi aplikasi, **bukan data asli perusahaan/toko**.

## Fitur

### Katalog & Halaman Publik
- **Kelas Aroma** (`aroma-notes.html`): 17 kategori aroma. Klik satu kategori untuk membuka popup berisi aroma-aroma di kategori itu (grid, urut dari yang paling relevan, ada kotak cari). Kotak Kelas Aroma di beranda ikut membuka popup yang sama.
- **Aroma Karakter dan Aroma Inspired**: dua kelas parfum dengan harga dan kualitas berbeda. Klik aroma untuk melihat gambar dan notes (Top, Middle, Base).
- **Pencarian di header**: mencari di semua aroma (nama, kelas aroma, dan notes), hasilnya bisa dipilih dengan mouse atau keyboard dan langsung membuka detail aroma.
- **Halaman promo**: Booster, Flash Sale, New Arrival, Timteng-Eropa, dan Parfum Malam.
- **Best Seller** cewek dan cowok.
- **Lokasi & Kontak**: peta, kontak, dan jam operasional dengan status *Buka/Tutup* yang dihitung otomatis (zona waktu WIB).
- **Tentang Kami** dan **Urban Perfume Point** (daftar cabang).
- **Layout bersama** (`layout.js`): sidebar, header, dan footer ditulis sekali, dipasang otomatis di semua halaman.

### Dashboard Kepala Toko & Analisa Penjualan (`dashboard.html`)
- **Rekap Pendapatan & Shift** (`dashboard-revenue.js`): grafik interaktif (Chart.js) dan tabel harian per shift (**Pagi 08–13**, **Siang 13–18**, **Malam 18–23+**) lengkap dengan target harian/bulanan, persentase capaian, serta filter kategori (**Total Pendapatan, Booster/BO, Parfum Malam/PM, Flash Sale/FS, New Arrival/NA, dan Timteng & Eropa/TE**).
- **Pencapaian Konsultan & Target Detail**: klasemen poin berbobot, progress bar target volume (ml) & nota, serta aturan target custom per individu atau seragam.
- **Katalog Promo & Input Parfum Baru**: penambahan parfum baru (otomatis berstatus NA hingga akhir bulan berikutnya) serta pengelolaan daftar FS, TE, dan NA yang tersimpan di `localStorage`.
- **Manajemen Tim, Riwayat Transaksi & Stok Botol**: pengaturan peran staf, ekspor laporan ke CSV, serta kontrol stok fisik botol.

## Ngecek data dan gambar sebelum upload

Ada alat bantu kecil di `tools/cek-proyek.js` (butuh Node.js). Jalanin dari folder proyek:

```bash
node tools/cek-proyek.js

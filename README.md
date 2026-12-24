# urBANtul — Katalog Parfum Urban Perfume Point Bantul

Website katalog parfum untuk toko **urBANtul**, cabang Bantul dari **Urban Perfume Point**.
Dibuat dengan HTML, CSS, dan JavaScript murni (tanpa framework dan tanpa proses build).

> **Catatan:** ini proyek portofolio pribadi, **bukan situs resmi** Urban Perfume Point.
> Nama, alamat, dan informasi cabang diambil dari sumber publik untuk keperluan demo.

## Fitur

- **Kelas Aroma** (`aroma-notes.html`): 17 kategori aroma. Klik satu kategori untuk membuka popup berisi aroma-aroma di kategori itu (grid, urut dari yang paling relevan, ada kotak cari). Kotak Kelas Aroma di beranda ikut membuka popup yang sama.
- **Aroma Karakter dan Aroma Inspired**: dua kelas parfum dengan harga dan kualitas berbeda. Klik aroma untuk melihat gambar dan notes (Top, Middle, Base).
- **Pencarian di header**: mencari di semua aroma (nama, kelas aroma, dan notes), hasilnya bisa dipilih dengan mouse atau keyboard dan langsung membuka detail aroma.
- **Halaman promo**: Booster, Flash Sale, New Arrival, Timteng-Eropa, dan Parfum Malam.
- **Best Seller** cewek dan cowok.
- **Lokasi & Kontak**: peta, kontak, dan jam operasional dengan status *Buka/Tutup* yang dihitung otomatis (zona waktu WIB).
- **Tentang Kami** dan **Urban Perfume Point** (daftar cabang).
- **Layout bersama** (`layout.js`): sidebar, header, dan footer ditulis sekali, dipasang otomatis di semua halaman.

## Ngecek data dan gambar sebelum upload

Ada alat bantu kecil di `tools/cek-proyek.js` (butuh Node.js). Jalanin dari folder proyek:

```
node tools/cek-proyek.js
```

Alat ini ngecek nomor aroma yang kembar atau loncat, nomor di halaman promo yang nggak ada di data,
note yang belum punya kelas aroma, dan file gambar yang hilang atau **beda huruf besar/kecil**
(aman di Windows tapi rusak di GitHub Pages).

## Cara menjalankan

Tidak perlu instalasi. Buka `index.html` di browser, atau gunakan ekstensi *Live Server* di VS Code.

## Struktur folder

```
index.html, aroma-*.html, ...   halaman-halaman situs
layout.js                       sidebar, header, footer (satu tempat untuk semua halaman)
script.js                       sidebar, popup detail aroma, pencarian header, best seller
aromaClassifier.js              klasifikasi aroma ke kelas + logika halaman promo
style.css, *-style.css          gaya umum dan gaya per halaman
template-halaman.html           kerangka untuk membuat halaman baru
data/
  aromas_data.js                data aroma Karakter, Inspired, dan best seller beranda
  best_sellers_list.js          daftar best seller untuk halaman Best Seller
assets/                         gambar (aroma, ikon kelas, best seller, about-us, dll.)
```

## Cara kerja singkat

**Data aroma** ada di `data/aromas_data.js`. Setiap aroma berisi nomor, nama besar, nama kecil, dan notes:

```js
{ no: 4, namaBesar: "Full Moon", namaKecil: "Anna Sui Dream",
  topNote: "Nektarin, Jeruk Mandarin, Jeruk Pahit, Bergamot",
  middleNote: "...", baseNote: "Vanila Tahiti, Musk, Pala, ..." }
```

**Klasifikasi aroma.** Setiap note dipetakan ke satu kelas lewat kamus `noteCategoryMap` di `aromaClassifier.js`
(daftar note-nya mengacu pada pengelompokan Fragrantica, diterjemahkan ke Bahasa Indonesia).
Kelas sebuah aroma ditentukan dari jumlah note per kelas; note yang sama dihitung sekali per aroma.
Mengubah kelas sebuah note cukup dengan mengedit satu baris di kamus itu.

**Halaman promo** (Booster, Flash Sale, New Arrival, Timteng-Eropa, Parfum Malam) berupa daftar nomor aroma di
`aromaClassifier.js`; kartunya dibuat otomatis dari data. Menambah aroma ke promo = menambah satu baris.

**Halaman baru:** salin `template-halaman.html`, ubah isinya. Menu sidebar diatur di bagian `MENU` pada `layout.js`.

## Sumber dan catatan

- Notes aroma bersumber dari Fragrantica dan sudah diterjemahkan ke Bahasa Indonesia.
- Foto dan ulasan pelanggan di halaman Tentang Kami berasal dari toko dan ulasan Google Maps; ganti dengan dokumentasi sendiri sebelum dipublikasikan.

## Tangkapan layar

_Tambahkan tangkapan layar di sini (beranda, Kelas Aroma, popup, Lokasi & Kontak)._

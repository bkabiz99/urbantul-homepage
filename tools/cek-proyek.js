// =====================================================================================
// cek-proyek.js - alat bantu buat ngecek data dan gambar proyek, sebelum di-upload.
//
// Cara pakai (buka terminal di folder proyek, butuh Node.js):
//     node tools/cek-proyek.js
//
// Yang dicek:
//   1. Data aroma: nomor kembar, nomor yang loncat, nama atau notes yang kosong.
//   2. Daftar nomor di halaman promo (Booster, Flash Sale, New Arrival, Timteng-Eropa,
//      Parfum Malam): ada nomor yang nggak ketemu di data atau nggak?
//   3. Notes yang belum ada di kamus noteCategoryMap (jadi belum punya kelas aroma).
//   4. File gambar di folder assets/: ada atau nggak, dan huruf besar/kecil namanya
//      sama persis atau nggak. Ini penting: Windows nggak peduli huruf besar/kecil,
//      tapi GitHub Pages peduli. "Foto.JPG" bisa muncul di laptop tapi rusak di internet.
//
// Hasilnya: [OK] aman, [!] perlu dilihat, [X] pasti ada yang salah.
// =====================================================================================
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
let jumlahError = 0;
let jumlahPeringatan = 0;

const ok = (teks) => console.log('  [OK] ' + teks);
const info = (teks) => console.log('  [i]  ' + teks);
const peringatan = (teks) => { jumlahPeringatan++; console.log('  [!]  ' + teks); };
const salah = (teks) => { jumlahError++; console.log('  [X]  ' + teks); };
const judul = (teks) => console.log('\n' + teks + '\n' + '-'.repeat(teks.length));

// Ringkas daftar angka jadi rentang: [150,151,152,155] -> "150-152, 155"
function ringkasAngka(daftar) {
    const urut = [...new Set(daftar)].sort((a, b) => a - b);
    const hasil = [];
    for (let i = 0; i < urut.length; i++) {
        let j = i;
        while (j + 1 < urut.length && urut[j + 1] === urut[j] + 1) j++;
        hasil.push(j > i ? `${urut[i]}-${urut[j]}` : `${urut[i]}`);
        i = j;
    }
    return hasil.join(', ');
}

// ---------- Muat data dan kode classifier ke "ruang tertutup" (tanpa browser) ----------
function baca(relatif) {
    const lokasi = path.join(root, relatif);
    if (!fs.existsSync(lokasi)) { salah(`File ${relatif} nggak ketemu di ${root}`); return ''; }
    return fs.readFileSync(lokasi, 'utf8');
}

const kode = [
    baca('data/aromas_data.js'),
    baca('data/best_sellers_list.js'),
    baca('aromaClassifier.js'),
    `
    this.hasil = {
        karakter: typeof karakterAromas !== 'undefined' ? karakterAromas : [],
        inspired: typeof inspiredAromas !== 'undefined' ? inspiredAromas : [],
        bestSellersBeranda: typeof bestSellers !== 'undefined' ? bestSellers : [],
        bestCewek: typeof bestSellerCewek !== 'undefined' ? bestSellerCewek : [],
        bestCowok: typeof bestSellerCowok !== 'undefined' ? bestSellerCowok : [],
        booster: typeof boosterAromaNos !== 'undefined' ? boosterAromaNos : [],
        naKarakter: typeof naKarakterNos !== 'undefined' ? naKarakterNos : [],
        naInspired: typeof naInspiredNos !== 'undefined' ? naInspiredNos : [],
        fsKarakter: typeof flashSaleKarakterNos !== 'undefined' ? flashSaleKarakterNos : [],
        fsInspired: typeof flashSaleInspiredNos !== 'undefined' ? flashSaleInspiredNos : [],
        timteng: typeof timtengEropaItems !== 'undefined' ? timtengEropaItems : [],
        malam: typeof parfumMalamItems !== 'undefined' ? parfumMalamItems : [],
        splitNotes: typeof splitNotes !== 'undefined' ? splitNotes : null,
        kamus: typeof noteCategoryMap !== 'undefined' ? noteCategoryMap : {},
        klasifikasi: typeof classifyNoteToken !== 'undefined' ? classifyNoteToken : null
    };
    `
].join('\n;\n');

const ruang = { console: { log() {}, warn() {}, error() {} }, document: { addEventListener() {}, getElementById() { return null; } }, window: { location: { pathname: '' } } };
vm.createContext(ruang);
try {
    vm.runInContext(kode, ruang);
} catch (e) {
    console.log('Gagal membaca file data/kode: ' + e.message);
    process.exit(1);
}
const d = ruang.hasil;

console.log('Mengecek proyek di: ' + root);

// ---------- 1. Data aroma ----------
judul('1. Data aroma (data/aromas_data.js)');
[['Karakter', d.karakter], ['Inspired', d.inspired]].forEach(([nama, daftar]) => {
    const nomor = daftar.map(a => a.no);
    const kembar = nomor.filter((n, i) => nomor.indexOf(n) !== i);
    if (kembar.length) salah(`${nama}: nomor kembar -> ${[...new Set(kembar)].join(', ')}`);
    else ok(`${nama}: ${daftar.length} aroma, nggak ada nomor kembar`);

    const maks = Math.max(...nomor);
    const loncat = [];
    for (let n = 1; n <= maks; n++) if (!nomor.includes(n)) loncat.push(n);
    if (loncat.length) peringatan(`${nama}: nomor yang loncat (kosong) -> ${ringkasAngka(loncat)}`);

    const tanpaNama = daftar.filter(a => !a.namaBesar || !a.namaKecil).map(a => a.no);
    if (tanpaNama.length) peringatan(`${nama}: nomor ${ringkasAngka(tanpaNama)} belum lengkap namaBesar/namaKecil-nya`);

    const tanpaNotes = daftar.filter(a => !a.topNote && !a.middleNote && !a.baseNote).map(a => a.no);
    if (tanpaNotes.length) info(`${nama}: ${tanpaNotes.length} aroma belum ada notes-nya sama sekali (nomor ${ringkasAngka(tanpaNotes)})`);
});

// ---------- 2. Daftar nomor di halaman promo ----------
judul('2. Daftar nomor di halaman promo');
const adaDi = (daftar, no) => daftar.some(a => a.no === no);
function cekDaftar(label, sumberNama, daftarData, nomorList) {
    const hilang = nomorList.filter(no => !adaDi(daftarData, no));
    const kembar = nomorList.filter((n, i) => nomorList.indexOf(n) !== i);
    if (hilang.length) salah(`${label}: nomor ${hilang.join(', ')} nggak ada di data ${sumberNama}`);
    else ok(`${label}: ${nomorList.length} nomor, semuanya ada di data ${sumberNama}`);
    if (kembar.length) peringatan(`${label}: nomor kembar di daftar -> ${[...new Set(kembar)].join(', ')}`);
}
cekDaftar('Booster', 'Karakter', d.karakter, d.booster);
cekDaftar('New Arrival (Karakter)', 'Karakter', d.karakter, d.naKarakter);
cekDaftar('New Arrival (Inspired)', 'Inspired', d.inspired, d.naInspired);
cekDaftar('Flash Sale (Karakter)', 'Karakter', d.karakter, d.fsKarakter);
cekDaftar('Flash Sale (Inspired)', 'Inspired', d.inspired, d.fsInspired);
cekDaftar('Timteng-Eropa (Karakter)', 'Karakter', d.karakter, d.timteng.filter(i => i.type === 'Karakter' && i.no !== undefined).map(i => i.no));
cekDaftar('Timteng-Eropa (Inspired)', 'Inspired', d.inspired, d.timteng.filter(i => i.type === 'Inspired' && i.no !== undefined).map(i => i.no));
cekDaftar('Parfum Malam', 'Inspired', d.inspired, d.malam.map(i => i.no));
const timtengTanpaData = d.timteng.filter(i => i.no === undefined).map(i => i.nama);
if (timtengTanpaData.length) info(`Timteng-Eropa: ${timtengTanpaData.length} item tampil tanpa data (cuma nama): ${timtengTanpaData.join(', ')}`);

// ---------- 3. Notes yang belum ada di kamus ----------
judul('3. Notes yang belum ada di kamus (noteCategoryMap)');
if (!d.splitNotes || !d.klasifikasi) {
    peringatan('Fungsi splitNotes / classifyNoteToken nggak ketemu, bagian ini dilewati');
} else {
    const hitung = {};
    const pemakai = {};
    [...d.karakter.map(a => ['K', a]), ...d.inspired.map(a => ['I', a])].forEach(([jenis, a]) => {
        [a.topNote, a.middleNote, a.baseNote].forEach(teks => {
            d.splitNotes(teks).forEach(tok => {
                if (Object.prototype.hasOwnProperty.call(d.kamus, tok)) return;
                hitung[tok] = (hitung[tok] || 0) + 1;
                (pemakai[tok] = pemakai[tok] || []).push(jenis + a.no);
            });
        });
    });
    const belumAda = Object.keys(hitung);
    const tanpaKelas = belumAda.filter(t => !d.klasifikasi(t));
    const lewatCadangan = belumAda.filter(t => d.klasifikasi(t));
    if (tanpaKelas.length) {
        peringatan(`${tanpaKelas.length} note belum punya kelas sama sekali (tambahin ke noteCategoryMap):`);
        tanpaKelas.slice(0, 25).forEach(t => console.log(`         - "${t}" (dipakai di ${pemakai[t].slice(0, 4).join(', ')})`));
    } else {
        ok('Semua note sudah punya kelas');
    }
    if (lewatCadangan.length) info(`${lewatCadangan.length} note belum ada di kamus tapi kebantu daftar kata kunci cadangan (misal: ${lewatCadangan.slice(0, 5).map(t => '"' + t + '"').join(', ')})`);
}

// ---------- 4. File gambar ----------
judul('4. File gambar di folder assets/');
const cacheFolder = {};
function isiFolder(relatif) {
    if (!(relatif in cacheFolder)) {
        const lokasi = path.join(root, relatif);
        cacheFolder[relatif] = fs.existsSync(lokasi) ? fs.readdirSync(lokasi) : null;
    }
    return cacheFolder[relatif];
}

// Cek satu file. Mengembalikan 'ada', 'beda-huruf', atau 'hilang'.
function cekFile(relatifPath) {
    const folder = path.posix.dirname(relatifPath.replace(/\\/g, '/'));
    const nama = path.posix.basename(relatifPath);
    const isi = isiFolder(folder);
    if (isi === null) return { status: 'folder-hilang', folder };
    if (isi.includes(nama)) return { status: 'ada' };
    const mirip = isi.find(f => f.toLowerCase() === nama.toLowerCase());
    return mirip ? { status: 'beda-huruf', mirip, nama } : { status: 'hilang' };
}

// Cek sekumpulan file sekaligus lalu laporkan
function cekKelompok(label, daftarPath, tampilkanNomor) {
    const hilang = [], bedaHuruf = [], folderHilang = new Set();
    let jumlahAda = 0;
    daftarPath.forEach(item => {
        const hasil = cekFile(item.path);
        if (hasil.status === 'ada') jumlahAda++;
        else if (hasil.status === 'beda-huruf') bedaHuruf.push({ ...item, mirip: hasil.mirip });
        else if (hasil.status === 'folder-hilang') folderHilang.add(hasil.folder);
        else hilang.push(item);
    });
    if (folderHilang.size) { peringatan(`${label}: folder ${[...folderHilang].join(', ')} nggak ketemu, jadi dilewati`); return; }
    if (bedaHuruf.length) {
        salah(`${label}: ${bedaHuruf.length} file beda huruf besar/kecil (bakal rusak di GitHub Pages):`);
        bedaHuruf.slice(0, 15).forEach(b => console.log(`         - dicari "${path.posix.basename(b.path)}" tapi adanya "${b.mirip}"`));
    }
    if (hilang.length) {
        const teks = tampilkanNomor ? `nomor ${ringkasAngka(hilang.map(h => h.no))}` : hilang.slice(0, 12).map(h => '"' + path.posix.basename(h.path) + '"').join(', ');
        peringatan(`${label}: ${hilang.length} gambar belum ada -> ${teks}`);
    }
    if (!bedaHuruf.length && !hilang.length) ok(`${label}: ${jumlahAda} gambar lengkap`);
    else if (jumlahAda) info(`${label}: ${jumlahAda} gambar sudah aman`);
}

cekKelompok('Aroma Karakter (assets/aromaKarakter)', d.karakter.map(a => ({ no: a.no, path: `assets/aromaKarakter/${a.no}.jpg` })), true);
cekKelompok('Aroma Inspired (assets/aromaInspired)', d.inspired.map(a => ({ no: a.no, path: `assets/aromaInspired/${a.no}.jpg` })), true);
cekKelompok('Best seller halaman Best Seller', [
    ...d.bestCewek.filter(b => b.gambar).map(b => ({ path: `assets/best-sellers/cewek/${b.gambar}.jpg` })),
    ...d.bestCowok.filter(b => b.gambar).map(b => ({ path: `assets/best-sellers/cowok/${b.gambar}.jpg` }))
], false);
cekKelompok('Best seller di beranda (data bestSellers)', d.bestSellersBeranda.filter(b => b.image).map(b => ({ path: b.image })), false);
cekKelompok('Foto Tentang Kami (assets/about-us)', ['toko-depan.jpg', 'tim-dan-pelanggan.jpg', 'coba-aroma.jpg', 'produk-merchandise.jpg'].map(n => ({ path: 'assets/about-us/' + n })), false);
cekKelompok('Peta cabang (assets/urban-perfume-point)', [{ path: 'assets/urban-perfume-point/peta-cabang.png' }], false);

// ---------- Ringkasan ----------
console.log('\n=====================================================');
if (jumlahError === 0 && jumlahPeringatan === 0) console.log('Semua aman. Siap di-upload!');
else console.log(`Selesai: ${jumlahError} masalah pasti, ${jumlahPeringatan} hal yang perlu dilihat.`);
console.log('=====================================================');
process.exit(jumlahError > 0 ? 1 : 0);

// Function to shuffle an array (Fisher-Yates algorithm)
function shuffleArray(array) {
    const newArray = [...array]; // Create a shallow copy to avoid modifying original array directly
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]]; // Swap elements
    }
    return newArray;
}

// Fungsi untuk menampilkan aroma (digunakan untuk Karakter, Inspired, dan Best Seller di halaman utama/lain)
// CATATAN: Fungsi ini TIDAK akan digunakan untuk tampilan 'aroma-karakter.html' dan 'aroma-inspired.html' karena menggunakan pop-up
function displayAromas(aromas, containerId, nameProperty = 'namaBesar', limit = Infinity) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = '';

    const aromasToDisplay = aromas.slice(0, limit);

    const imagePathPrefixInspired = 'assets/aromaInspired/';
    const imagePathPrefixKarakter = 'assets/aromaKarakter/';
    const imagePathPrefixBestSeller = 'assets/best-sellers/';

    aromasToDisplay.forEach(aroma => {
        const aromaCard = document.createElement('div');

        aromaCard.classList.add(containerId.includes('bestSellerGrid') ? 'product-card' : 'aroma-card');

        const aromaImageContainer = document.createElement('div');
        let imageUrl;

        if (containerId.includes('bestSellerGrid')) {
            aromaImageContainer.classList.add('product-image');
            imageUrl = aroma.image ? aroma.image : `${imagePathPrefixBestSeller}${aroma.no}.jpg`;
        } else {
            aromaImageContainer.classList.add('aroma-icon');
            if (containerId.includes('inspiredAromaGrid')) {
                imageUrl = `${imagePathPrefixInspired}${aroma.no}.jpg`;
            } else if (containerId.includes('karakterAromaGrid')) {
                // Untuk halaman utama, gunakan imagePathPrefixKarakter
                imageUrl = `${imagePathPrefixKarakter}${aroma.no}.jpg`;
            } else {
                imageUrl = 'assets/images/placeholder.jpg';
            }
        }

        aromaImageContainer.style.backgroundImage = `url('${imageUrl}')`;
        aromaImageContainer.style.backgroundSize = 'cover';
        aromaImageContainer.style.backgroundPosition = 'center';

        const aromaName = document.createElement('p');
        aromaName.classList.add(containerId.includes('bestSellerGrid') ? 'product-name' : 'aroma-name');
        aromaName.textContent = aroma[nameProperty];

        aromaCard.appendChild(aromaImageContainer);
        aromaCard.appendChild(aromaName);
        container.appendChild(aromaCard);
    });
}

// =====================================================================================
// PENCARIAN AROMA (kolom search di header)
// Mencari di SEMUA aroma (Karakter + Inspired). Yang dicocokkan: nama besar, nama kecil,
// kelas aroma (label seperti di kartu), dan notes. Yang ditampilkan di hasil: nama besar.
// =====================================================================================

// Menyeragamkan teks supaya pencarian tidak sensitif huruf besar/kecil dan tanda baca.
function normalizeSearchText(text) {
    return String(text || '')
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')   // buang aksen (é -> e)
        .replace(/[-_./()]/g, ' ')                           // tanda baca umum dianggap spasi
        .replace(/\s+/g, ' ')
        .trim();
}

let searchIndex = null;

// Membuat daftar yang siap dicari (hanya dibuat sekali, saat pertama kali dipakai).
function buildSearchIndex() {
    const index = [];
    const sumber = [
        { type: 'karakter', list: (typeof karakterAromas !== 'undefined' ? karakterAromas : []) },
        { type: 'inspired', list: (typeof inspiredAromas !== 'undefined' ? inspiredAromas : []) }
    ];

    sumber.forEach(({ type, list }) => {
        list.forEach(aroma => {
            // Kelas aroma sama seperti yang tampil di kartu (2 kategori dominan)
            let kelasLabels = [];
            if (typeof getDominantCategoriesFromNotes === 'function') {
                kelasLabels = getDominantCategoriesFromNotes(aroma).map(cat =>
                    (typeof categoryDisplayMap !== 'undefined' && categoryDisplayMap[cat]) || cat);
            }
            index.push({
                type: type,
                aroma: aroma,
                namaBesar: normalizeSearchText(aroma.namaBesar),
                namaKecil: normalizeSearchText(aroma.namaKecil),
                kelas: normalizeSearchText(kelasLabels.join(' ')),
                notes: normalizeSearchText([aroma.topNote, aroma.middleNote, aroma.baseNote].filter(Boolean).join(' ')),
                kelasLabels: kelasLabels
            });
        });
    });
    return index;
}

// Nilai kecocokan satu kata pada satu bidang (0 = tidak cocok). Awal kata dinilai lebih tinggi.
function scoreField(fieldText, word, kataAwal, kataTengah, kataDalam) {
    if (!fieldText) return 0;
    if (fieldText.startsWith(word)) return kataAwal;
    if (fieldText.includes(' ' + word)) return kataTengah;
    if (fieldText.includes(word)) return kataDalam;
    return 0;
}

// Menjalankan pencarian. Mengembalikan daftar hasil terurut: [{ entry, score, via }]
function runSearch(query) {
    const q = normalizeSearchText(query);
    if (q.length < 2) return [];
    if (!searchIndex) searchIndex = buildSearchIndex();

    const words = q.split(' ');
    const results = [];

    searchIndex.forEach(entry => {
        let total = 0;
        let gagal = false;
        // Jumlah nilai tiap bidang, untuk mengetahui bidang mana yang paling menentukan kecocokan
        const perBidang = { nama: 0, namaKecil: 0, kelas: 0, notes: 0 };

        for (const word of words) {
            const sNamaBesar = scoreField(entry.namaBesar, word, 100, 90, 70);
            const sNamaKecil = scoreField(entry.namaKecil, word, 80, 70, 50);
            const sKelas = scoreField(entry.kelas, word, 40, 40, 30);
            const sNotes = scoreField(entry.notes, word, 20, 20, 15);
            const terbaik = Math.max(sNamaBesar, sNamaKecil, sKelas, sNotes);
            if (terbaik === 0) { gagal = true; break; }
            total += terbaik;
            perBidang.nama += sNamaBesar;
            perBidang.namaKecil += sNamaKecil;
            perBidang.kelas += sKelas;
            perBidang.notes += sNotes;
        }
        if (gagal) return;
        if (words.length > 1 && entry.namaBesar.includes(q)) total += 50; // frasa utuh ada di nama
        if (words.length > 1 && entry.namaKecil.includes(q)) total += 30; // frasa utuh ada di nama kecil
        if (words.length > 1 && entry.notes.includes(q)) total += 40;     // frasa utuh ada di notes (misal "kayu manis")

        // Bidang penentu (urutan prioritas kalau sama: nama, nama kecil, kelas, notes)
        let via = 'nama';
        ['namaKecil', 'kelas', 'notes'].forEach(bidang => {
            if (perBidang[bidang] > perBidang[via]) via = bidang;
        });
        results.push({ entry: entry, score: total, via: via });
    });

    results.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return (a.entry.aroma.namaBesar || '').toLowerCase().localeCompare((b.entry.aroma.namaBesar || '').toLowerCase());
    });
    return results;
}

// Membaca "#aroma-12" di alamat halaman lalu mengembalikan nomor aromanya (atau null).
function getAromaNoFromHash() {
    const match = /^#aroma-(\d+)$/.exec(window.location.hash || '');
    return match ? parseInt(match[1], 10) : null;
}

// Menampilkan daftar best seller (lingkaran produk, 4 per baris) di best-sellers.html.
// Data diambil dari data/best_sellers_list.js.
function renderBestSellerList(containerId, list, genderFolder) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(list)) return;

    container.innerHTML = '';
    for (let i = 0; i < list.length; i += 4) {
        const row = document.createElement('div');
        row.className = 'product-grid-row';

        list.slice(i, i + 4).forEach(item => {
            const card = document.createElement('div');
            card.className = 'product-circle-card';

            const circle = document.createElement('div');
            circle.className = 'product-circle';
            if (item.gambar) {
                circle.style.backgroundImage = `url('assets/best-sellers/${genderFolder}${item.gambar}.jpg')`;
                circle.style.backgroundSize = 'contain';
                circle.style.backgroundPosition = 'center';
                circle.style.backgroundRepeat = 'no-repeat';
                circle.style.backgroundColor = 'white';
                circle.style.overflow = 'hidden';
            }

            const name = document.createElement('p');
            name.className = 'product-name';
            name.textContent = item.nama;

            card.appendChild(circle);
            card.appendChild(name);
            row.appendChild(card);
        });
        container.appendChild(row);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Logika Sidebar
    const hamburger = document.querySelector('.hamburger-menu-icon');
    const sidebar = document.querySelector('.sidebar-menu');
    const closeSidebarButton = document.querySelector('.close-sidebar-button');
    const menuOverlay = document.querySelector('.menu-overlay');

    if (hamburger && sidebar && closeSidebarButton && menuOverlay) {
        hamburger.addEventListener('click', () => {
            sidebar.classList.add('open');
            menuOverlay.classList.add('active');
        });

        closeSidebarButton.addEventListener('click', () => {
            sidebar.classList.remove('open');
            menuOverlay.classList.remove('active');
        });

        menuOverlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            menuOverlay.classList.remove('active');
        });
    }

    // --- Aroma Detail Pop-up Logic ---
    const karakterAromaGridFull = document.getElementById('karakterAromaGridFull');
    const aromaDetailModal = document.getElementById('aromaDetailModal');
    const closeModalButton = document.querySelector('.close-modal-button');

    const modalAromaImage = document.getElementById('modalAromaImage');
    const modalNamaBesar = document.getElementById('modalNamaBesar');
    const modalNamaKecil = document.getElementById('modalNamaKecil');
    const modalTopNote = document.getElementById('modalTopNote');
    const modalMiddleNote = document.getElementById('modalMiddleNote');
    const modalBaseNote = document.getElementById('modalBaseNote');

    // Function to open the modal and populate with data
    function openAromaModal(aroma, imagePathPrefix) { // Tambahkan parameter imagePathPrefix
        if (!aroma) return;

        // Gunakan imagePathPrefix yang diberikan untuk sumber gambar modal
        modalAromaImage.src = `${imagePathPrefix}${aroma.no}.jpg`;
        modalAromaImage.alt = aroma.namaBesar;
        modalNamaBesar.textContent = aroma.namaBesar;
        modalNamaKecil.textContent = aroma.namaKecil;
        modalTopNote.textContent = aroma.topNote || 'N/A';
        modalMiddleNote.textContent = aroma.middleNote || 'N/A';
        modalBaseNote.textContent = aroma.baseNote || 'N/A';

        aromaDetailModal.style.display = 'flex'; // Use flex to center
        document.body.style.overflow = 'hidden'; // Prevent scrolling body when modal is open
    }

    // Function to close the modal
    function closeAromaModal() {
        aromaDetailModal.style.display = 'none';
        document.body.style.overflow = ''; // Restore body scrolling
    }

    // Function to render aroma cards specifically for aroma-karakter.html with click handlers
    function renderKarakterAromaCardsWithPopup() {
        if (!karakterAromas || karakterAromas.length === 0) {
            if (karakterAromaGridFull) {
                karakterAromaGridFull.innerHTML = '<p>Tidak ada data aroma karakter yang tersedia.</p>';
            }
            return;
        }

        // Urutkan aroma Karakter secara abjad berdasarkan namaBesar
        const sortedKarakter = [...karakterAromas].sort((a, b) => {
            const nameA = a.namaBesar.toLowerCase();
            const nameB = b.namaBesar.toLowerCase();
            if (nameA < nameB) return -1;
            if (nameA > nameB) return 1;
            return 0;
        });

        if (karakterAromaGridFull) { // Pastikan elemen ada sebelum diisi
            karakterAromaGridFull.innerHTML = '';
            sortedKarakter.forEach(aroma => {
                const aromaCard = document.createElement('div');
                aromaCard.classList.add('aroma-card');
                aromaCard.dataset.aromaNo = aroma.no; // Store the aroma's 'no' for easy lookup

                const imagePath = `assets/aromaKarakter/${aroma.no}.jpg`; // Assumes .jpg extension based on 'no'

                aromaCard.innerHTML = `
                    <div class="aroma-icon" style="background-image: url('${imagePath}');"></div>
                    <p class="aroma-name">${aroma.namaBesar}</p>
                `;
                karakterAromaGridFull.appendChild(aromaCard);
            });

            // Event listener untuk klik pada kartu aroma Karakter
            karakterAromaGridFull.addEventListener('click', (event) => {
                const clickedCard = event.target.closest('.aroma-card');
                if (clickedCard) {
                    const aromaNo = parseInt(clickedCard.dataset.aromaNo);
                    const selectedAroma = karakterAromas.find(aroma => aroma.no === aromaNo);
                    if (selectedAroma) {
                        openAromaModal(selectedAroma, 'assets/aromaKarakter/'); // Panggil dengan prefix gambar yang benar
                    }
                }
            });
        }
    }

    // NEW: Function to render aroma cards specifically for aroma-inspired.html with click handlers
    function renderInspiredAromaCardsWithPopup() {
        const inspiredAromaGridFull = document.getElementById('inspiredAromaGridFull');
        if (!inspiredAromaGridFull || !inspiredAromas || inspiredAromas.length === 0) {
            if (inspiredAromaGridFull) {
                inspiredAromaGridFull.innerHTML = '<p>Tidak ada data aroma inspired yang tersedia.</p>';
            }
            return;
        }

        // Urutkan aroma Inspired secara abjad berdasarkan namaKecil
        const sortedInspired = [...inspiredAromas].sort((a, b) => {
            const nameA = a.namaKecil.toLowerCase();
            const nameB = b.namaKecil.toLowerCase();
            if (nameA < nameB) return -1;
            if (nameA > nameB) return 1;
            return 0;
        });

        inspiredAromaGridFull.innerHTML = ''; // Clear existing content

        sortedInspired.forEach(aroma => {
            const aromaCard = document.createElement('div');
            aromaCard.classList.add('aroma-card');
            aromaCard.dataset.aromaNo = aroma.no; // Store the aroma's 'no' for easy lookup

            // Menggunakan imagePathPrefixInspired untuk gambar pop-up
            const imagePath = `assets/aromaInspired/${aroma.no}.jpg`; // Asumsi .jpg

            aromaCard.innerHTML = `
                <div class="aroma-icon" style="background-image: url('${imagePath}');"></div>
                <p class="aroma-name">${aroma.namaKecil}</p>
            `;
            inspiredAromaGridFull.appendChild(aromaCard);
        });

        // Tambahkan event listener ke grid agar mendeteksi klik pada kartu aroma
        // Event listener ini diletakkan setelah semua kartu ditambahkan ke DOM
        inspiredAromaGridFull.addEventListener('click', (event) => {
            const clickedCard = event.target.closest('.aroma-card');
            if (clickedCard) {
                const aromaNo = parseInt(clickedCard.dataset.aromaNo);
                // Cari data aroma menggunakan properti 'no' dari array inspiredAromas
                const selectedAroma = inspiredAromas.find(aroma => aroma.no === aromaNo);
                if (selectedAroma) {
                    openAromaModal(selectedAroma, 'assets/aromaInspired/'); // Panggil dengan prefix gambar yang benar
                }
            }
        });
    }

    // Event listeners for closing the modal
    if (closeModalButton) {
        closeModalButton.addEventListener('click', closeAromaModal);
    }
    if (aromaDetailModal) {
        aromaDetailModal.addEventListener('click', (event) => {
            // Close if click outside the modal content
            if (event.target === aromaDetailModal) {
                closeAromaModal();
            }
        });
    }


    // --- Kotak pencarian di header ---
    function setupHeaderSearch() {
        const input = document.querySelector('.search-input');
        const button = document.querySelector('.search-button');
        const section = document.querySelector('.search-section');
        if (!input || !section) return;

        // Gaya khusus panel hasil (disuntikkan lewat JS supaya tidak perlu mengubah style.css)
        if (!document.getElementById('search-results-style')) {
            const style = document.createElement('style');
            style.id = 'search-results-style';
            style.textContent = `
                .search-section { position: relative; }
                .search-results { display: none; position: absolute; z-index: 1002; background: #FFFFFF; border-radius: 16px;
                    box-shadow: 0 8px 24px rgba(0,0,0,0.25); overflow-y: auto; max-height: min(60vh, 440px); padding: 6px; box-sizing: border-box; text-align: left; }
                .search-results.open { display: block; }
                .search-result-item { display: flex; align-items: center; gap: 10px; padding: 8px; border-radius: 12px; cursor: pointer; }
                .search-result-item:hover, .search-result-item.active { background: #FFF3E0; }
                .search-result-thumb { width: 44px; height: 44px; border-radius: 10px; background: #E0E0E0 center / cover no-repeat; flex: 0 0 auto; }
                .search-result-text { min-width: 0; }
                .search-result-title { font-weight: bold; color: #333; font-size: 0.95em; line-height: 1.25; }
                .search-result-sub { font-size: 0.8em; color: #7e7e7e; margin-top: 3px; }
                .search-badge { display: inline-block; padding: 1px 8px; border-radius: 10px; font-size: 0.85em; font-weight: bold; color: #FFFFFF; margin-right: 6px; }
                .search-badge.karakter { background: #ff9a15; }
                .search-badge.inspired { background: #8BC34A; }
                .search-empty, .search-more { padding: 12px; text-align: center; color: #7e7e7e; font-size: 0.85em; }
            `;
            document.head.appendChild(style);
        }

        const panel = document.createElement('div');
        panel.className = 'search-results';
        section.appendChild(panel);

        let currentResults = [];
        let activeIndex = -1;
        let debounceTimer = null;

        function closePanel() {
            panel.classList.remove('open');
            activeIndex = -1;
        }

        // Panel dibuat selebar kolom input dan menempel tepat di bawahnya
        function positionPanel() {
            panel.style.left = input.offsetLeft + 'px';
            panel.style.top = (input.offsetTop + input.offsetHeight + 6) + 'px';
            panel.style.width = input.offsetWidth + 'px';
        }

        function setActive(index) {
            const items = panel.querySelectorAll('.search-result-item');
            items.forEach(el => el.classList.remove('active'));
            activeIndex = index;
            if (items[index]) {
                items[index].classList.add('active');
                items[index].scrollIntoView({ block: 'nearest' });
            }
        }

        function imagePrefixFor(type) {
            return type === 'karakter' ? 'assets/aromaKarakter/' : 'assets/aromaInspired/';
        }

        function goToAroma(entry) {
            const isKarakter = entry.type === 'karakter';
            const targetPage = isKarakter ? 'aroma-karakter.html' : 'aroma-inspired.html';
            const hereFile = window.location.pathname.split('/').pop();
            closePanel();
            if (hereFile === targetPage && aromaDetailModal) {
                openAromaModal(entry.aroma, imagePrefixFor(entry.type)); // sudah di halaman yang sama: langsung buka popup
            } else {
                window.location.href = `${targetPage}#aroma-${entry.aroma.no}`;
            }
        }

        function renderResults() {
            const query = input.value;
            panel.innerHTML = '';
            if (normalizeSearchText(query).length < 2) { closePanel(); return; }

            currentResults = runSearch(query);
            positionPanel();

            if (currentResults.length === 0) {
                const empty = document.createElement('div');
                empty.className = 'search-empty';
                empty.textContent = `Tidak ada aroma yang cocok dengan "${query.trim()}".`;
                panel.appendChild(empty);
                panel.classList.add('open');
                return;
            }

            const MAX_TAMPIL = 8;
            currentResults.slice(0, MAX_TAMPIL).forEach(({ entry, via }, i) => {
                const item = document.createElement('div');
                item.className = 'search-result-item';

                const thumb = document.createElement('div');
                thumb.className = 'search-result-thumb';
                thumb.style.backgroundImage = `url('${imagePrefixFor(entry.type)}${entry.aroma.no}.jpg')`;

                const text = document.createElement('div');
                text.className = 'search-result-text';

                const title = document.createElement('div');
                title.className = 'search-result-title';
                title.textContent = entry.aroma.namaBesar; // yang ditampilkan: nama besar (Karakter maupun Inspired)

                const sub = document.createElement('div');
                sub.className = 'search-result-sub';
                const badge = document.createElement('span');
                badge.className = 'search-badge ' + entry.type;
                badge.textContent = entry.type === 'karakter' ? 'Karakter' : 'Inspired';
                sub.appendChild(badge);
                let subText = entry.kelasLabels.join(', ');
                if (via === 'namaKecil' && entry.aroma.namaKecil) subText = 'Cocok dengan: ' + entry.aroma.namaKecil;
                sub.appendChild(document.createTextNode(subText));

                text.appendChild(title);
                text.appendChild(sub);
                item.appendChild(thumb);
                item.appendChild(text);
                item.addEventListener('mousedown', (e) => e.preventDefault()); // jaga fokus tetap di kolom input
                item.addEventListener('click', () => goToAroma(entry));
                item.addEventListener('mouseenter', () => setActive(i));
                panel.appendChild(item);
            });

            if (currentResults.length > MAX_TAMPIL) {
                const more = document.createElement('div');
                more.className = 'search-more';
                more.textContent = `${currentResults.length} aroma cocok, ${MAX_TAMPIL} teratas ditampilkan. Ketik lebih spesifik untuk mempersempit.`;
                panel.appendChild(more);
            }
            panel.classList.add('open');
            setActive(-1);
        }

        input.addEventListener('input', () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(renderResults, 150);
        });
        input.addEventListener('focus', () => { if (input.value.trim().length >= 2) renderResults(); });
        input.addEventListener('keydown', (e) => {
            const total = Math.min(currentResults.length, 8);
            if (e.key === 'ArrowDown' && total) { e.preventDefault(); setActive((activeIndex + 1) % total); }
            else if (e.key === 'ArrowUp' && total) { e.preventDefault(); setActive((activeIndex - 1 + total) % total); }
            else if (e.key === 'Enter') {
                e.preventDefault();
                if (!panel.classList.contains('open')) renderResults();
                const pilih = currentResults[activeIndex >= 0 ? activeIndex : 0];
                if (pilih) goToAroma(pilih.entry);
            } else if (e.key === 'Escape') { closePanel(); }
        });
        if (button) {
            button.addEventListener('click', () => {
                if (!panel.classList.contains('open')) renderResults();
                const pilih = currentResults[activeIndex >= 0 ? activeIndex : 0];
                if (pilih && normalizeSearchText(input.value).length >= 2) goToAroma(pilih.entry);
                else input.focus();
            });
        }
        document.addEventListener('click', (e) => {
            if (!section.contains(e.target)) closePanel();
        });
        window.addEventListener('resize', () => { if (panel.classList.contains('open')) positionPanel(); });
    }

    setupHeaderSearch();

    // Membuka popup detail otomatis kalau alamat halaman berisi "#aroma-<nomor>" (dari hasil pencarian)
    function openAromaFromHash(dataList, imagePathPrefix) {
        const no = getAromaNoFromHash();
        if (no === null) return;
        const aroma = dataList.find(item => item.no === no);
        if (aroma) openAromaModal(aroma, imagePathPrefix);
    }

    // Logika menampilkan aroma di berbagai halaman
    const currentPage = window.location.pathname.split('/').pop();

    if (currentPage === 'index.html' || currentPage === '') { // Kalau di halaman utama
        // Tampilkan 12 aroma Karakter di index.html (diacak, tampilkan namaBesar)
        if (document.getElementById('karakterAromaGrid')) {
            const shuffledKarakter = shuffleArray(karakterAromas); // TETAP DIACAK UNTUK HALAMAN UTAMA
            displayAromas(shuffledKarakter, 'karakterAromaGrid', 'namaBesar', 12);
        }
        // Tampilkan 12 aroma Inspired di index.html (diacak, tampilkan namaKecil)
        if (document.getElementById('inspiredAromaGrid')) {
            const shuffledInspired = shuffleArray(inspiredAromas); // TETAP DIACAK UNTUK HALAMAN UTAMA
            displayAromas(shuffledInspired, 'inspiredAromaGrid', 'namaKecil', 12);
        }
        // Tampilkan 12 Best Seller di index.html (TIDAK DIACAK, tampilkan namaKecil)
        if (document.getElementById('bestSellerGrid')) {
            displayAromas(bestSellers, 'bestSellerGrid', 'namaKecil', 12); // <-- Tanpa shuffle
        }
    } else if (currentPage === 'aroma-karakter.html') {
        // Tampilkan SEMUA aroma Karakter di halaman khusus (URUTKAN ABJAD A-Z)
        // Menggunakan fungsi renderKarakterAromaCardsWithPopup yang sudah ada di atas
        if (karakterAromaGridFull) { // Make sure the element exists
            renderKarakterAromaCardsWithPopup();
            openAromaFromHash(karakterAromas, 'assets/aromaKarakter/');
        }
    } else if (currentPage === 'aroma-inspired.html') {
        // Tampilkan SEMUA aroma Inspired di halaman khusus (URUTKAN ABJAD A-Z) dengan pop-up
        if (document.getElementById('inspiredAromaGridFull')) {
            renderInspiredAromaCardsWithPopup(); // Panggil fungsi baru ini
            openAromaFromHash(inspiredAromas, 'assets/aromaInspired/');
        }
    } else if (currentPage === 'best-sellers.html') {
        // Tampilkan daftar best seller cewek dan cowok dari data/best_sellers_list.js
        if (typeof bestSellerCewek !== 'undefined') renderBestSellerList('bestSellerCewek', bestSellerCewek, 'cewek/');
        if (typeof bestSellerCowok !== 'undefined') renderBestSellerList('bestSellerCowok', bestSellerCowok, 'cowok/');
    }
});

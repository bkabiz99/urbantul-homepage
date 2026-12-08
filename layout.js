// =====================================================================================
// layout.js - BAGIAN YANG SAMA DI SEMUA HALAMAN (sidebar, header, footer)
//
// Cara pakai di setiap halaman HTML: tulis satu baris ini tepat setelah tag <body>:
//     <script src="layout.js"></script>
// Selesai. Sidebar, header, dan footer akan dipasang otomatis.
//
// Mau menambah menu, mengganti teks promo, alamat, atau link? Ubah di bagian PENGATURAN
// di bawah ini, cukup SEKALI, dan semua halaman ikut berubah.
// =====================================================================================
(function () {
    'use strict';

    // ------------------------------- PENGATURAN -------------------------------------

    const SITE = {
        brand: 'urBANtul',
        judulSidebar: 'Menu urBANtul',
        promo: 'Hanya Rp.1000/ml',
        placeholderCari: 'Search : Nama Aroma, Kelas Aroma, dan Note Aroma',
        alamat: 'Jl. Jend. Sudirman No.95, Kurahan, Bantul, Kec. Bantul, Kabupaten Bantul, Daerah Istimewa Yogyakarta 55711',
        telepon: '+62 895-2953-5222',
        teleponLink: '+6289529535222',
        instagram: '@urbanperfumepoint.official',
        instagramLink: 'https://www.instagram.com/urbanperfumepoint.official/',
        catatanFooter: 'Proyek portofolio, bukan situs resmi Urban Perfume Point.'
    };

    // Menu di sidebar (urutan dari atas ke bawah). 'key' dipakai untuk data-menu-item.
    const MENU = [
        { href: 'index.html',          key: 'halaman-utama',     label: 'Halaman Utama' },
        { href: 'aroma-notes.html',    key: 'notes-aroma',       label: 'Notes Aroma' },
        { href: 'best-sellers.html',   key: 'aroma-best-seller', label: 'Aroma Best Seller' },
        { href: 'aroma-inspired.html', key: 'aroma-inspired',    label: 'Aroma Inspired' },
        { href: 'aroma-karakter.html', key: 'aroma-karakter',    label: 'Aroma Karakter' },
        { href: '#',                   key: 'panduan-aroma',     label: 'Panduan Aroma' },
        { href: 'lokasi-kontak.html',  key: 'lokasi-kontak',     label: 'Lokasi & Kontak' }
    ];

    // Menu kecil di pojok kanan header
    const MENU_HEADER = [
        { href: 'about-us.html',            label: 'About Us' },
        { href: 'urban-perfume-point.html', label: 'Urban Perfume Point' }
    ];

    // --------------------------- SELESAI PENGATURAN ---------------------------------

    function esc(teks) {
        return String(teks).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // Nama file halaman yang sedang dibuka (untuk menandai menu aktif)
    const halamanIni = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

    const sidebarLinks = MENU.map(item => {
        const aktif = item.href.toLowerCase() === halamanIni;
        return `<li><a href="${esc(item.href)}" class="sidebar-link${aktif ? ' active' : ''}" data-menu-item="${esc(item.key)}"${aktif ? ' aria-current="page"' : ''}>${esc(item.label)}</a></li>`;
    }).join('\n                ');

    const headerLinks = MENU_HEADER.map(item =>
        `<li><a href="${esc(item.href)}">${esc(item.label)}</a></li>`
    ).join('\n                    ');

    const htmlAtas = `
    <div class="menu-overlay" id="menuOverlay"></div>

    <aside class="sidebar-menu" id="sidebarMenu">
        <div class="sidebar-header">
            <h2>${esc(SITE.judulSidebar)}</h2>
            <button class="close-sidebar-button" id="closeSidebarButton">&times;</button>
        </div>
        <nav class="sidebar-nav">
            <ul>
                ${sidebarLinks}
            </ul>
        </nav>
    </aside>

    <header class="main-header">
        <div class="header-top">
            <div class="header-left">
                <div class="hamburger-menu-icon" id="hamburgerMenuIcon">
                    <div class="bar"></div>
                    <div class="bar"></div>
                    <div class="bar"></div>
                </div>
                <div class="logo">
                    <a href="index.html"><h1>${esc(SITE.brand)}</h1></a>
                </div>
            </div>

            <div class="promo-banner">
                <span>${esc(SITE.promo)}</span>
            </div>

            <nav class="main-nav">
                <ul>
                    ${headerLinks}
                </ul>
            </nav>
        </div>

        <div class="search-section">
            <input type="text" placeholder="${esc(SITE.placeholderCari)}" class="search-input">
            <button class="search-button">
                &#128269;
            </button>
        </div>
    </header>
`;

    const htmlFooter = `
    <footer class="main-footer">
        <p>${esc(SITE.alamat)}</p>
        <p>Kontak: <a href="tel:${esc(SITE.teleponLink)}">${esc(SITE.telepon)}</a></p>
        <p>Instagram: <a href="${esc(SITE.instagramLink)}" target="_blank">${esc(SITE.instagram)}</a></p>
        <p class="footer-catatan">${esc(SITE.catatanFooter)}</p>
    </footer>
`;

    // Gaya tambahan: menandai menu sidebar halaman yang sedang dibuka
    const style = document.createElement('style');
    style.id = 'layout-style';
    style.textContent = `
        .sidebar-link.active { color: #ff9a15; font-weight: bold; background-color: #FFF3E0; }
        .main-footer .footer-catatan { font-size: 12px; opacity: 0.75; margin-top: 12px; }
    `;
    document.head.appendChild(style);

    // 1) Sidebar + header dipasang tepat di posisi tag <script src="layout.js"> ini
    const tagIni = document.currentScript;
    if (tagIni) {
        tagIni.insertAdjacentHTML('beforebegin', htmlAtas);
    } else {
        document.body.insertAdjacentHTML('afterbegin', htmlAtas);
    }

    // 2) Footer dipasang di paling bawah halaman, setelah isi halaman selesai dimuat
    function pasangFooter() {
        if (document.querySelector('.main-footer')) return; // jangan ganda
        // Kalau halaman punya penanda <div id="site-footer"></div>, footer dipasang di situ.
        // Kalau tidak ada, footer dipasang di paling bawah halaman.
        const penanda = document.getElementById('site-footer');
        if (penanda) {
            penanda.insertAdjacentHTML('afterend', htmlFooter);
            penanda.remove();
        } else {
            document.body.insertAdjacentHTML('beforeend', htmlFooter);
        }
    }
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', pasangFooter);
    } else {
        pasangFooter();
    }
})();

// =====================================================================================
// layout.js - LAYOUT BOUTIQUE PERFUMERY & NAVIGASI MULTI-ROLE (urBANtul)
// =====================================================================================
(function () {
    'use strict';

    // Muat store_config.js secara sinkron jika belum dimuat oleh halaman
    if (typeof window.UPP === 'undefined') {
        document.write('<script src="store_config.js"><\/script>');
    }

    // Muat Google Fonts (Playfair Display & Plus Jakarta Sans)
    if (!document.getElementById('upp-google-fonts')) {
        const fontLink = document.createElement('link');
        fontLink.id = 'upp-google-fonts';
        fontLink.rel = 'stylesheet';
        fontLink.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';
        document.head.appendChild(fontLink);
    }

    const SITE = {
        brand: 'urBANtul',
        subBrand: 'Urban Perfume Point',
        judulSidebar: 'Menu urBANtul',
        promo: 'Mulai Rp1.000/ml • Garansi Spray & Tester',
        placeholderCari: 'Cari nama parfum, aroma acuan, kelas, atau notes (mis. Vanilla, Oud)...',
        alamat: 'Jl. Jend. Sudirman No.95, Kurahan, Bantul, Kec. Bantul, Kabupaten Bantul, Daerah Istimewa Yogyakarta 55711',
        telepon: '+62 895-2953-5222',
        teleponLink: '+6289529535222',
        instagram: '@urbanperfumepoint.official',
        instagramLink: 'https://www.instagram.com/urbanperfumepoint.official/',
        catatanFooter: 'Sistem Katalog, POS & Analisa Penjualan — Urban Perfume Point Bantul.'
    };

    const MENU_KATALOG = [
        { href: 'index.html',          key: 'halaman-utama',     label: 'Halaman Utama' },
        { href: 'aroma-notes.html',    key: 'notes-aroma',       label: 'Kelas & Notes Aroma' },
        { href: 'best-sellers.html',   key: 'aroma-best-seller', label: 'Aroma Best Seller' },
        { href: 'aroma-inspired.html', key: 'aroma-inspired',    label: 'Aroma Inspired' },
        { href: 'aroma-karakter.html', key: 'aroma-karakter',    label: 'Aroma Karakter' },
        { href: 'cart.html',           key: 'keranjang',         label: 'Keranjang Belanja' },
        { href: '#panduan',            key: 'panduan-aroma',     label: 'Panduan Ukuran & Kualitas' },
        { href: 'lokasi-kontak.html',  key: 'lokasi-kontak',     label: 'Lokasi & Kontak' },
        { href: 'about-us.html',       key: 'about-us',          label: 'Tentang Kami' },
        { href: 'urban-perfume-point.html', key: 'cabang-upp',   label: 'Cabang Urban Perfume Point' }
    ];

    function esc(teks) {
        return String(teks || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    const halamanIni = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();

    const sidebarLinks = MENU_KATALOG.map(item => {
        const aktif = item.href.toLowerCase() === halamanIni;
        return `<li><a href="${esc(item.href)}" class="sidebar-link${aktif ? ' active' : ''}" data-menu-item="${esc(item.key)}"${aktif ? ' aria-current="page"' : ''}>${esc(item.label)}</a></li>`;
    }).join('\n                ');

    const htmlAtas = `
    <a class="skip-link" href="#konten-utama">Lewati ke konten utama</a>
    <div class="menu-overlay" id="menuOverlay"></div>

    <aside class="sidebar-menu" id="sidebarMenu" aria-label="Menu utama">
        <div class="sidebar-header">
            <div>
                <h2>${esc(SITE.judulSidebar)}</h2>
                <small style="color:#8C7F73;font-size:11px;">${esc(SITE.subBrand)}</small>
            </div>
            <button type="button" class="close-sidebar-button" id="closeSidebarButton" aria-label="Tutup menu">&times;</button>
        </div>
        <nav class="sidebar-nav">
            <div id="sidebarStaffSection"></div>
            <ul>
                ${sidebarLinks}
            </ul>
        </nav>
    </aside>

    <header class="main-header">
        <div class="header-top">
            <div class="header-left">
                <button type="button" class="hamburger-menu-icon" id="hamburgerMenuIcon" aria-label="Buka menu" aria-controls="sidebarMenu" aria-expanded="false">
                    <span class="bar"></span>
                    <span class="bar"></span>
                    <span class="bar"></span>
                </button>
                <div class="logo">
                    <a href="index.html">
                        <h1>${esc(SITE.brand)}</h1>
                        <span class="logo-sub">${esc(SITE.subBrand)}</span>
                    </a>
                </div>
            </div>

            <div class="promo-banner">
                <span>${esc(SITE.promo)}</span>
            </div>

            <nav class="main-nav" aria-label="Navigasi cepat">
                <ul id="headerNavList">
                    <li><a href="about-us.html" class="nav-pill-secondary">About Us</a></li>
                    <li><a href="urban-perfume-point.html" class="nav-pill-secondary">Cabang</a></li>
                    <li id="headerStaffLinks"></li>
                    <li>
                        <a href="cart.html" class="nav-pill-cart" id="headerCartBtn" title="Lihat Keranjang Belanja">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
                            <span>Keranjang</span>
                            <span class="cart-badge-count" id="headerCartBadge">0</span>
                        </a>
                    </li>
                    <li id="headerAuthArea">
                        <a href="login.html" class="nav-pill-auth">Masuk</a>
                    </li>
                </ul>
            </nav>
        </div>

        <div class="search-section">
            <input type="search" placeholder="${esc(SITE.placeholderCari)}" class="search-input" aria-label="Cari aroma" autocomplete="off">
            <button type="button" class="search-button" aria-label="Cari">
                <svg class="search-icon" width="1.1em" height="1.1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"></circle><line x1="16.5" y1="16.5" x2="21" y2="21"></line></svg>
            </button>
        </div>
    </header>
`;

    const htmlFooter = `
    <footer class="main-footer">
        <div class="footer-brand">urBANtul &bull; Urban Perfume Point</div>
        <p>${esc(SITE.alamat)}</p>
        <p>Kontak &amp; WhatsApp: <a href="tel:${esc(SITE.teleponLink)}">${esc(SITE.telepon)}</a> &bull; Instagram: <a href="${esc(SITE.instagramLink)}" target="_blank" rel="noopener">${esc(SITE.instagram)}</a></p>
        <p class="footer-catatan">${esc(SITE.catatanFooter)}</p>
    </footer>
`;

    const tagIni = document.currentScript;
    if (tagIni) {
        tagIni.insertAdjacentHTML('beforebegin', htmlAtas);
    } else {
        document.body.insertAdjacentHTML('afterbegin', htmlAtas);
    }

    // Perbarui UI sesuai peran user & isi keranjang
    function syncHeaderUserAndCart() {
        const badge = document.getElementById('headerCartBadge');
        if (badge && window.UPP) {
            badge.textContent = UPP.getCartCount();
        }

        const authArea = document.getElementById('headerAuthArea');
        const staffLinks = document.getElementById('headerStaffLinks');
        const sidebarStaff = document.getElementById('sidebarStaffSection');

        if (!window.UPP || !authArea) return;
        const user = UPP.getCurrentUser();

        if (!user) {
            authArea.innerHTML = `<a href="login.html" class="nav-pill-auth">Masuk / Daftar</a>`;
            if (staffLinks) staffLinks.innerHTML = '';
            if (sidebarStaff) sidebarStaff.innerHTML = '';
            return;
        }

        const roleLabel = user.role === 'admin' ? 'Headstore' : (user.role === 'kasir' ? 'Kasir' : 'Member');
        authArea.innerHTML = `
            <div class="user-session-chip">
                <span class="role-tag ${esc(user.role)}">${esc(roleLabel)}</span>
                <span class="user-short-name">${esc(user.name.split(' ')[0])}</span>
                <button type="button" id="btnLogoutHeader" class="logout-mini-btn" title="Keluar akun">Keluar</button>
            </div>
        `;

        const btnLogout = document.getElementById('btnLogoutHeader');
        if (btnLogout) {
            btnLogout.addEventListener('click', () => UPP.logoutUser('login.html'));
        }

        if (staffLinks) {
            if (user.role === 'admin') {
                staffLinks.innerHTML = `
                    <a href="dashboard.html" class="nav-pill-staff admin">Dashboard</a>
                    <a href="pos.html" class="nav-pill-staff kasir">POS Kasir</a>
                `;
            } else if (user.role === 'kasir') {
                staffLinks.innerHTML = `
                    <a href="pos.html" class="nav-pill-staff kasir">POS Kasir</a>
                `;
            } else {
                staffLinks.innerHTML = '';
            }
        }

        if (sidebarStaff && (user.role === 'admin' || user.role === 'kasir')) {
            sidebarStaff.innerHTML = `
                <div class="sidebar-staff-box">
                    <div class="sidebar-staff-title">Menu Operasional Toko</div>
                    ${user.role === 'admin' ? `<a href="dashboard.html" class="sidebar-link staff-link${halamanIni === 'dashboard.html' ? ' active' : ''}">Dashboard Headstore &amp; Analisa</a>` : ''}
                    <a href="pos.html" class="sidebar-link staff-link${halamanIni === 'pos.html' ? ' active' : ''}">POS Kasir &amp; Takaran Racik</a>
                </div>
            `;
        }
    }

    // Modal Panduan Ukuran & Kualitas (menggantikan link '#' lama)
    function bukaModalPanduan() {
        let modal = document.getElementById('uppGuideModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'uppGuideModal';
            modal.className = 'upp-guide-overlay';
            modal.innerHTML = `
                <div class="upp-guide-box" role="dialog" aria-modal="true" aria-labelledby="uppGuideTitle">
                    <button type="button" class="upp-guide-close" aria-label="Tutup panduan">&times;</button>
                    <h2 id="uppGuideTitle">Panduan Kualitas &amp; Ukuran Parfum</h2>
                    <p class="upp-guide-sub">Pilih karakter dan ketahanan aroma yang paling pas dengan aktivitasmu.</p>
                    <div class="upp-guide-grid">
                        <div class="upp-guide-card">
                            <span class="guide-badge inspired">Parfum Inspired</span>
                            <h3>4 Tingkat Konsentrasi</h3>
                            <ul>
                                <li><strong>Bina:</strong> Ringan &amp; segar untuk pemakaian santai harian.</li>
                                <li><strong>Mista:</strong> Seimbang antara sebaran aroma (sillage) dan ketahanan.</li>
                                <li><strong>Tinca:</strong> Konsentrasi pekat, tahan lama untuk aktivitas padat.</li>
                                <li><strong>Mera:</strong> Ekstrak maksimal dengan daya tahan terkuat.</li>
                            </ul>
                            <p class="guide-note">Tersedia ukuran 15, 20, 25, 30, 35, 50, 60, dan 100 ml. Bisa pilih botol toko atau bawa botol sendiri.</p>
                        </div>
                        <div class="upp-guide-card">
                            <span class="guide-badge karakter">Parfum Karakter</span>
                            <h3>2 Racikan Eksklusif</h3>
                            <ul>
                                <li><strong>Limpida (15, 30, 50, 100 ml):</strong> Racikan halus yang menyatu dengan aroma alami tubuh.</li>
                                <li><strong>Serena (30, 50, 100 ml):</strong> Konsentrasi ekstrak intens dengan karakter mewah.</li>
                            </ul>
                            <p class="guide-note"> Menggunakan botol khusus seri <strong>Ori Kotak, Lelabo, atau PE</strong>. Sudah termasuk Kotak Eksklusif, Hampers, 2 Tester Gratis (5 ml), &amp; Garansi Spray.</p>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            modal.querySelector('.upp-guide-close').addEventListener('click', () => modal.classList.remove('open'));
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.remove('open');
            });
        }
        modal.classList.add('open');
    }

    function tandaiKontenUtama() {
        const target = document.querySelector('main') || document.querySelector('.main-categories');
        if (target && !target.id) {
            target.id = 'konten-utama';
            target.setAttribute('tabindex', '-1');
        }
    }

    function pasangFooterDanEvent() {
        tandaiKontenUtama();
        syncHeaderUserAndCart();

        const panduanLink = document.querySelector('[data-menu-item="panduan-aroma"]');
        if (panduanLink) {
            panduanLink.addEventListener('click', (e) => {
                e.preventDefault();
                const sidebar = document.getElementById('sidebarMenu');
                const overlay = document.getElementById('menuOverlay');
                if (sidebar) sidebar.classList.remove('open');
                if (overlay) overlay.classList.remove('active');
                bukaModalPanduan();
            });
        }

        if (!document.querySelector('.main-footer')) {
            const penanda = document.getElementById('site-footer');
            if (penanda) {
                penanda.insertAdjacentHTML('afterend', htmlFooter);
                penanda.remove();
            } else {
                document.body.insertAdjacentHTML('beforeend', htmlFooter);
            }
        }
    }

    window.addEventListener('upp:cart-updated', syncHeaderUserAndCart);
    window.addEventListener('storage', syncHeaderUserAndCart);

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', pasangFooterDanEvent);
    } else {
        pasangFooterDanEvent();
    }
})();
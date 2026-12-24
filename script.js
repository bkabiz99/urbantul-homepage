// =====================================================================================
// script.js - INTERAKSI KATALOG, LIVE SEARCH, KALKULATOR RACIK & KERANJANG MINI
// =====================================================================================

function shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
}

// Pencarian pencocokan aroma ke database utama
function findAromaRecordByName(nameQuery, preferType = null) {
    const q = normalizeSearchText(nameQuery).replace(/#\d+/g, '').trim();
    const kList = typeof karakterAromas !== 'undefined' ? karakterAromas : [];
    const iList = typeof inspiredAromas !== 'undefined' ? inspiredAromas : [];

    const checkList = (list, type) => {
        let hit = list.find(a =>
            normalizeSearchText(a.namaBesar) === q ||
            normalizeSearchText(a.namaKecil) === q
        );
        if (!hit && q.length >= 4) {
            hit = list.find(a =>
                normalizeSearchText(a.namaBesar).includes(q) ||
                normalizeSearchText(a.namaKecil).includes(q)
            );
        }
        return hit ? { aroma: hit, type } : null;
    };

    if (preferType === 'karakter') {
        return checkList(kList, 'karakter') || checkList(iList, 'inspired');
    }
    return checkList(iList, 'inspired') || checkList(kList, 'karakter');
}

// Menampilkan kartu aroma di halaman utama (Beranda)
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
        const isBestSeller = containerId.includes('bestSellerGrid');
        aromaCard.classList.add(isBestSeller ? 'product-card' : 'aroma-card');

        const aromaImageContainer = document.createElement('div');
        let imageUrl;

        if (isBestSeller) {
            aromaImageContainer.classList.add('product-image');
            imageUrl = aroma.image ? aroma.image : `${imagePathPrefixBestSeller}${aroma.no}.jpg`;
        } else {
            aromaImageContainer.classList.add('aroma-icon');
            if (containerId.includes('inspiredAromaGrid')) {
                imageUrl = `${imagePathPrefixInspired}${aroma.no}.jpg`;
            } else if (containerId.includes('karakterAromaGrid')) {
                imageUrl = `${imagePathPrefixKarakter}${aroma.no}.jpg`;
            } else {
                imageUrl = 'assets/images/placeholder.jpg';
            }
        }

        aromaImageContainer.style.backgroundImage = `url('${imageUrl}')`;

        const aromaName = document.createElement('p');
        aromaName.classList.add(isBestSeller ? 'product-name' : 'aroma-name');
        aromaName.textContent = aroma[nameProperty];

        const racikHint = document.createElement('span');
        racikHint.className = 'card-racik-hint';
        racikHint.textContent = 'Racik & Pesan';

        aromaCard.appendChild(aromaImageContainer);
        aromaCard.appendChild(aromaName);
        aromaCard.appendChild(racikHint);

        aromaCard.addEventListener('click', () => {
            if (isBestSeller) {
                const matched = findAromaRecordByName(aroma.namaBesar || aroma.namaKecil, 'inspired');
                if (matched) {
                    const prefix = matched.type === 'karakter' ? 'assets/aromaKarakter/' : 'assets/aromaInspired/';
                    window.openUppConfigurator(matched.aroma, prefix, matched.type, imageUrl);
                } else {
                    window.openUppConfigurator({
                        no: aroma.no,
                        namaBesar: aroma.namaBesar,
                        namaKecil: aroma.namaKecil,
                        topNote: 'Varian Best Seller Pilihan Toko',
                        middleNote: 'Racikan Sesuai Konsentrasi',
                        baseNote: 'Tahan Lama'
                    }, '', 'inspired', imageUrl);
                }
            } else if (containerId.includes('karakterAromaGrid')) {
                window.openUppConfigurator(aroma, imagePathPrefixKarakter, 'karakter');
            } else {
                window.openUppConfigurator(aroma, imagePathPrefixInspired, 'inspired');
            }
        });

        container.appendChild(aromaCard);
    });
}

// =====================================================================================
// PENCARIAN AROMA (kolom search di header)
// =====================================================================================
function normalizeSearchText(text) {
    return String(text || '')
        .toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[-_./()]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

let searchIndex = null;

function buildSearchIndex() {
    const index = [];
    const sumber = [
        { type: 'karakter', list: (typeof karakterAromas !== 'undefined' ? karakterAromas : []) },
        { type: 'inspired', list: (typeof inspiredAromas !== 'undefined' ? inspiredAromas : []) }
    ];

    sumber.forEach(({ type, list }) => {
        list.forEach(aroma => {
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

function scoreField(fieldText, word, kataAwal, kataTengah, kataDalam) {
    if (!fieldText) return 0;
    if (fieldText.startsWith(word)) return kataAwal;
    if (fieldText.includes(' ' + word)) return kataTengah;
    if (fieldText.includes(word)) return kataDalam;
    return 0;
}

function runSearch(query) {
    const q = normalizeSearchText(query);
    if (q.length < 2) return [];
    if (!searchIndex) searchIndex = buildSearchIndex();

    const words = q.split(' ');
    const results = [];

    searchIndex.forEach(entry => {
        let total = 0;
        let gagal = false;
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
        if (words.length > 1 && entry.namaBesar.includes(q)) total += 50;
        if (words.length > 1 && entry.namaKecil.includes(q)) total += 30;
        if (words.length > 1 && entry.notes.includes(q)) total += 40;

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

function getAromaNoFromHash() {
    const match = /^#aroma-(\d+)$/.exec(window.location.hash || '');
    return match ? parseInt(match[1], 10) : null;
}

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
            card.style.cursor = 'pointer';

            const imgPath = item.gambar ? `assets/best-sellers/${genderFolder}${item.gambar}.jpg` : 'assets/images/placeholder.jpg';
            const circle = document.createElement('div');
            circle.className = 'product-circle';
            if (item.gambar) {
                circle.style.backgroundImage = `url('${imgPath}')`;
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
            card.addEventListener('click', () => {
                const matched = findAromaRecordByName(item.nama, 'inspired');
                if (matched) {
                    const prefix = matched.type === 'karakter' ? 'assets/aromaKarakter/' : 'assets/aromaInspired/';
                    window.openUppConfigurator(matched.aroma, prefix, matched.type, imgPath);
                } else {
                    window.openUppConfigurator({
                        no: 0,
                        namaBesar: item.nama,
                        namaKecil: 'Best Seller urBANtul',
                        topNote: 'Favorit Pelanggan',
                        middleNote: 'Tersedia Semua Konsentrasi',
                        baseNote: 'Tahan Lama'
                    }, '', 'inspired', imgPath);
                }
            });
            row.appendChild(card);
        });
        container.appendChild(row);
    }
}

// =====================================================================================
// HELPER KOMPATIBILITAS BOTOL & FORM EDITOR RACIKAN INLINE (DIPAKAI MINI-CART & CART.HTML)
// =====================================================================================
window.getUppCompatibleBottles = function (category, volumeMl) {
    if (!window.UPP) return [];
    const all = UPP.getBottles();
    if (category === 'karakter') {
        return all.filter(b => b.karakterAllowed && b.ml === Number(volumeMl));
    }
    if (['booster', 'malam', 'flashsale_inspired', 'flashsale_karakter'].includes(category)) {
        return all.filter(b => b.ml === Number(volumeMl));
    }
    return all.filter(b => b.ml >= Number(volumeMl));
};

window.buildUppItemEditorHTML = function (item, draft) {
    if (!window.UPP) return '';
    const cat = item.category || (['Limpida', 'Serena'].includes(item.quality) ? 'karakter' : 'inspired');
    let volSection = '';
    let qualSection = '';

    if (cat === 'inspired') {
        volSection = `
            <div class="ed-section">
                <span class="ed-label">Ubah Ukuran (ml)</span>
                <div class="ed-chip-wrap">
                    ${UPP.INSPIRED_PRICING.volumes.map(v => `<button type="button" class="ed-chip${draft.volumeMl === v ? ' active' : ''}" data-ed-vol="${v}">${v}ml</button>`).join('')}
                </div>
            </div>
        `;
        qualSection = `
            <div class="ed-section">
                <span class="ed-label">Ubah Konsentrasi</span>
                <div class="ed-chip-wrap">
                    ${UPP.INSPIRED_PRICING.qualities.map(q => `<button type="button" class="ed-chip${draft.quality === q.id ? ' active' : ''}" data-ed-qual="${q.id}">${q.label}</button>`).join('')}
                </div>
            </div>
        `;
    } else if (cat === 'karakter') {
        if (draft.volumeMl === 15 && draft.quality === 'Serena') {
            draft.quality = 'Limpida';
        }
        volSection = `
            <div class="ed-section">
                <span class="ed-label">Ubah Ukuran Karakter (ml)</span>
                <div class="ed-chip-wrap">
                    ${UPP.KARAKTER_PRICING.volumes.map(v => `<button type="button" class="ed-chip${draft.volumeMl === v ? ' active' : ''}" data-ed-vol="${v}">${v}ml</button>`).join('')}
                </div>
            </div>
        `;
        qualSection = `
            <div class="ed-section">
                <span class="ed-label">Ubah Varian Ekstrak</span>
                <div class="ed-chip-wrap">
                    ${UPP.KARAKTER_PRICING.qualities.map(q => {
                        const dis = draft.volumeMl === 15 && q.id === 'Serena';
                        return `<button type="button" class="ed-chip${draft.quality === q.id ? ' active' : ''}" data-ed-qual="${q.id}" ${dis ? 'disabled' : ''}>${q.label}</button>`;
                    }).join('')}
                </div>
            </div>
        `;
    } else if (cat === 'timteng_inspired' || cat === 'timteng_karakter') {
        const vols = [30, 50, 100];
        if (!vols.includes(draft.volumeMl)) draft.volumeMl = 30;
        volSection = `
            <div class="ed-section">
                <span class="ed-label">Ubah Ukuran Timteng &amp; Eropa</span>
                <div class="ed-chip-wrap">
                    ${vols.map(v => `<button type="button" class="ed-chip${draft.volumeMl === v ? ' active' : ''}" data-ed-vol="${v}">${v}ml</button>`).join('')}
                </div>
            </div>
        `;
    } else {
        volSection = `
            <div class="ed-section">
                <span style="font-size:11.5px;color:#4A6B53;font-weight:700;">Paket Promo (${draft.volumeMl} ml) — Silakan pilih varian botol di bawah:</span>
            </div>
        `;
    }

    const compatible = window.getUppCompatibleBottles(cat, draft.volumeMl);
    const allowOwn = (cat === 'inspired' || cat === 'karakter');
    const validIds = [...(allowOwn ? ['own-bottle'] : []), ...compatible.map(b => b.id)];

    if (!validIds.includes(draft.bottleId)) {
        const firstStock = compatible.find(b => b.stok > 0);
        draft.bottleId = firstStock ? firstStock.id : (allowOwn ? 'own-bottle' : '');
    }

    const bottleOpts = [
        ...(allowOwn ? [`<option value="own-bottle"${draft.bottleId === 'own-bottle' ? ' selected' : ''}>Bawa Botol Sendiri (${draft.volumeMl} ml)</option>`] : []),
        ...compatible.map(b => {
            const isMix = (cat === 'inspired' && b.ml > draft.volumeMl);
            const stokTxt = b.stok > 0 ? `Stok: ${b.stok}` : 'HABIS';
            const mixTxt = isMix ? ` [Mix & Match ${b.ml}ml]` : '';
            return `<option value="${b.id}" ${b.stok <= 0 ? 'disabled' : ''} ${draft.bottleId === b.id ? 'selected' : ''}>${b.name} (${b.ml}ml) — ${stokTxt}${mixTxt}</option>`;
        })
    ].join('');

    const calc = UPP.calculatePerfumeOrder({
        category: cat,
        volumeMl: draft.volumeMl,
        quality: draft.quality,
        bottleId: draft.bottleId
    });

    const newSub = calc.valid ? calc.price * item.qty : 0;

    return `
        <div class="ed-title-row">
            <span class="ed-title">Tab Edit Racikan</span>
            <button type="button" class="ed-hide-mini" data-ed-close="${item.id}">Sembunyikan &times;</button>
        </div>
        ${volSection}
        ${qualSection}
        <div class="ed-section">
            <span class="ed-label">Ubah Jenis Botol</span>
            <select class="ed-select" data-ed-bottle>${bottleOpts}</select>
        </div>
        <div class="ed-preview-bar">
            <span>Estimasi Harga (${item.qty} btl):</span>
            <span class="ed-preview-price">${calc.valid ? UPP.formatRupiah(newSub) : 'Tidak tersedia'}</span>
        </div>
        ${!calc.valid ? `<div style="color:#B91C1C;font-size:11.5px;margin-bottom:8px;">${calc.error}</div>` : ''}
        <div class="ed-btn-row">
            <button type="button" class="btn-save-edit" data-ed-save="${item.id}" ${!calc.valid ? 'disabled' : ''}>Simpan Perubahan</button>
        </div>
    `;
};

// =====================================================================================
// KERANJANG MINI (SLIDE-OVER DRAWER + TOMBOL HIDE/SHOW DI SEMUA HALAMAN KATALOG)
// =====================================================================================
(function initMiniCartDrawer() {
    let editingItemId = null;
    let editDraft = null;

    function ensureMiniCartDOM() {
        let drawer = document.getElementById('uppMiniCartDrawer');
        if (drawer) return drawer;

        const backdrop = document.createElement('div');
        backdrop.id = 'uppMiniCartBackdrop';
        backdrop.className = 'upp-minicart-backdrop';

        drawer = document.createElement('aside');
        drawer.id = 'uppMiniCartDrawer';
        drawer.className = 'upp-minicart-drawer';
        drawer.setAttribute('aria-label', 'Keranjang Mini');
        drawer.innerHTML = `
            <div class="mc-header">
                <div>
                    <h2>Keranjang Mini</h2>
                    <div class="mc-header-sub">Ubah jumlah ml, kualitas &amp; botol langsung di sini</div>
                </div>
                <button type="button" class="mc-hide-btn" id="btnHideMiniCart" title="Sembunyikan sementara">Sembunyikan &rarr;</button>
            </div>
            <div class="mc-body" id="mcItemsBody"></div>
            <div class="mc-footer">
                <div class="mc-total-row">
                    <span style="font-size:13.5px;font-weight:700;color:#6E655F;">Total Sementara (<span id="mcTotalQty">0</span> btl)</span>
                    <span class="mc-total-val" id="mcTotalPrice">Rp0</span>
                </div>
                <div class="mc-footer-btns">
                    <button type="button" class="btn-mc-browse" id="btnMcKeepBrowsing">Lanjut Pilih</button>
                    <a href="cart.html" class="btn-mc-checkout">Checkout &rarr;</a>
                </div>
            </div>
        `;

        const fab = document.createElement('button');
        fab.type = 'button';
        fab.id = 'uppMiniCartFab';
        fab.className = 'upp-minicart-fab';
        fab.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle><circle cx="20" cy="21" r="1"></circle><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg>
            <span>Keranjang Mini</span>
            <span class="fab-pill" id="mcFabCount">0</span>
        `;

        document.body.appendChild(backdrop);
        document.body.appendChild(drawer);
        document.body.appendChild(fab);

        backdrop.addEventListener('click', window.closeUppMiniCart);
        document.getElementById('btnHideMiniCart').addEventListener('click', window.closeUppMiniCart);
        document.getElementById('btnMcKeepBrowsing').addEventListener('click', window.closeUppMiniCart);
        fab.addEventListener('click', window.toggleUppMiniCart);

        return drawer;
    }

    function syncFabState() {
        const fab = document.getElementById('uppMiniCartFab');
        const countEl = document.getElementById('mcFabCount');
        if (!fab || !window.UPP) return;
        const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
        if (page === 'cart.html' || page === 'pos.html' || page === 'dashboard.html') {
            fab.style.display = 'none';
            return;
        }
        const totalQty = UPP.getCartCount();
        if (countEl) countEl.textContent = totalQty;
        fab.style.display = totalQty > 0 ? 'inline-flex' : 'none';
    }

    function renderMiniCartItems() {
        if (!window.UPP) return;
        ensureMiniCartDOM();
        syncFabState();

        const body = document.getElementById('mcItemsBody');
        const totalQtyEl = document.getElementById('mcTotalQty');
        const totalPriceEl = document.getElementById('mcTotalPrice');
        const cart = UPP.getCart();

        if (cart.length === 0) {
            editingItemId = null;
            editDraft = null;
            totalQtyEl.textContent = '0';
            totalPriceEl.textContent = 'Rp0';
            body.innerHTML = `
                <div style="text-align:center;padding:42px 16px;color:#6E655F;">
                    <p style="font-weight:700;color:#181512;font-size:15px;margin-bottom:6px;">Keranjang Mini Masih Kosong</p>
                    <p style="font-size:13px;margin:0;">Klik parfum mana saja di katalog untuk meracik ukuran ml dan botol pilihanmu.</p>
                </div>
            `;
            return;
        }

        let sumQty = 0;
        let sumRp = 0;

        body.innerHTML = cart.map(item => {
            const sub = item.unitPrice * item.qty;
            sumQty += item.qty;
            sumRp += sub;
            const isEditing = (editingItemId === item.id && editDraft);

            return `
                <div class="mc-item-card${isEditing ? ' editing' : ''}" data-mc-card="${item.id}">
                    <div class="mc-item-top">
                        <img src="${item.image}" alt="${item.aromaName}" class="mc-item-thumb" onerror="this.onerror=null;this.src='assets/images/placeholder.jpg';">
                        <div class="mc-item-main">
                            <div class="mc-item-name">${item.aromaName}</div>
                            <div class="mc-item-meta">${item.quality} &bull; Isi <strong>${item.volumeMl} ml</strong> &bull; Botol: <strong>${item.bottleName}</strong></div>
                            <div class="mc-item-price">${UPP.formatRupiah(sub)}</div>
                        </div>
                    </div>

                    <div class="mc-item-actions">
                        <button type="button" class="btn-toggle-edit-tab${isEditing ? ' active' : ''}" data-mc-toggle-edit="${item.id}">
                            ${isEditing ? 'Tutup Tab Edit &#9652;' : 'Edit ml &amp; Botol &#9662;'}
                        </button>
                        <div style="display:flex;align-items:center;gap:8px;">
                            <div class="mini-qty" style="display:inline-flex;align-items:center;border:1px solid #E6DDD0;border-radius:9px;background:#FAF7F2;">
                                <button type="button" data-mc-dec="${item.id}" style="border:none;background:none;padding:4px 9px;font-weight:700;cursor:pointer;">&minus;</button>
                                <span style="padding:0 6px;font-size:12.5px;font-weight:700;">${item.qty}</span>
                                <button type="button" data-mc-inc="${item.id}" style="border:none;background:none;padding:4px 9px;font-weight:700;cursor:pointer;">+</button>
                            </div>
                            <button type="button" data-mc-del="${item.id}" style="border:none;background:none;color:#B91C1C;font-size:11.5px;font-weight:700;text-decoration:underline;cursor:pointer;">Hapus</button>
                        </div>
                    </div>

                    <div class="upp-inline-editor${isEditing ? ' open' : ''}">
                        ${isEditing ? window.buildUppItemEditorHTML(item, editDraft) : ''}
                    </div>
                </div>
            `;
        }).join('');

        totalQtyEl.textContent = sumQty;
        totalPriceEl.textContent = UPP.formatRupiah(sumRp);

        // Bind tombol Edit ml & Botol (Show / Hide)
        body.querySelectorAll('[data-mc-toggle-edit]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.mcToggleEdit;
                if (editingItemId === id) {
                    editingItemId = null;
                    editDraft = null;
                } else {
                    const target = cart.find(i => i.id === id);
                    if (target) {
                        editingItemId = id;
                        editDraft = {
                            volumeMl: Number(target.volumeMl),
                            quality: target.quality,
                            bottleId: target.bottleId
                        };
                    }
                }
                renderMiniCartItems();
            });
        });

        // Bind tombol Hide di dalam editor
        body.querySelectorAll('[data-ed-close]').forEach(btn => {
            btn.addEventListener('click', () => {
                editingItemId = null;
                editDraft = null;
                renderMiniCartItems();
            });
        });

        // Bind kontrol di dalam Tab Edit yang sedang terbuka
        if (editingItemId && editDraft) {
            const activeCard = body.querySelector(`[data-mc-card="${editingItemId}"]`);
            if (activeCard) {
                activeCard.querySelectorAll('[data-ed-vol]').forEach(b => {
                    b.addEventListener('click', () => {
                        editDraft.volumeMl = Number(b.dataset.edVol);
                        renderMiniCartItems();
                    });
                });
                activeCard.querySelectorAll('[data-ed-qual]').forEach(b => {
                    b.addEventListener('click', () => {
                        editDraft.quality = b.dataset.edQual;
                        renderMiniCartItems();
                    });
                });
                const bSel = activeCard.querySelector('[data-ed-bottle]');
                if (bSel) {
                    bSel.addEventListener('change', () => {
                        editDraft.bottleId = bSel.value;
                        renderMiniCartItems();
                    });
                }
                const saveBtn = activeCard.querySelector('[data-ed-save]');
                if (saveBtn) {
                    saveBtn.addEventListener('click', () => {
                        const list = UPP.getCart();
                        const idx = list.findIndex(x => x.id === editingItemId);
                        if (idx !== -1) {
                            const old = list[idx];
                            const cat = old.category || (['Limpida', 'Serena'].includes(old.quality) ? 'karakter' : 'inspired');
                            const calc = UPP.calculatePerfumeOrder({
                                category: cat,
                                volumeMl: editDraft.volumeMl,
                                quality: editDraft.quality,
                                bottleId: editDraft.bottleId
                            });
                            if (calc.valid) {
                                list[idx] = {
                                    ...old,
                                    category: cat,
                                    volumeMl: calc.volumeMl,
                                    quality: calc.quality,
                                    bottleId: editDraft.bottleId,
                                    bottleName: calc.bottleName,
                                    bottleMl: calc.bottleMl,
                                    unitPrice: calc.price,
                                    bibitMl: calc.bibitMl,
                                    pelarutMl: calc.pelarutMl,
                                    notesPromo: calc.notesPromo
                                };
                                UPP.saveCart(list);
                                window.dispatchEvent(new Event('upp:cart-updated'));
                                editingItemId = null;
                                editDraft = null;
                                renderMiniCartItems();
                            }
                        }
                    });
                }
            }
        }

        // Bind Qty - / + dan Hapus
        body.querySelectorAll('[data-mc-inc]').forEach(btn => {
            btn.addEventListener('click', () => {
                const list = UPP.getCart();
                const found = list.find(i => i.id === btn.dataset.mcInc);
                if (found) {
                    found.qty++;
                    UPP.saveCart(list);
                    window.dispatchEvent(new Event('upp:cart-updated'));
                    renderMiniCartItems();
                }
            });
        });

        body.querySelectorAll('[data-mc-dec]').forEach(btn => {
            btn.addEventListener('click', () => {
                const list = UPP.getCart();
                const found = list.find(i => i.id === btn.dataset.mcDec);
                if (found && found.qty > 1) {
                    found.qty--;
                    UPP.saveCart(list);
                    window.dispatchEvent(new Event('upp:cart-updated'));
                    renderMiniCartItems();
                }
            });
        });

        body.querySelectorAll('[data-mc-del]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (editingItemId === btn.dataset.mcDel) {
                    editingItemId = null;
                    editDraft = null;
                }
                UPP.removeFromCart(btn.dataset.mcDel);
                window.dispatchEvent(new Event('upp:cart-updated'));
                renderMiniCartItems();
            });
        });
    }

    window.openUppMiniCart = function (autoEditLastItem = false) {
        const drawer = ensureMiniCartDOM();
        const backdrop = document.getElementById('uppMiniCartBackdrop');
        const toast = document.getElementById('uppGlobalToast');
        if (toast) toast.classList.remove('show');

        if (autoEditLastItem && window.UPP) {
            const cart = UPP.getCart();
            if (cart.length > 0) {
                const last = cart[cart.length - 1];
                editingItemId = last.id;
                editDraft = {
                    volumeMl: Number(last.volumeMl),
                    quality: last.quality,
                    bottleId: last.bottleId
                };
            }
        }

        renderMiniCartItems();
        backdrop.classList.add('open');
        drawer.classList.add('open');
    };

    window.closeUppMiniCart = function () {
        const drawer = document.getElementById('uppMiniCartDrawer');
        const backdrop = document.getElementById('uppMiniCartBackdrop');
        if (drawer) drawer.classList.remove('open');
        if (backdrop) backdrop.classList.remove('open');
        syncFabState();
    };

    window.toggleUppMiniCart = function () {
        const drawer = ensureMiniCartDOM();
        if (drawer.classList.contains('open')) {
            window.closeUppMiniCart();
        } else {
            window.openUppMiniCart(false);
        }
    };

    window.refreshUppMiniCart = renderMiniCartItems;
    window.addEventListener('upp:cart-updated', syncFabState);
    document.addEventListener('DOMContentLoaded', () => {
        const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
        if (page === 'login.html') return;

        ensureMiniCartDOM();
        syncFabState();

        // Tombol "Keranjang" di header langsung membuka Keranjang Mini (kecuali sudah di halaman cart.html)
        const headerCartBtn = document.getElementById('headerCartBtn');
        if (headerCartBtn && page !== 'cart.html') {
            headerCartBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.toggleUppMiniCart();
            });
        }
    });
})();

// =====================================================================================
// UNIVERSAL BOUTIQUE PERFUME CONFIGURATOR MODAL (TAMPIL DI SEMUA HALAMAN)
// =====================================================================================
(function initUniversalConfigurator() {
    let currentState = {
        aroma: null,
        category: 'inspired',
        imageUrl: '',
        volumeMl: 30,
        quality: 'Mista',
        bottleId: '',
        qty: 1
    };

    function showToast(message) {
        let toast = document.getElementById('uppGlobalToast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'uppGlobalToast';
            toast.className = 'upp-toast';
            document.body.appendChild(toast);
        }
        toast.innerHTML = `<span>${message}</span> <button type="button" class="upp-toast-btn" id="btnToastOpenMiniCart">Lihat &amp; Edit Keranjang &rarr;</button>`;
        toast.querySelector('#btnToastOpenMiniCart').addEventListener('click', () => {
            window.openUppMiniCart(false);
        });
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => toast.classList.remove('show'), 5200);
    }

    function ensureModalDOM() {
        let overlay = document.getElementById('uppUniversalModal');
        if (overlay) return overlay;

        overlay = document.createElement('div');
        overlay.id = 'uppUniversalModal';
        overlay.className = 'upp-modal-overlay';
        overlay.innerHTML = `
            <div class="upp-modal-card" role="dialog" aria-modal="true" aria-labelledby="uppCfgTitle">
                <button type="button" class="upp-modal-close" id="uppCfgClose" aria-label="Tutup jendela">&times;</button>
                <div class="upp-modal-grid">
                    <div class="upp-modal-left">
                        <div class="upp-modal-img-wrap">
                            <img id="uppCfgImg" src="assets/images/placeholder.jpg" alt="Parfum" onerror="this.onerror=null;this.src='assets/images/placeholder.jpg';">
                        </div>
                        <span id="uppCfgBadge" class="upp-cat-pill inspired">Parfum Inspired</span>
                        <h2 id="uppCfgTitle" class="upp-modal-title">Nama Parfum</h2>
                        <p id="uppCfgSub" class="upp-modal-subtitle">Aroma Acuan</p>
                        <div class="upp-notes-pyramid">
                            <div class="upp-note-row">
                                <span class="upp-note-label">Top Notes (Kesan Awal)</span>
                                <span id="uppCfgTop">-</span>
                            </div>
                            <div class="upp-note-row">
                                <span class="upp-note-label">Middle Notes (Inti Aroma)</span>
                                <span id="uppCfgMid">-</span>
                            </div>
                            <div class="upp-note-row">
                                <span class="upp-note-label">Base Notes (Jejak Akhir)</span>
                                <span id="uppCfgBase">-</span>
                            </div>
                        </div>
                    </div>

                    <div class="upp-modal-right">
                        <h3>Racik &amp; Pilih Kemasan</h3>
                        <div id="uppCfgControls"></div>

                        <div class="cfg-price-card">
                            <div class="cfg-price-row">
                                <span style="font-size:13px;font-weight:700;color:#6E655F;">Total Estimasi Harga</span>
                                <span class="cfg-price-total" id="uppCfgPrice">Rp0</span>
                            </div>
                            <div class="cfg-promo-note" id="uppCfgPromoNote">Garansi spray macet</div>
                            <div id="uppCfgError" style="color:#C53030;font-size:12.5px;font-weight:600;margin-top:6px;display:none;"></div>
                        </div>

                        <div class="cfg-action-bar">
                            <div class="qty-stepper">
                                <button type="button" id="uppQtyMinus" aria-label="Kurangi jumlah">&minus;</button>
                                <span id="uppQtyVal">1</span>
                                <button type="button" id="uppQtyPlus" aria-label="Tambah jumlah">+</button>
                            </div>
                            <button type="button" class="btn-add-cart" id="uppBtnAddCart">Tambah ke Keranjang</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        overlay.querySelector('#uppCfgClose').addEventListener('click', closeConfigurator);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeConfigurator();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && overlay.classList.contains('open')) closeConfigurator();
        });

        overlay.querySelector('#uppQtyMinus').addEventListener('click', () => {
            if (currentState.qty > 1) {
                currentState.qty--;
                renderConfiguratorControls();
            }
        });
        overlay.querySelector('#uppQtyPlus').addEventListener('click', () => {
            currentState.qty++;
            renderConfiguratorControls();
        });

        overlay.querySelector('#uppBtnAddCart').addEventListener('click', () => {
            if (!window.UPP) return;
            const calc = UPP.calculatePerfumeOrder({
                category: currentState.category,
                volumeMl: currentState.volumeMl,
                quality: currentState.quality,
                bottleId: currentState.bottleId
            });
            if (!calc.valid) return;

            UPP.addToCart({
                category: currentState.category,
                aromaNo: currentState.aroma.no,
                aromaName: currentState.aroma.namaBesar || currentState.aroma.namaKecil,
                image: currentState.imageUrl,
                volumeMl: calc.volumeMl,
                quality: calc.quality,
                bottleId: currentState.bottleId,
                bottleName: calc.bottleName,
                bottleMl: calc.bottleMl,
                unitPrice: calc.price,
                bibitMl: calc.bibitMl,
                pelarutMl: calc.pelarutMl,
                notesPromo: calc.notesPromo,
                qty: currentState.qty
            });

            window.dispatchEvent(new Event('upp:cart-updated'));
            if (typeof window.refreshUppMiniCart === 'function') window.refreshUppMiniCart();
            closeConfigurator();
            showToast(`<strong>${currentState.aroma.namaBesar}</strong> (${calc.volumeMl}ml) masuk ke keranjang!`);
        });

        return overlay;
    }

    function closeConfigurator() {
        const overlay = document.getElementById('uppUniversalModal');
        if (overlay) overlay.classList.remove('open');
        document.body.style.overflow = '';
    }

    function renderConfiguratorControls() {
        const controls = document.getElementById('uppCfgControls');
        const priceEl = document.getElementById('uppCfgPrice');
        const promoEl = document.getElementById('uppCfgPromoNote');
        const errEl = document.getElementById('uppCfgError');
        const qtyEl = document.getElementById('uppQtyVal');
        const btnAdd = document.getElementById('uppBtnAddCart');
        if (!controls || !window.UPP) return;

        qtyEl.textContent = currentState.qty;
        const cat = currentState.category;
        let html = '';

        if (cat === 'inspired') {
            const vols = UPP.INSPIRED_PRICING.volumes;
            const quals = UPP.INSPIRED_PRICING.qualities;
            html += `
                <div class="cfg-group">
                    <span class="cfg-label">1. Pilih Volume Parfum (ml)</span>
                    <div class="cfg-chip-row">
                        ${vols.map(v => `<button type="button" class="cfg-chip${currentState.volumeMl === v ? ' active' : ''}" data-vol="${v}">${v} ml</button>`).join('')}
                    </div>
                </div>
                <div class="cfg-group">
                    <span class="cfg-label">2. Pilih Tingkat Konsentrasi</span>
                    <div class="cfg-chip-row">
                        ${quals.map(q => `<button type="button" class="cfg-chip${currentState.quality === q.id ? ' active' : ''}" data-qual="${q.id}" title="${q.desc}">${q.label}</button>`).join('')}
                    </div>
                </div>
            `;
        } else if (cat === 'karakter') {
            const vols = UPP.KARAKTER_PRICING.volumes;
            const quals = UPP.KARAKTER_PRICING.qualities;
            if (currentState.volumeMl === 15 && currentState.quality === 'Serena') {
                currentState.quality = 'Limpida';
            }
            html += `
                <div class="cfg-group">
                    <span class="cfg-label">1. Pilih Ukuran Eksklusif Karakter (ml)</span>
                    <div class="cfg-chip-row">
                        ${vols.map(v => `<button type="button" class="cfg-chip${currentState.volumeMl === v ? ' active' : ''}" data-vol="${v}">${v} ml</button>`).join('')}
                    </div>
                </div>
                <div class="cfg-group">
                    <span class="cfg-label">2. Pilih Varian Ekstrak</span>
                    <div class="cfg-chip-row">
                        ${quals.map(q => {
                            const disabled = (currentState.volumeMl === 15 && q.id === 'Serena');
                            return `<button type="button" class="cfg-chip${currentState.quality === q.id ? ' active' : ''}" data-qual="${q.id}" ${disabled ? 'disabled' : ''}>${q.label}</button>`;
                        }).join('')}
                    </div>
                </div>
            `;
        } else if (cat === 'timteng_inspired' || cat === 'timteng_karakter') {
            const vols = [30, 50, 100];
            if (!vols.includes(currentState.volumeMl)) currentState.volumeMl = 30;
            html += `
                <div class="cfg-group">
                    <span class="cfg-label">1. Pilih Ukuran Paket Timteng &amp; Eropa</span>
                    <div class="cfg-chip-row">
                        ${vols.map(v => `<button type="button" class="cfg-chip${currentState.volumeMl === v ? ' active' : ''}" data-vol="${v}">${v} ml</button>`).join('')}
                    </div>
                </div>
            `;
        } else {
            const pkg = UPP.SPECIAL_PACKAGES[cat];
            currentState.volumeMl = pkg.volumeMl;
            html += `
                <div class="cfg-group">
                    <span class="cfg-label">Paket Spesial Terpilih</span>
                    <div style="padding:10px 14px;background:#FAF7F2;border:1px solid #E6DDD0;border-radius:12px;font-size:13px;font-weight:600;">
                        ${pkg.label} &bull; Ukuran Tetap ${pkg.volumeMl} ml
                    </div>
                </div>
            `;
        }

        const compatible = window.getUppCompatibleBottles(cat, currentState.volumeMl);
        const allowOwnBottle = (cat === 'inspired' || cat === 'karakter');
        const validIds = [...(allowOwnBottle ? ['own-bottle'] : []), ...compatible.map(b => b.id)];

        if (!validIds.includes(currentState.bottleId)) {
            const inStockFirst = compatible.find(b => b.stok > 0);
            currentState.bottleId = inStockFirst ? inStockFirst.id : (allowOwnBottle ? 'own-bottle' : '');
        }

        const bottleOptions = [
            ...(allowOwnBottle ? [`<option value="own-bottle"${currentState.bottleId === 'own-bottle' ? ' selected' : ''}>Bawa Botol Sendiri (Isi Ulang ${currentState.volumeMl} ml)</option>`] : []),
            ...compatible.map(b => {
                const isMix = (cat === 'inspired' && b.ml > currentState.volumeMl);
                const stockLabel = b.stok > 0 ? `Stok: ${b.stok}` : 'HABIS';
                const mixLabel = isMix ? ` [Mix & Match Botol ${b.ml}ml]` : '';
                return `<option value="${b.id}" ${b.stok <= 0 ? 'disabled' : ''} ${currentState.bottleId === b.id ? 'selected' : ''}>${b.name} (${b.ml} ml) — ${stockLabel}${mixLabel}</option>`;
            })
        ].join('');

        html += `
            <div class="cfg-group">
                <span class="cfg-label">${cat === 'karakter' ? '3. Pilih Botol Resmi Karakter (Ori Kotak / Lelabo / PE)' : '3. Pilih Desain Botol'}</span>
                <select id="uppBottleSelect" class="cfg-select">
                    ${bottleOptions || '<option value="">Tidak ada botol tersedia untuk ukuran ini</option>'}
                </select>
            </div>
        `;

        controls.innerHTML = html;

        controls.querySelectorAll('[data-vol]').forEach(btn => {
            btn.addEventListener('click', () => {
                currentState.volumeMl = Number(btn.dataset.vol);
                renderConfiguratorControls();
            });
        });
        controls.querySelectorAll('[data-qual]').forEach(btn => {
            btn.addEventListener('click', () => {
                currentState.quality = btn.dataset.qual;
                renderConfiguratorControls();
            });
        });
        const sel = document.getElementById('uppBottleSelect');
        if (sel) {
            sel.addEventListener('change', () => {
                currentState.bottleId = sel.value;
                renderConfiguratorControls();
            });
        }

        const calc = UPP.calculatePerfumeOrder({
            category: currentState.category,
            volumeMl: currentState.volumeMl,
            quality: currentState.quality,
            bottleId: currentState.bottleId
        });

        if (calc.valid) {
            errEl.style.display = 'none';
            priceEl.textContent = UPP.formatRupiah(calc.price * currentState.qty);
            promoEl.textContent = calc.notesPromo;
            btnAdd.disabled = false;
        } else {
            errEl.textContent = calc.error;
            errEl.style.display = 'block';
            priceEl.textContent = 'Rp0';
            promoEl.textContent = '';
            btnAdd.disabled = true;
        }
    }

    window.openUppConfigurator = function (aroma, imagePrefix = '', category = 'inspired', explicitImg = '') {
        if (!aroma) return;
        const overlay = ensureModalDOM();

        const imgSrc = explicitImg || (imagePrefix ? `${imagePrefix}${aroma.no}.jpg` : 'assets/images/placeholder.jpg');
        document.getElementById('uppCfgImg').src = imgSrc;
        document.getElementById('uppCfgTitle').textContent = aroma.namaBesar || aroma.namaKecil || 'Parfum urBANtul';
        document.getElementById('uppCfgSub').textContent = aroma.namaKecil ? `Inspired / Acuan: ${aroma.namaKecil}` : 'Racikan Eksklusif urBANtul';
        document.getElementById('uppCfgTop').textContent = aroma.topNote || 'Racikan Khas Toko';
        document.getElementById('uppCfgMid').textContent = aroma.middleNote || '-';
        document.getElementById('uppCfgBase').textContent = aroma.baseNote || '-';

        const badge = document.getElementById('uppCfgBadge');
        if (category === 'karakter' || category === 'timteng_karakter' || category === 'flashsale_karakter') {
            badge.className = 'upp-cat-pill karakter';
            badge.textContent = category === 'karakter' ? 'Parfum Karakter' : 'Promo Karakter';
        } else if (category === 'inspired') {
            badge.className = 'upp-cat-pill inspired';
            badge.textContent = 'Parfum Inspired';
        } else {
            badge.className = 'upp-cat-pill promo';
            badge.textContent = 'Paket Promo Spesial';
        }

        currentState = {
            aroma: aroma,
            category: category,
            imageUrl: imgSrc,
            volumeMl: category === 'karakter' ? 30 : (category === 'booster' ? 25 : (['malam', 'flashsale_inspired', 'flashsale_karakter'].includes(category) ? 35 : 30)),
            quality: category === 'karakter' ? 'Limpida' : 'Mista',
            bottleId: '',
            qty: 1
        };

        renderConfiguratorControls();
        overlay.classList.add('open');
        document.body.style.overflow = 'hidden';
    };
})();

// =====================================================================================
// INISIALISASI HALAMAN SAAT DOM SIAP
// =====================================================================================
document.addEventListener('DOMContentLoaded', () => {
    const hamburger = document.querySelector('.hamburger-menu-icon');
    const sidebar = document.querySelector('.sidebar-menu');
    const closeSidebarButton = document.querySelector('.close-sidebar-button');
    const menuOverlay = document.querySelector('.menu-overlay');

    if (hamburger && sidebar && closeSidebarButton && menuOverlay) {
        sidebar.inert = true;

        function bukaSidebar() {
            sidebar.inert = false;
            sidebar.classList.add('open');
            menuOverlay.classList.add('active');
            hamburger.setAttribute('aria-expanded', 'true');
            closeSidebarButton.focus();
        }

        function tutupSidebar(kembalikanFokus = true) {
            sidebar.classList.remove('open');
            menuOverlay.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            sidebar.inert = true;
            if (kembalikanFokus) hamburger.focus();
        }

        hamburger.addEventListener('click', bukaSidebar);
        closeSidebarButton.addEventListener('click', () => tutupSidebar());
        menuOverlay.addEventListener('click', () => tutupSidebar(false));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && sidebar.classList.contains('open')) tutupSidebar();
        });
    }

    const karakterAromaGridFull = document.getElementById('karakterAromaGridFull');
    if (karakterAromaGridFull && typeof karakterAromas !== 'undefined') {
        const sortedKarakter = [...karakterAromas].sort((a, b) => a.namaBesar.localeCompare(b.namaBesar));
        karakterAromaGridFull.innerHTML = '';
        sortedKarakter.forEach(aroma => {
            const card = document.createElement('div');
            card.className = 'aroma-card';
            card.dataset.aromaNo = aroma.no;
            card.innerHTML = `
                <div class="aroma-icon" style="background-image: url('assets/aromaKarakter/${aroma.no}.jpg');"></div>
                <p class="aroma-name">${aroma.namaBesar}</p>
                <span class="card-racik-hint">Racik &amp; Pesan</span>
            `;
            card.addEventListener('click', () => {
                window.openUppConfigurator(aroma, 'assets/aromaKarakter/', 'karakter');
            });
            karakterAromaGridFull.appendChild(card);
        });

        const hashNo = getAromaNoFromHash();
        if (hashNo !== null) {
            const found = karakterAromas.find(a => a.no === hashNo);
            if (found) window.openUppConfigurator(found, 'assets/aromaKarakter/', 'karakter');
        }
    }

    const inspiredAromaGridFull = document.getElementById('inspiredAromaGridFull');
    if (inspiredAromaGridFull && typeof inspiredAromas !== 'undefined') {
        const sortedInspired = [...inspiredAromas].sort((a, b) => a.namaKecil.localeCompare(b.namaKecil));
        inspiredAromaGridFull.innerHTML = '';
        sortedInspired.forEach(aroma => {
            const card = document.createElement('div');
            card.className = 'aroma-card';
            card.dataset.aromaNo = aroma.no;
            card.innerHTML = `
                <div class="aroma-icon" style="background-image: url('assets/aromaInspired/${aroma.no}.jpg');"></div>
                <p class="aroma-name">${aroma.namaKecil}</p>
                <span class="card-racik-hint">Racik &amp; Pesan</span>
            `;
            card.addEventListener('click', () => {
                window.openUppConfigurator(aroma, 'assets/aromaInspired/', 'inspired');
            });
            inspiredAromaGridFull.appendChild(card);
        });

        const hashNo = getAromaNoFromHash();
        if (hashNo !== null) {
            const found = inspiredAromas.find(a => a.no === hashNo);
            if (found) window.openUppConfigurator(found, 'assets/aromaInspired/', 'inspired');
        }
    }

    const currentPage = window.location.pathname.split('/').pop();
    if (currentPage === 'index.html' || currentPage === '') {
        if (document.getElementById('karakterAromaGrid') && typeof karakterAromas !== 'undefined') {
            displayAromas(shuffleArray(karakterAromas), 'karakterAromaGrid', 'namaBesar', 12);
        }
        if (document.getElementById('inspiredAromaGrid') && typeof inspiredAromas !== 'undefined') {
            displayAromas(shuffleArray(inspiredAromas), 'inspiredAromaGrid', 'namaKecil', 12);
        }
        if (document.getElementById('bestSellerGrid') && typeof bestSellers !== 'undefined') {
            displayAromas(bestSellers, 'bestSellerGrid', 'namaKecil', 12);
        }
    } else if (currentPage === 'best-sellers.html') {
        if (typeof bestSellerCewek !== 'undefined') renderBestSellerList('bestSellerCewek', bestSellerCewek, 'cewek/');
        if (typeof bestSellerCowok !== 'undefined') renderBestSellerList('bestSellerCowok', bestSellerCowok, 'cowok/');
    }

    document.body.addEventListener('click', (e) => {
        const popupCard = e.target.closest('.popup-aroma-card');
        if (popupCard) {
            const titleEl = popupCard.querySelector('.popup-aroma-name');
            const badgeEl = popupCard.querySelector('.popup-aroma-badge');
            if (titleEl) {
                const prefer = badgeEl && badgeEl.textContent.toLowerCase().includes('karakter') ? 'karakter' : 'inspired';
                const matched = findAromaRecordByName(titleEl.textContent, prefer);
                if (matched) {
                    const prefix = matched.type === 'karakter' ? 'assets/aromaKarakter/' : 'assets/aromaInspired/';
                    window.openUppConfigurator(matched.aroma, prefix, matched.type);
                }
            }
            return;
        }

        const boosterCard = e.target.closest('.booster-card');
        if (boosterCard) {
            const titleEl = boosterCard.querySelector('.booster-name');
            const imgEl = boosterCard.querySelector('img');
            const label = titleEl ? titleEl.textContent.trim() : 'Booster Layering';
            const matched = findAromaRecordByName(label, 'karakter');
            window.openUppConfigurator(
                matched ? matched.aroma : { no: 157, namaBesar: label, namaKecil: 'Booster Layering 25ml', topNote: 'Aroma Layering', middleNote: 'Penguat Ketahanan', baseNote: 'Musk & Kayu' },
                '',
                'booster',
                imgEl ? imgEl.src : 'Booster/booster-image.jpg'
            );
            return;
        }

        const fsCard = e.target.closest('.flashsale-card');
        if (fsCard) {
            const titleEl = fsCard.querySelector('.flashsale-aroma-nama-kecil, .flashsale-name');
            const imgEl = fsCard.querySelector('img');
            if (titleEl) {
                const matched = findAromaRecordByName(titleEl.textContent.trim());
                const cat = (matched && matched.type === 'karakter') ? 'flashsale_karakter' : 'flashsale_inspired';
                window.openUppConfigurator(
                    matched ? matched.aroma : { no: 0, namaBesar: titleEl.textContent.trim(), namaKecil: 'Promo Flash Sale 35ml' },
                    '',
                    cat,
                    imgEl ? imgEl.src : ''
                );
            }
            return;
        }

        const malamCard = e.target.closest('.malam-card');
        if (malamCard) {
            const titleEl = malamCard.querySelector('.malam-card-name');
            const imgEl = malamCard.querySelector('img');
            if (titleEl) {
                const matched = findAromaRecordByName(titleEl.textContent.trim());
                window.openUppConfigurator(
                    matched ? matched.aroma : { no: 0, namaBesar: titleEl.textContent.trim(), namaKecil: 'Parfum Malam 35ml' },
                    '',
                    'malam',
                    imgEl ? imgEl.src : ''
                );
            }
            return;
        }

        const timtengCard = e.target.closest('.timteng-card');
        if (timtengCard) {
            const titleEl = timtengCard.querySelector('.timteng-card-name');
            const badgeEl = timtengCard.querySelector('.timteng-badge');
            const imgEl = timtengCard.querySelector('img');
            if (titleEl) {
                const isKarakter = badgeEl && badgeEl.textContent.toLowerCase().includes('karakter');
                const matched = findAromaRecordByName(titleEl.textContent.trim(), isKarakter ? 'karakter' : 'inspired');
                window.openUppConfigurator(
                    matched ? matched.aroma : { no: 0, namaBesar: titleEl.textContent.trim(), namaKecil: 'Koleksi Timteng & Eropa' },
                    '',
                    isKarakter ? 'timteng_karakter' : 'timteng_inspired',
                    imgEl ? imgEl.src : ''
                );
            }
            return;
        }

        const newArrCard = e.target.closest('#newArrivalContainer .aroma-card');
        if (newArrCard) {
            const titleEl = newArrCard.querySelector('.aroma-name');
            const imgEl = newArrCard.querySelector('img');
            if (titleEl) {
                const matched = findAromaRecordByName(titleEl.textContent.trim());
                const type = matched ? matched.type : 'inspired';
                window.openUppConfigurator(
                    matched ? matched.aroma : { no: 0, namaBesar: titleEl.textContent.trim(), namaKecil: 'Koleksi New Arrival' },
                    '',
                    type,
                    imgEl ? imgEl.src : ''
                );
            }
        }
    });

    function setupHeaderSearch() {
        const input = document.querySelector('.search-input');
        const button = document.querySelector('.search-button');
        const section = document.querySelector('.search-section');
        if (!input || !section) return;

        const MAX_TAMPIL = 8;
        const panel = document.createElement('div');
        panel.className = 'search-results';
        panel.id = 'search-results';
        panel.setAttribute('role', 'listbox');
        section.appendChild(panel);

        let currentResults = [];
        let debounceTimer = null;

        function closePanel() { panel.classList.remove('open'); }
        function positionPanel() {
            panel.style.left = input.offsetLeft + 'px';
            panel.style.top = (input.offsetTop + input.offsetHeight + 6) + 'px';
            panel.style.width = input.offsetWidth + 'px';
        }
        function imagePrefixFor(type) {
            return type === 'karakter' ? 'assets/aromaKarakter/' : 'assets/aromaInspired/';
        }
        function selectEntry(entry) {
            closePanel();
            window.openUppConfigurator(entry.aroma, imagePrefixFor(entry.type), entry.type);
        }

        function renderResults() {
            const query = input.value;
            if (normalizeSearchText(query).length < 2) {
                panel.innerHTML = '';
                closePanel();
                return;
            }

            currentResults = runSearch(query);
            panel.innerHTML = '';
            positionPanel();

            if (currentResults.length === 0) {
                panel.innerHTML = `<div class="search-empty">Tidak ditemukan aroma yang cocok dengan "${query.trim()}".</div>`;
                panel.classList.add('open');
                return;
            }

            currentResults.slice(0, MAX_TAMPIL).forEach(({ entry, via }) => {
                const item = document.createElement('div');
                item.className = 'search-result-item';

                const thumb = document.createElement('div');
                thumb.className = 'search-result-thumb';
                thumb.style.backgroundImage = `url('${imagePrefixFor(entry.type)}${entry.aroma.no}.jpg')`;

                const text = document.createElement('div');
                text.className = 'search-result-text';

                const title = document.createElement('div');
                title.className = 'search-result-title';
                title.textContent = entry.aroma.namaBesar;

                const sub = document.createElement('div');
                sub.className = 'search-result-sub';
                const badge = document.createElement('span');
                badge.className = 'search-badge ' + entry.type;
                badge.textContent = entry.type === 'karakter' ? 'Karakter' : 'Inspired';
                sub.appendChild(badge);
                let subText = entry.kelasLabels.join(', ');
                if (via === 'namaKecil' && entry.aroma.namaKecil) subText = 'Acuan: ' + entry.aroma.namaKecil;
                sub.appendChild(document.createTextNode(subText));

                text.appendChild(title);
                text.appendChild(sub);
                item.appendChild(thumb);
                item.appendChild(text);
                item.addEventListener('click', () => selectEntry(entry));
                panel.appendChild(item);
            });

            panel.classList.add('open');
        }

        panel.addEventListener('mousedown', (e) => e.preventDefault());
        input.addEventListener('input', () => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(renderResults, 150);
        });
        input.addEventListener('focus', () => { if (input.value.trim().length >= 2) renderResults(); });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                renderResults();
                if (currentResults[0]) selectEntry(currentResults[0].entry);
            } else if (e.key === 'Escape') {
                closePanel();
            }
        });
        if (button) {
            button.addEventListener('click', () => {
                renderResults();
                if (currentResults[0]) selectEntry(currentResults[0].entry);
            });
        }
        document.addEventListener('click', (e) => {
            if (!section.contains(e.target)) closePanel();
        });
        window.addEventListener('resize', () => { if (panel.classList.contains('open')) positionPanel(); });
    }

    setupHeaderSearch();
});
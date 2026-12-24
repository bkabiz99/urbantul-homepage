// =====================================================================================
// store_config.js - PUSAT DATA HARGA, RESEP RAHASIA, KATALOG BOTOL, AUTH, CART & POS
// Urban Perfume Point (urBANtul)
// =====================================================================================
(function (global) {
    'use strict';

    const STORAGE_KEYS = {
        USER: 'upp_auth_user_v2',
        USERS_DB: 'upp_users_db_v2',
        BOTTLES: 'upp_bottles_stock_v2',
        CART: 'upp_customer_cart_v2',
        ORDERS: 'upp_pos_orders_v2',
        CUSTOM_NEW_AROMAS: 'upp_store_new_custom_aromas_v1',
        PROMO_NA_OVERRIDES: 'upp_store_promo_na_v1',
        CONSULTANTS: 'upp_consultants_v1',
        ACTIVE_CONSULTANT: 'upp_active_consultant_v1',
        DEFAULT_CONSULTANT_PASS: '123'
    };

    // ---------------------------------------------------------------------------------
    // 1. MATRIKS HARGA & TAKARAN BIBIT (RAHASIA)
    // ---------------------------------------------------------------------------------
    const INSPIRED_PRICING = {
        volumes: [15, 20, 25, 30, 35, 50, 60, 100],
        qualities: [
            { id: 'Bina',  label: 'Bina',  desc: 'Rasio harian ringan & ekonomis' },
            { id: 'Mista', label: 'Mista', desc: 'Keseimbangan aroma & ketahanan' },
            { id: 'Tinca', label: 'Tinca', desc: 'Konsentrasi pekat tahan lama' },
            { id: 'Mera',  label: 'Mera',  desc: 'Konsentrasi murni maksimal' }
        ],
        // Harga jika menggunakan botol standar sesuai volume
        botolToko: {
            15:  { Bina: 15000, Mista: 17000, Tinca: 19000, Mera: 23000 },
            20:  { Bina: 18000, Mista: 21000, Tinca: 24000, Mera: 30000 },
            25:  { Bina: 22000, Mista: 24000, Tinca: 30000, Mera: 36000 },
            30:  { Bina: 24000, Mista: 30000, Tinca: 36000, Mera: 42000 },
            35:  { Bina: 27000, Mista: 34000, Tinca: 42000, Mera: 48000 },
            50:  { Bina: 40000, Mista: 48000, Tinca: 50000, Mera: 60000 },
            60:  { Bina: 46000, Mista: 50000, Tinca: 60000, Mera: 70000 },
            100: { Bina: 60000, Mista: 80000, Tinca: 90000, Mera: 110000 }
        },
        // Harga isi saja (customer bawa botol sendiri / dasar hitung mix & match)
        bawaBotolSendiri: {
            15:  { Bina: 10000, Mista: 12000, Tinca: 14000, Mera: 18000 },
            20:  { Bina: 12000, Mista: 15000, Tinca: 18000, Mera: 24000 },
            25:  { Bina: 15000, Mista: 18000, Tinca: 24000, Mera: 30000 },
            30:  { Bina: 18000, Mista: 24000, Tinca: 30000, Mera: 36000 },
            35:  { Bina: 21000, Mista: 28000, Tinca: 36000, Mera: 42000 },
            50:  { Bina: 30000, Mista: 40000, Tinca: 48000, Mera: 50000 },
            60:  { Bina: 36000, Mista: 48000, Tinca: 50000, Mera: 60000 },
            100: { Bina: 50000, Mista: 70000, Tinca: 80000, Mera: 100000 }
        },
        // RAHASIA INTERNAL (Hanya muncul di POS Kasir & Dashboard Admin)
        bibitMl: {
            15:  { Bina: 8,  Mista: 11, Tinca: 12, Mera: 15 },
            20:  { Bina: 10, Mista: 12, Tinca: 15, Mera: 20 },
            25:  { Bina: 12, Mista: 15, Tinca: 20, Mera: 25 },
            30:  { Bina: 15, Mista: 20, Tinca: 25, Mera: 30 },
            35:  { Bina: 18, Mista: 24, Tinca: 30, Mera: 35 },
            50:  { Bina: 25, Mista: 34, Tinca: 40, Mera: 50 },
            60:  { Bina: 30, Mista: 42, Tinca: 50, Mera: 60 },
            100: { Bina: 50, Mista: 70, Tinca: 80, Mera: 100 }
        }
    };

    const KARAKTER_PRICING = {
        volumes: [15, 30, 50, 100],
        qualities: [
            { id: 'Limpida', label: 'Limpida', desc: 'Racikan khas berpadu aroma tubuh' },
            { id: 'Serena',  label: 'Serena',  desc: 'Ekstrak karakter intens & mewah' }
        ],
        // Harga tetap sama (botol toko maupun bawa botol sendiri), include box + hampers + 2 tester 5ml
        harga: {
            15:  { Limpida: 40000,  Serena: null },
            30:  { Limpida: 110000, Serena: 135000 },
            50:  { Limpida: 150000, Serena: 180000 },
            100: { Limpida: 300000, Serena: 360000 }
        },
        // RAHASIA INTERNAL
        bibitMl: {
            15:  { Limpida: 7,  Serena: null },
            30:  { Limpida: 23, Serena: 25 },
            50:  { Limpida: 40, Serena: 45 },
            100: { Limpida: 70, Serena: 85 }
        },
        bonusText: 'Termasuk Kotak Eksklusif + Hampers + 2 Tester Gratis (5 ml) + Garansi Spray'
    };

    const SPECIAL_PACKAGES = {
        booster: {
            label: 'Booster Layering',
            volumeMl: 25,
            bottleMl: 25,
            price: 40000,
            bibitMl: 10
        },
        malam: {
            label: 'Parfum Malam',
            volumeMl: 35,
            bottleMl: 35,
            price: 25000,
            bibitMl: 15
        },
        flashsale_inspired: {
            label: 'Flash Sale (Inspired)',
            volumeMl: 35,
            bottleMl: 35,
            price: 25000,
            bibitMl: 15
        },
        flashsale_karakter: {
            label: 'Flash Sale (Karakter)',
            volumeMl: 35,
            bottleMl: 35,
            price: 35000,
            bibitMl: 8
        },
        timteng_inspired: {
            30:  { price: 30000, bottleMl: 30,  bibitMl: 20 },
            50:  { price: 50000, bottleMl: 50,  bibitMl: 34 },
            100: { price: 90000, bottleMl: 100, bibitMl: 70 }
        },
        timteng_karakter: {
            30:  { price: 50000,  bottleMl: 30,  bibitMl: 15 },
            50:  { price: 100000, bottleMl: 50,  bibitMl: 25 },
            100: { price: 150000, bottleMl: 100, bibitMl: 40 }
        }
    };

    // Harga satuan botol untuk skema Mix & Match (ukuran botol > volume parfum)
    function getHargaBotolSatuan(bottleMl) {
        const ml = Number(bottleMl);
        if (ml <= 15) return 5000;
        if (ml <= 35) return 6000;
        return 10000; // 50 ml ke atas
    }

    // ---------------------------------------------------------------------------------
    // 1B. PARFUM BARU BUATAN TOKO & OVERRIDE NA / TE / PROMO
    // ---------------------------------------------------------------------------------
    function toLocalIsoDateStr(dateObj) {
        const y = dateObj.getFullYear();
        const m = String(dateObj.getMonth() + 1).padStart(2, '0');
        const d = String(dateObj.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function parseDateToLocalDay(dateInput) {
        if (dateInput instanceof Date && !Number.isNaN(dateInput.getTime())) {
            return new Date(dateInput.getFullYear(), dateInput.getMonth(), dateInput.getDate());
        }
        const raw = String(dateInput || '').trim();
        const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
        if (match) {
            return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
        }
        const parsed = new Date(raw || Date.now());
        if (Number.isNaN(parsed.getTime())) {
            const now = new Date();
            return new Date(now.getFullYear(), now.getMonth(), now.getDate());
        }
        return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
    }

    // Batas masa NA: 2 bulan sejak tanggal masuk (entryDate)
    function addTwoMonthsIsoDateStr(entryDateInput) {
        const d = parseDateToLocalDay(entryDateInput);
        d.setMonth(d.getMonth() + 2);
        return toLocalIsoDateStr(d);
    }

    // Dipertahankan untuk kompatibilitas pemanggil lama
    function getEndOfNextMonthStr(fromDate = new Date()) {
        const endNextMonth = new Date(fromDate.getFullYear(), fromDate.getMonth() + 2, 0);
        return toLocalIsoDateStr(endNextMonth);
    }

    // Evaluasi status parfum baru:
    // - Kategori dasar selalu Inspired atau Karakter
    // - NA aktif jika belum lewat 2 bulan dari tanggal masuk (todayStr <= naExpiresAt)
    // - TE aktif hanya jika dicentang (alsoTe === true)
    function evaluateCustomAromaStatus(item, todayStr = toLocalIsoDateStr(new Date())) {
        const baseCategory = item && item.source === 'Karakter' ? 'karakter' : 'inspired';
        const entryDate = (item && item.entryDate)
            ? toLocalIsoDateStr(parseDateToLocalDay(item.entryDate))
            : ((item && item.createdAt) ? toLocalIsoDateStr(parseDateToLocalDay(item.createdAt)) : todayStr);
        const naExpiresAt = (item && item.naExpiresAt)
            ? toLocalIsoDateStr(parseDateToLocalDay(item.naExpiresAt))
            : addTwoMonthsIsoDateStr(entryDate);

        const naActive = todayStr <= naExpiresAt;
        const teActive = Boolean(item && item.alsoTe);

        const tags = [];
        if (naActive) tags.push('na');
        if (teActive) tags.push('te');

        return {
            baseCategory,
            entryDate,
            naExpiresAt,
            naActive,
            teActive,
            tags,
            hasNaKarakterPromo: naActive && baseCategory === 'karakter',
            hasTePromo: teActive
        };
    }

    function getStoreNewCustomAromas() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_NEW_AROMAS);
            const list = raw ? JSON.parse(raw) : [];
            if (!Array.isArray(list)) return [];
            const todayStr = toLocalIsoDateStr(new Date());
            return list.map(item => {
                const status = evaluateCustomAromaStatus(item, todayStr);
                return {
                    ...item,
                    entryDate: status.entryDate,
                    naExpiresAt: status.naExpiresAt,
                    naActive: status.naActive,
                    teActive: status.teActive,
                    tags: status.tags
                };
            });
        } catch (e) {
            return [];
        }
    }

    function saveStoreNewCustomAromas(list) {
        localStorage.setItem(STORAGE_KEYS.CUSTOM_NEW_AROMAS, JSON.stringify(list));
    }

    function addStoreNewCustomAroma(payload) {
        const list = getStoreNewCustomAromas();
        const todayStr = toLocalIsoDateStr(new Date());
        const entryDate = payload.entryDate
            ? toLocalIsoDateStr(parseDateToLocalDay(payload.entryDate))
            : todayStr;
        const naExpiresAt = payload.naExpiresAt
            ? toLocalIsoDateStr(parseDateToLocalDay(payload.naExpiresAt))
            : addTwoMonthsIsoDateStr(entryDate);
        const alsoTe = Boolean(payload.alsoTe);

        const rawEntry = {
            id: 'new-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
            namaBesar: String(payload.namaBesar || '').trim(),
            namaKecil: String(payload.namaKecil || '').trim(),
            source: payload.source === 'Karakter' ? 'Karakter' : 'Inspired',
            top: String(payload.top || '').trim(),
            middle: String(payload.middle || '').trim(),
            base: String(payload.base || '').trim(),
            entryDate,
            alsoTe,
            naExpiresAt,
            createdAt: new Date().toISOString()
        };

        const status = evaluateCustomAromaStatus(rawEntry, todayStr);
        const newEntry = {
            ...rawEntry,
            naActive: status.naActive,
            teActive: status.teActive,
            tags: status.tags
        };

        list.unshift(newEntry);
        saveStoreNewCustomAromas(list);
        return newEntry;
    }

    function getStorePromoNaOverrides() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.PROMO_NA_OVERRIDES);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function saveStorePromoNaOverrides(data) {
        localStorage.setItem(STORAGE_KEYS.PROMO_NA_OVERRIDES, JSON.stringify(data));
    }

    function clearStorePromoNaOverrides() {
        localStorage.removeItem(STORAGE_KEYS.PROMO_NA_OVERRIDES);
    }

    // ---------------------------------------------------------------------------------
    // 2. KATALOG LENGKAP VARIAN BOTOL & MANAJEMEN STOK
    // ---------------------------------------------------------------------------------
    const DEFAULT_BOTTLES = [
        // 10 ml
        { id: 'btl-roll-rh-10', name: 'Roll RH 10', ml: 10, karakterAllowed: false, stok: 20 },
        // 15 ml (3 varian)
        { id: 'btl-hm-15', name: 'HM 15', ml: 15, karakterAllowed: false, stok: 18 },
        { id: 'btl-hm-rainbow-15', name: 'HM Rainbow 15', ml: 15, karakterAllowed: false, stok: 15 },
        { id: 'btl-pe-15', name: 'PE 15', ml: 15, karakterAllowed: true, stok: 25 },
        // 25 ml (4 varian)
        { id: 'btl-chanel-25', name: 'Chanel 25ml', ml: 25, karakterAllowed: false, stok: 14 },
        { id: 'btl-lk868-25', name: 'LK868 25ml', ml: 25, karakterAllowed: false, stok: 16 },
        { id: 'btl-zara-black-25', name: 'Zara Black 25', ml: 25, karakterAllowed: false, stok: 12 },
        { id: 'btl-t990m-25', name: 'T990m', ml: 25, karakterAllowed: false, stok: 15 },
        // 30 ml (21 varian)
        { id: 'btl-bac-30', name: 'B.A.C 30', ml: 30, karakterAllowed: false, stok: 15 },
        { id: 'btl-bac-gold-30', name: 'BAC Gold 30', ml: 30, karakterAllowed: false, stok: 12 },
        { id: 'btl-bloom-hitam-30', name: 'Bloom Hitam 30ml', ml: 30, karakterAllowed: false, stok: 14 },
        { id: 'btl-bloom-silver-30', name: 'Bloom Silver 30ml', ml: 30, karakterAllowed: false, stok: 14 },
        { id: 'btl-poppy-30', name: 'Poppy 30ml', ml: 30, karakterAllowed: false, stok: 10 },
        { id: 'btl-cloe-30', name: 'Cloe 30ml', ml: 30, karakterAllowed: false, stok: 12 },
        { id: 'btl-hermes-30', name: 'Hermes 30', ml: 30, karakterAllowed: false, stok: 16 },
        { id: 'btl-hermes-30-ins', name: 'Hermes 30 Ins', ml: 30, karakterAllowed: false, stok: 14 },
        { id: 'btl-lelabo-30', name: 'Lelabo 30', ml: 30, karakterAllowed: true, stok: 25 },
        { id: 'btl-lelabo-hitam-30', name: 'Lelabo Hitam 30', ml: 30, karakterAllowed: true, stok: 18 },
        { id: 'btl-lelabo-ungu-30', name: 'Lelabo Ungu 30ml', ml: 30, karakterAllowed: true, stok: 16 },
        { id: 'btl-ori-kotak-30', name: 'Ori Kotak 30', ml: 30, karakterAllowed: true, stok: 30 },
        { id: 'btl-pe-30', name: 'PE 30', ml: 30, karakterAllowed: true, stok: 25 },
        { id: 'btl-twilly-30', name: 'Twilly 30', ml: 30, karakterAllowed: false, stok: 10 },
        { id: 'btl-arc-30', name: 'ARC 30', ml: 30, karakterAllowed: false, stok: 12 },
        { id: 'btl-dyptiq-30', name: 'Dyptiq 30', ml: 30, karakterAllowed: false, stok: 15 },
        { id: 'btl-gold-dyptic-30', name: 'Gold Dyptic 30', ml: 30, karakterAllowed: false, stok: 11 },
        { id: 'btl-jinny-30', name: 'Jinny 30', ml: 30, karakterAllowed: false, stok: 9 },
        { id: 'btl-credo-30', name: 'Credo 30', ml: 30, karakterAllowed: false, stok: 13 },
        { id: 'btl-dio-30', name: 'Dio 30', ml: 30, karakterAllowed: false, stok: 14 },
        { id: 'btl-sport-30', name: 'Sport 30', ml: 30, karakterAllowed: false, stok: 12 },
        // 35 ml (4 varian)
        { id: 'btl-poppy-35', name: 'Poppy 35ml', ml: 35, karakterAllowed: false, stok: 14 },
        { id: 'btl-lk868-35', name: 'LK868 35ml', ml: 35, karakterAllowed: false, stok: 15 },
        { id: 'btl-lux-35', name: 'Lux 35', ml: 35, karakterAllowed: false, stok: 16 },
        { id: 'btl-t990-35', name: 'T990', ml: 35, karakterAllowed: false, stok: 18 },
        // 50 ml (15 varian)
        { id: 'btl-credo-50', name: 'Credo 50', ml: 50, karakterAllowed: false, stok: 14 },
        { id: 'btl-hermes-50', name: 'Hermes 50', ml: 50, karakterAllowed: false, stok: 15 },
        { id: 'btl-hermes-50-ins', name: 'Hermes 50 Ins', ml: 50, karakterAllowed: false, stok: 12 },
        { id: 'btl-lelabo-50', name: 'Lelabo 50', ml: 50, karakterAllowed: true, stok: 22 },
        { id: 'btl-ori-kotak-50', name: 'Ori Kotak 50', ml: 50, karakterAllowed: true, stok: 25 },
        { id: 'btl-pe-50', name: 'PE 50', ml: 50, karakterAllowed: true, stok: 20 },
        { id: 'btl-orkana-50', name: 'Orkana 50ml', ml: 50, karakterAllowed: false, stok: 10 },
        { id: 'btl-joy-50', name: 'Joy 50ml', ml: 50, karakterAllowed: false, stok: 10 },
        { id: 'btl-crystal-50', name: 'Crystal 50', ml: 50, karakterAllowed: false, stok: 12 },
        { id: 'btl-px-50', name: 'PX 50', ml: 50, karakterAllowed: false, stok: 11 },
        { id: 'btl-kiss-50', name: 'Kiss 50', ml: 50, karakterAllowed: false, stok: 9 },
        { id: 'btl-digio-50', name: 'Digio 50', ml: 50, karakterAllowed: false, stok: 13 },
        { id: 'btl-chanel-50', name: 'Chanel 50', ml: 50, karakterAllowed: false, stok: 14 },
        { id: 'btl-lac-50', name: 'LAC 50', ml: 50, karakterAllowed: false, stok: 10 },
        { id: 'btl-arc-50', name: 'ARC 50', ml: 50, karakterAllowed: false, stok: 12 },
        // 60 ml (6 varian)
        { id: 'btl-credo-60', name: 'Credo 60', ml: 60, karakterAllowed: false, stok: 12 },
        { id: 'btl-pe-60', name: 'PE 60', ml: 60, karakterAllowed: false, stok: 15 },
        { id: 'btl-s111-60', name: 'S111 60', ml: 60, karakterAllowed: false, stok: 10 },
        { id: 'btl-dyptiq-60', name: 'Dyptiq 60', ml: 60, karakterAllowed: false, stok: 11 },
        { id: 'btl-cloe-60', name: 'Cloe 60ml', ml: 60, karakterAllowed: false, stok: 9 },
        { id: 'btl-zara-60', name: 'Zara 60', ml: 60, karakterAllowed: false, stok: 12 },
        // 100 ml (9 varian)
        { id: 'btl-digio-100', name: 'Digio 100', ml: 100, karakterAllowed: false, stok: 10 },
        { id: 'btl-dotet-100', name: 'Dotet 100', ml: 100, karakterAllowed: false, stok: 8 },
        { id: 'btl-hermes-100', name: 'Hermes 100', ml: 100, karakterAllowed: false, stok: 12 },
        { id: 'btl-hermes-100-ins', name: 'Hermes 100 Ins', ml: 100, karakterAllowed: false, stok: 10 },
        { id: 'btl-jomalone-100', name: 'Jomalone 100', ml: 100, karakterAllowed: false, stok: 11 },
        { id: 'btl-lelabo-100', name: 'Lelabo 100', ml: 100, karakterAllowed: true, stok: 18 },
        { id: 'btl-ori-kotak-100', name: 'Ori Kotak 100', ml: 100, karakterAllowed: true, stok: 20 },
        { id: 'btl-pe-100', name: 'PE 100', ml: 100, karakterAllowed: true, stok: 18 },
        { id: 'btl-crystal-100', name: 'Crystal 100', ml: 100, karakterAllowed: false, stok: 9 }
    ];

    function getBottles() {
        try {
            const saved = localStorage.getItem(STORAGE_KEYS.BOTTLES);
            if (saved) return JSON.parse(saved);
        } catch (e) { /* ignore */ }
        localStorage.setItem(STORAGE_KEYS.BOTTLES, JSON.stringify(DEFAULT_BOTTLES));
        return JSON.parse(JSON.stringify(DEFAULT_BOTTLES));
    }

    function saveBottles(list) {
        localStorage.setItem(STORAGE_KEYS.BOTTLES, JSON.stringify(list));
    }

    function updateBottleStock(bottleId, newStock) {
        const list = getBottles();
        const idx = list.findIndex(b => b.id === bottleId);
        if (idx !== -1) {
            list[idx].stok = Math.max(0, parseInt(newStock, 10) || 0);
            saveBottles(list);
        }
        return list;
    }

    function decrementBottleStock(bottleId, qty = 1) {
        if (!bottleId || bottleId === 'own-bottle') return;
        const list = getBottles();
        const idx = list.findIndex(b => b.id === bottleId);
        if (idx !== -1) {
            list[idx].stok = Math.max(0, (list[idx].stok || 0) - qty);
            saveBottles(list);
        }
    }

    function resetBottlesStock() {
        saveBottles(DEFAULT_BOTTLES);
        return getBottles();
    }

    // ---------------------------------------------------------------------------------
    // 3. KALKULATOR HARGA & RESEP RACIK OTOMATIS
    // ---------------------------------------------------------------------------------
    function calculatePerfumeOrder(params) {
        const category = params.category || 'inspired';
        const volumeMl = Number(params.volumeMl);
        const quality = params.quality || '';
        const bottleId = params.bottleId || 'own-bottle';
        const bottles = getBottles();
        const selectedBottle = bottleId === 'own-bottle'
            ? { id: 'own-bottle', name: 'Bawa Botol Sendiri', ml: volumeMl, stok: 999 }
            : bottles.find(b => b.id === bottleId);

        if (!volumeMl || volumeMl <= 0) {
            return { valid: false, error: 'Pilih volume parfum (ml) terlebih dahulu. Tidak melayani pembelian botol kosong.' };
        }

        // Paket Khusus (Booster, Parfum Malam, Flash Sale)
        if (['booster', 'malam', 'flashsale_inspired', 'flashsale_karakter'].includes(category)) {
            const pkg = SPECIAL_PACKAGES[category];
            const btl = selectedBottle || { id: 'pkg-default', name: `Botol Paket ${pkg.bottleMl}ml`, ml: pkg.bottleMl, stok: 99 };
            if (btl.id !== 'own-bottle' && btl.stok <= 0) {
                return { valid: false, error: `Stok botol ${btl.name} sedang habis.` };
            }
            return {
                valid: true,
                price: pkg.price,
                volumeMl: pkg.volumeMl,
                bottleMl: btl.ml,
                bottleName: btl.name,
                quality: pkg.label,
                bibitMl: pkg.bibitMl,
                pelarutMl: Math.max(0, pkg.volumeMl - pkg.bibitMl),
                notesPromo: 'Sudah termasuk botol paket + Garansi spray macet'
            };
        }

        // Paket Timteng & Eropa
        if (category === 'timteng_inspired' || category === 'timteng_karakter') {
            const table = SPECIAL_PACKAGES[category];
            const tier = table[volumeMl];
            if (!tier) return { valid: false, error: 'Volume Timteng-Eropa hanya tersedia 30, 50, atau 100 ml.' };
            const btl = selectedBottle || { id: 'timteng-default', name: `Botol ${tier.bottleMl}ml`, ml: tier.bottleMl, stok: 99 };
            if (btl.id !== 'own-bottle' && btl.ml < volumeMl) {
                return { valid: false, error: `Ukuran botol (${btl.ml} ml) lebih kecil dari isi parfum (${volumeMl} ml).` };
            }
            if (btl.id !== 'own-bottle' && btl.stok <= 0) {
                return { valid: false, error: `Stok botol ${btl.name} sedang habis.` };
            }
            return {
                valid: true,
                price: tier.price,
                volumeMl: volumeMl,
                bottleMl: btl.ml,
                bottleName: btl.name,
                quality: category === 'timteng_karakter' ? 'Timteng-Eropa Karakter' : 'Timteng-Eropa Inspired',
                bibitMl: tier.bibitMl,
                pelarutMl: Math.max(0, volumeMl - tier.bibitMl),
                notesPromo: category === 'timteng_karakter'
                    ? KARAKTER_PRICING.bonusText
                    : 'Sudah termasuk botol + Garansi spray macet'
            };
        }

        // Kategori Karakter
        if (category === 'karakter') {
            const priceRow = KARAKTER_PRICING.harga[volumeMl];
            if (!priceRow || priceRow[quality] == null) {
                return { valid: false, error: `Varian ${quality} tidak tersedia untuk ukuran ${volumeMl} ml.` };
            }
            if (!selectedBottle) {
                return { valid: false, error: 'Silakan pilih varian botol Karakter atau opsi bawa botol sendiri.' };
            }
            if (selectedBottle.id !== 'own-bottle') {
                if (!selectedBottle.karakterAllowed) {
                    return { valid: false, error: 'Parfum Karakter hanya menggunakan botol seri Ori Kotak, Lelabo, atau PE.' };
                }
                if (selectedBottle.ml !== volumeMl) {
                    return { valid: false, error: `Untuk Karakter ${volumeMl} ml, pilih botol ukuran ${volumeMl} ml.` };
                }
                if (selectedBottle.stok <= 0) {
                    return { valid: false, error: `Stok botol ${selectedBottle.name} sedang habis.` };
                }
            }
            const bibit = KARAKTER_PRICING.bibitMl[volumeMl][quality];
            return {
                valid: true,
                price: priceRow[quality],
                volumeMl: volumeMl,
                bottleMl: selectedBottle.ml,
                bottleName: selectedBottle.name,
                quality: quality,
                bibitMl: bibit,
                pelarutMl: Math.max(0, volumeMl - bibit),
                notesPromo: KARAKTER_PRICING.bonusText
            };
        }

        // Kategori Inspired (Default)
        const tokoRow = INSPIRED_PRICING.botolToko[volumeMl];
        const sendiriRow = INSPIRED_PRICING.bawaBotolSendiri[volumeMl];
        if (!tokoRow || tokoRow[quality] == null) {
            return { valid: false, error: 'Kombinasi volume dan kualitas Inspired tidak valid.' };
        }
        if (!selectedBottle) {
            return { valid: false, error: 'Silakan pilih botol atau opsi bawa botol sendiri.' };
        }

        const bibit = INSPIRED_PRICING.bibitMl[volumeMl][quality];
        const pelarut = Math.max(0, volumeMl - bibit);

        // Jika bawa botol sendiri
        if (selectedBottle.id === 'own-bottle') {
            const finalPrice = sendiriRow[quality];
            return {
                valid: true,
                price: finalPrice,
                volumeMl: volumeMl,
                bottleMl: volumeMl,
                bottleName: 'Bawa Botol Sendiri',
                quality: quality,
                bibitMl: bibit,
                pelarutMl: pelarut,
                notesPromo: finalPrice >= 50000
                    ? 'Hemat! Berlaku tarif promo spesial Rp1.000/ml + Garansi spray'
                    : 'Garansi spray macet'
            };
        }

        // Validasi botol toko: tidak boleh lebih kecil dari volume parfum
        if (selectedBottle.ml < volumeMl) {
            return {
                valid: false,
                error: `Ukuran botol (${selectedBottle.ml} ml) tidak boleh lebih kecil dari volume parfum (${volumeMl} ml).`
            };
        }
        if (selectedBottle.stok <= 0) {
            return { valid: false, error: `Stok botol ${selectedBottle.name} sedang habis.` };
        }

        let finalPrice = 0;
        let isMixMatch = false;
        if (selectedBottle.ml === volumeMl) {
            finalPrice = tokoRow[quality];
        } else {
            // Mix & Match: isi lebih sedikit dari kapasitas botol -> Harga Bawa Botol + Harga Botol Satuan
            isMixMatch = true;
            finalPrice = sendiriRow[quality] + getHargaBotolSatuan(selectedBottle.ml);
        }

        return {
            valid: true,
            price: finalPrice,
            volumeMl: volumeMl,
            bottleMl: selectedBottle.ml,
            bottleName: selectedBottle.name,
            quality: quality,
            isMixMatch: isMixMatch,
            bibitMl: bibit,
            pelarutMl: pelarut,
            notesPromo: finalPrice >= 50000
                ? 'Hemat! Masuk kategori promo Rp1.000/ml + Garansi spray macet'
                : 'Garansi spray macet'
        };
    }

    // ---------------------------------------------------------------------------------
    // 4. SISTEM AUTENTIKASI MULTI-ROLE (ADMIN / KASIR / CUSTOMER) & KONSULTAN
    // ---------------------------------------------------------------------------------
    const DEFAULT_USERS = [
        {
            username: 'admin',
            password: '123',
            name: 'Headstore Bantul',
            role: 'admin',
            branch: 'Bantul (urBANtul)'
        },
        {
            username: 'kasir',
            password: '123',
            name: 'Store Consultant Bantul',
            role: 'kasir',
            branch: 'Bantul (urBANtul)'
        },
        {
            username: 'pelanggan',
            password: '123',
            name: 'Kakak Member urBANtul',
            role: 'customer',
            phone: '081234567890'
        }
    ];

    function getUsersDB() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.USERS_DB);
            if (raw) return JSON.parse(raw);
        } catch (e) { /* ignore */ }
        localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(DEFAULT_USERS));
        return [...DEFAULT_USERS];
    }

    function loginUser(username, password) {
        const cleanUser = String(username || '').trim().toLowerCase();
        const cleanPass = String(password || '').trim();
        const users = getUsersDB();
        const found = users.find(u => u.username.toLowerCase() === cleanUser && u.password === cleanPass);
        if (!found) {
            return { ok: false, message: 'Username atau password salah. Coba cek kembali.' };
        }
        const sessionData = {
            username: found.username,
            name: found.name,
            role: found.role,
            branch: found.branch || 'Bantul (urBANtul)',
            phone: found.phone || '',
            loginAt: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(sessionData));
        return { ok: true, user: sessionData };
    }

    function registerCustomer(name, username, phone, password) {
        const cleanUser = String(username || '').trim().toLowerCase();
        if (!name || !cleanUser || !password) {
            return { ok: false, message: 'Nama lengkap, username, dan password wajib diisi.' };
        }
        const users = getUsersDB();
        if (users.some(u => u.username.toLowerCase() === cleanUser)) {
            return { ok: false, message: 'Username sudah dipakai, silakan pilih username lain.' };
        }
        const newUser = {
            username: cleanUser,
            password: String(password).trim(),
            name: String(name).trim(),
            phone: String(phone || '').trim(),
            role: 'customer'
        };
        users.push(newUser);
        localStorage.setItem(STORAGE_KEYS.USERS_DB, JSON.stringify(users));
        return loginUser(cleanUser, password);
    }

    function getCurrentUser() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.USER);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function logoutUser(redirectUrl = 'login.html') {
        localStorage.removeItem(STORAGE_KEYS.USER);
        if (redirectUrl) window.location.href = redirectUrl;
    }

    function requireRole(allowedRoles) {
        const user = getCurrentUser();
        if (!user || !allowedRoles.includes(user.role)) {
            window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname.split('/').pop() || 'index.html');
            return null;
        }
        return user;
    }

    function getConsultantsRoster() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.CONSULTANTS);
            const list = raw ? JSON.parse(raw) : [];
            return Array.isArray(list) ? list : [];
        } catch (e) {
            return [];
        }
    }

    function saveConsultantsRoster(list) {
        localStorage.setItem(STORAGE_KEYS.CONSULTANTS, JSON.stringify(list));
    }

    function resolveConsultantPass(member) {
        return (member && typeof member.password === 'string' && member.password.length > 0)
            ? member.password
            : STORAGE_KEYS.DEFAULT_CONSULTANT_PASS;
    }

    function getConsultantList() {
        return getConsultantsRoster().filter(m => m && m.active !== false);
    }

    function getActiveConsultant() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEYS.ACTIVE_CONSULTANT);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    function logoutConsultant() {
        sessionStorage.removeItem(STORAGE_KEYS.ACTIVE_CONSULTANT);
    }

    function loginConsultant(identifier, password) {
        const cleanId = String(identifier || '').trim().toLowerCase();
        const cleanPass = String(password || '');

        if (!cleanId) {
            return { ok: false, message: 'Pilih atau masukkan nama/ID konsultan terlebih dahulu.' };
        }
        if (!cleanPass) {
            return { ok: false, message: 'Password wajib diisi (password awal: 123).' };
        }

        const roster = getConsultantsRoster();
        const found = roster.find(m =>
            m.active !== false && (
                String(m.name || '').trim().toLowerCase() === cleanId ||
                String(m.id || '').trim().toLowerCase() === cleanId
            )
        );

        if (!found) {
            return { ok: false, message: 'Konsultan tidak ditemukan atau statusnya nonaktif.' };
        }

        const expected = resolveConsultantPass(found);
        if (cleanPass !== expected) {
            return { ok: false, message: 'Password konsultan salah. Silakan coba lagi atau hubungi Kepala Toko.' };
        }

        const session = {
            id: found.id,
            name: found.name,
            roleTitle: found.roleTitle || 'Konsultan',
            code: found.code || '',
            mustChangePassword: expected === STORAGE_KEYS.DEFAULT_CONSULTANT_PASS,
            loginAt: new Date().toISOString()
        };
        sessionStorage.setItem(STORAGE_KEYS.ACTIVE_CONSULTANT, JSON.stringify(session));
        return { ok: true, consultant: session };
    }

    function changeConsultantPassword(identifier, currentPassword, newPassword, confirmPassword) {
        const cleanId = String(identifier || '').trim().toLowerCase();
        const oldPass = String(currentPassword || '');
        const nextPass = String(newPassword || '').trim();
        const confPass = String(confirmPassword || '').trim();

        if (!cleanId) {
            return { ok: false, message: 'Identitas konsultan tidak ditemukan.' };
        }

        const roster = getConsultantsRoster();
        const idx = roster.findIndex(m =>
            String(m.name || '').trim().toLowerCase() === cleanId ||
            String(m.id || '').trim().toLowerCase() === cleanId
        );

        if (idx === -1) {
            return { ok: false, message: 'Data konsultan tidak terdaftar.' };
        }

        const currentStored = resolveConsultantPass(roster[idx]);
        if (oldPass !== currentStored) {
            return { ok: false, message: 'Password saat ini tidak sesuai.' };
        }
        if (nextPass.length < 3) {
            return { ok: false, message: 'Password baru minimal 3 karakter.' };
        }
        if (nextPass !== confPass) {
            return { ok: false, message: 'Konfirmasi password baru tidak cocok.' };
        }

        roster[idx] = {
            ...roster[idx],
            password: nextPass,
            passwordUpdatedAt: new Date().toISOString()
        };
        saveConsultantsRoster(roster);

        const active = getActiveConsultant();
        if (active && active.id === roster[idx].id) {
            sessionStorage.setItem(STORAGE_KEYS.ACTIVE_CONSULTANT, JSON.stringify({
                ...active,
                mustChangePassword: nextPass === STORAGE_KEYS.DEFAULT_CONSULTANT_PASS
            }));
        }

        return { ok: true, message: 'Password pribadi konsultan berhasil diperbarui.' };
    }

    // ---------------------------------------------------------------------------------
    // 5. KERANJANG PELANGGAN & RIWAYAT TRANSAKSI POS / PENJUALAN
    // ---------------------------------------------------------------------------------
    function getCart() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.CART);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveCart(items) {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(items));
        window.dispatchEvent(new CustomEvent('upp:cart-updated', { detail: { count: getCartCount() } }));
    }

    function getCartCount() {
        return getCart().reduce((sum, item) => sum + (item.qty || 1), 0);
    }

    function addToCart(item) {
        const cart = getCart();
        const key = `${item.category}|${item.aromaNo}|${item.aromaName}|${item.volumeMl}|${item.quality}|${item.bottleId}`;
        const existingIdx = cart.findIndex(c => c.key === key);
        if (existingIdx !== -1) {
            cart[existingIdx].qty += (item.qty || 1);
        } else {
            cart.push({
                id: 'cart-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
                key: key,
                category: item.category,
                aromaNo: item.aromaNo || null,
                aromaName: item.aromaName,
                image: item.image || 'assets/images/placeholder.jpg',
                volumeMl: item.volumeMl,
                quality: item.quality,
                bottleId: item.bottleId,
                bottleName: item.bottleName,
                bottleMl: item.bottleMl,
                unitPrice: item.unitPrice,
                bibitMl: item.bibitMl || 0,
                pelarutMl: item.pelarutMl || 0,
                notesPromo: item.notesPromo || '',
                qty: item.qty || 1
            });
        }
        saveCart(cart);
        return cart;
    }

    function removeFromCart(cartItemId) {
        const cart = getCart().filter(c => c.id !== cartItemId);
        saveCart(cart);
        return cart;
    }

    function clearCart() {
        saveCart([]);
    }

    const SAMPLE_ORDERS = [
        {
            id: 'TRX-20261208-001',
            date: '2026-12-08T14:20:00+07:00',
            channel: 'POS Toko',
            branch: 'Bantul (urBANtul)',
            cashier: 'Store Consultant Bantul',
            customerName: 'Kakak Rina',
            paymentMethod: 'QRIS',
            totalAmount: 135000,
            totalBibitMl: 25,
            items: [
                { category: 'karakter', aromaName: 'Eternal Dream', volumeMl: 30, quality: 'Serena', bottleName: 'Lelabo 30', qty: 1, unitPrice: 135000, bibitMl: 25 }
            ]
        },
        {
            id: 'TRX-20261208-002',
            date: '2026-12-08T19:45:00+07:00',
            channel: 'POS Toko',
            branch: 'Bantul (urBANtul)',
            cashier: 'Store Consultant Bantul',
            customerName: 'Mas Dimas',
            paymentMethod: 'Tunai',
            totalAmount: 90000,
            totalBibitMl: 65,
            items: [
                { category: 'inspired', aromaName: 'Dior Sauvage', volumeMl: 50, quality: 'Tinca', bottleName: 'Credo 50', qty: 1, unitPrice: 50000, bibitMl: 40 },
                { category: 'booster', aromaName: 'BO1 Booster', volumeMl: 25, quality: 'Booster Layering', bottleName: 'Chanel 25ml', qty: 1, unitPrice: 40000, bibitMl: 10 }
            ]
        },
        {
            id: 'TRX-20261209-001',
            date: '2026-12-09T09:15:00+07:00',
            channel: 'Online Web',
            branch: 'Bantul (urBANtul)',
            cashier: 'Sistem Web',
            customerName: 'Kakak Aulia',
            paymentMethod: 'QRIS',
            totalAmount: 175000,
            totalBibitMl: 55,
            items: [
                { category: 'karakter', aromaName: 'Classy Way', volumeMl: 50, quality: 'Limpida', bottleName: 'Ori Kotak 50', qty: 1, unitPrice: 150000, bibitMl: 40 },
                { category: 'malam', aromaName: 'Switzal', volumeMl: 35, quality: 'Parfum Malam', bottleName: 'Lux 35', qty: 1, unitPrice: 25000, bibitMl: 15 }
            ]
        }
    ];

    function getOrders() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
            if (raw) return JSON.parse(raw);
        } catch (e) { /* ignore */ }
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SAMPLE_ORDERS));
        return [...SAMPLE_ORDERS];
    }

    function recordOrder(orderPayload) {
        const orders = getOrders();
        const now = new Date();
        const pad = n => String(n).padStart(2, '0');
        const dateCode = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
        const seq = String(orders.length + 1).padStart(3, '0');

        let totalAmount = 0;
        let totalBibitMl = 0;

        (orderPayload.items || []).forEach(item => {
            const qty = item.qty || 1;
            totalAmount += (item.unitPrice || 0) * qty;
            totalBibitMl += (item.bibitMl || 0) * qty;
            if (item.bottleId) {
                decrementBottleStock(item.bottleId, qty);
            }
        });

        const newOrder = {
            id: `TRX-${dateCode}-${seq}`,
            date: now.toISOString(),
            channel: orderPayload.channel || 'POS Toko',
            branch: orderPayload.branch || 'Bantul (urBANtul)',
            cashier: orderPayload.cashier || 'Kasir',
            consultantName: orderPayload.consultantName || '',
            servedByName: orderPayload.servedByName || '',
            servedByRole: orderPayload.servedByRole || '',
            customerName: orderPayload.customerName || 'Pelanggan Umum',
            paymentMethod: orderPayload.paymentMethod || 'QRIS',
            notes: orderPayload.notes || '',
            totalAmount: totalAmount,
            totalBibitMl: totalBibitMl,
            items: orderPayload.items || []
        };

        orders.unshift(newOrder);
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
        return newOrder;
    }

    function formatRupiah(angka) {
        return 'Rp' + Number(angka || 0).toLocaleString('id-ID');
    }

    // Ekspor ke global window.UPP (dan juga window untuk kompatibilitas helper)
    const exportedAPI = {
        INSPIRED_PRICING,
        KARAKTER_PRICING,
        SPECIAL_PACKAGES,
        getHargaBotolSatuan,
        addTwoMonthsIsoDateStr,
        evaluateCustomAromaStatus,
        getEndOfNextMonthStr,
        getStoreNewCustomAromas,
        saveStoreNewCustomAromas,
        addStoreNewCustomAroma,
        getStorePromoNaOverrides,
        saveStorePromoNaOverrides,
        clearStorePromoNaOverrides,
        getBottles,
        saveBottles,
        updateBottleStock,
        decrementBottleStock,
        resetBottlesStock,
        calculatePerfumeOrder,
        loginUser,
        registerCustomer,
        getCurrentUser,
        logoutUser,
        requireRole,
        getConsultantList,
        getActiveConsultant,
        logoutConsultant,
        loginConsultant,
        changeConsultantPassword,
        getCart,
        saveCart,
        getCartCount,
        addToCart,
        removeFromCart,
        clearCart,
        getOrders,
        recordOrder,
        formatRupiah
    };

    global.UPP = exportedAPI;
    global.addTwoMonthsIsoDateStr = addTwoMonthsIsoDateStr;
    global.evaluateCustomAromaStatus = evaluateCustomAromaStatus;
    global.getEndOfNextMonthStr = getEndOfNextMonthStr;
    global.getStoreNewCustomAromas = getStoreNewCustomAromas;
    global.saveStoreNewCustomAromas = saveStoreNewCustomAromas;
    global.addStoreNewCustomAroma = addStoreNewCustomAroma;
    global.getStorePromoNaOverrides = getStorePromoNaOverrides;
    global.saveStorePromoNaOverrides = saveStorePromoNaOverrides;
    global.clearStorePromoNaOverrides = clearStorePromoNaOverrides;
})(window);
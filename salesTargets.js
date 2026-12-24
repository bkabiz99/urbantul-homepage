// ============================================================================
// urBANtul — Mesin Target Penjualan & Akun Konsultan
// ============================================================================
const UPP_TARGETS = (() => {
    const TARGETS_KEY = 'upp_sales_targets_v1';
    const CREDENTIALS_KEY = 'upp_consultant_credentials_v1';
    const ROSTER_KEY = 'upp_consultants_v1';

    const DEFAULT_ROSTER = [
        { id: 'stf-anna', name: 'Anna', roleTitle: 'Kepala Toko', active: true },
        { id: 'stf-frista', name: 'Frista', roleTitle: 'Asisten Kepala Toko', active: true },
        { id: 'stf-rian', name: 'Rian', roleTitle: 'Asisten Kepala Toko', active: true },
        { id: 'stf-ikhfa', name: 'Ikhfa', roleTitle: 'Kasir', active: true },
        { id: 'stf-imka', name: 'Imka', roleTitle: 'Kasir', active: true },
        { id: 'stf-ziah', name: 'Ziah', roleTitle: 'Kasir', active: true },
        { id: 'stf-aam', name: "A'am", roleTitle: 'Konsultan', active: true },
        { id: 'stf-agung', name: 'Agung', roleTitle: 'Konsultan', active: true },
        { id: 'stf-ardi', name: 'Ardi', roleTitle: 'Konsultan', active: true },
        { id: 'stf-firzi', name: 'Firzi', roleTitle: 'Konsultan', active: true },
        { id: 'stf-mega', name: 'Mega', roleTitle: 'Konsultan', active: true },
        { id: 'stf-putri', name: 'Putri', roleTitle: 'Konsultan', active: true },
        { id: 'stf-retno', name: 'Retno', roleTitle: 'Konsultan', active: true },
        { id: 'stf-reo', name: 'Reo', roleTitle: 'Lainnya', customRoleDetail: 'R&D', active: true }
    ];

    function slugUsername(name) {
        return String(name || '')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '.')
            .replace(/^\.+|\.+$/g, '');
    }

    function ensureDefaultRosterAndAccounts() {
        let roster = [];
        try {
            roster = JSON.parse(localStorage.getItem(ROSTER_KEY) || '[]');
        } catch (e) {
            roster = [];
        }
        if (!Array.isArray(roster) || roster.length === 0) {
            roster = DEFAULT_ROSTER.map(r => ({ ...r }));
            localStorage.setItem(ROSTER_KEY, JSON.stringify(roster));
        }

        let creds = {};
        try {
            creds = JSON.parse(localStorage.getItem(CREDENTIALS_KEY) || '{}');
        } catch (e) {
            creds = {};
        }

        // Password awal '123' untuk semua anggota (khusus portofolio/demo).
        // Pimpinan toko TIDAK mengekspos atau mengintip password akun konsultan.
        let changed = false;
        roster.forEach(member => {
            const uname = slugUsername(member.name);
            if (!creds[member.id]) {
                creds[member.id] = {
                    staffId: member.id,
                    username: uname,
                    passwordHash: btoa('123'), // demo saja; ganti dengan hash aman di produksi
                    mustChangePassword: false
                };
                changed = true;
            }
        });
        if (changed) {
            localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(creds));
        }
        return roster;
    }

    function authenticateConsultant(usernameOrName, password) {
        ensureDefaultRosterAndAccounts();
        const roster = JSON.parse(localStorage.getItem(ROSTER_KEY) || '[]');
        let creds = {};
        try {
            creds = JSON.parse(localStorage.getItem(CREDENTIALS_KEY) || '{}');
        } catch (e) {
            creds = {};
        }

        const q = String(usernameOrName || '').trim().toLowerCase();
        const matchedMember = roster.find(m =>
            m.active !== false && (
                m.name.toLowerCase() === q ||
                slugUsername(m.name) === q
            )
        );
        if (!matchedMember) {
            return { ok: false, error: 'Akun konsultan/anggota tidak ditemukan.' };
        }

        const acc = creds[matchedMember.id];
        if (!acc || acc.passwordHash !== btoa(String(password || ''))) {
            return { ok: false, error: 'Password salah.' };
        }

        return {
            ok: true,
            user: {
                id: acc.username,
                staffId: matchedMember.id,
                name: matchedMember.name,
                role: 'consultant',
                roleTitle: matchedMember.roleTitle || 'Konsultan',
                customRoleDetail: matchedMember.customRoleDetail || ''
            }
        };
    }

    function changeOwnPassword(staffId, oldPassword, newPassword) {
        ensureDefaultRosterAndAccounts();
        if (!newPassword || String(newPassword).length < 3) {
            return { ok: false, error: 'Password baru minimal 3 karakter.' };
        }
        const creds = JSON.parse(localStorage.getItem(CREDENTIALS_KEY) || '{}');
        const acc = creds[staffId];
        if (!acc) return { ok: false, error: 'Akun tidak ditemukan.' };
        if (acc.passwordHash !== btoa(String(oldPassword || ''))) {
            return { ok: false, error: 'Password lama tidak sesuai.' };
        }
        acc.passwordHash = btoa(String(newPassword));
        creds[staffId] = acc;
        localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(creds));
        return { ok: true };
    }

    // Mengembalikan metadata akun tanpa password (agar kepala toko tidak bisa melihat password)
    function getPublicAccountInfoForLeader() {
        const roster = ensureDefaultRosterAndAccounts();
        const creds = JSON.parse(localStorage.getItem(CREDENTIALS_KEY) || '{}');
        return roster.map(m => ({
            staffId: m.id,
            name: m.name,
            roleTitle: m.roleTitle || 'Konsultan',
            username: creds[m.id] ? creds[m.id].username : slugUsername(m.name),
            passwordHidden: true // Privasi: password hanya diketahui pemilik akun
        }));
    }

    function loadTargetsStore() {
        ensureDefaultRosterAndAccounts();
        try {
            const raw = JSON.parse(localStorage.getItem(TARGETS_KEY) || 'null');
            if (raw && typeof raw === 'object') {
                return {
                    globalRules: Array.isArray(raw.globalRules) ? raw.globalRules : [],
                    individualRules: raw.individualRules && typeof raw.individualRules === 'object'
                        ? raw.individualRules
                        : {}
                };
            }
        } catch (e) {}
        return { globalRules: [], individualRules: {} };
    }

    function saveTargetsStore(store) {
        localStorage.setItem(TARGETS_KEY, JSON.stringify({
            globalRules: Array.isArray(store.globalRules) ? store.globalRules : [],
            individualRules: store.individualRules && typeof store.individualRules === 'object'
                ? store.individualRules
                : {}
        }));
    }

    /**
     * Struktur 1 aturan target:
     * {
     *   id: string,
     *   targetGroup: 'BO' | 'NA' | 'PM' | 'TE' | 'FS' | 'KARAKTER',
     *   volumeMl: number | null,          // null = semua volume (kecuali Karakter 15ml otomatis dikecualikan)
     *   quality: string | null,           // 'Limpida' | 'Serena' | 'Mista' | 'Prima' | 'Eccellenza' | 'Ultima' | null
     *   pricingScope: 'ANY' | 'REGULAR_ONLY' | 'NA_ONLY', // 'REGULAR_ONLY' -> Karakter 100ml reguler/NA masuk, 100ml TE tidak
     *   targetBottles: number | null,     // target jumlah botol (termasuk BTS)
     *   targetMl: number | null           // target total ml (bisa dipakai sendiri atau berdampingan dgn targetBottles)
     * }
     */
    function setGlobalRules(rules) {
        const store = loadTargetsStore();
        store.globalRules = rules;
        saveTargetsStore(store);
    }

    function setIndividualRules(staffId, rules) {
        const store = loadTargetsStore();
        store.individualRules[staffId] = rules;
        saveTargetsStore(store);
    }

    function getEffectiveRulesForStaff(staffId) {
        const store = loadTargetsStore();
        const custom = store.individualRules[staffId];
        // Jika individu punya daftar target khusus, pakai target khususnya; jika tidak, pakai "Tetapkan Semua"
        if (Array.isArray(custom) && custom.length > 0) {
            return { source: 'individual', rules: custom };
        }
        return { source: 'global', rules: store.globalRules };
    }

    function normalizeOrderItemTags(item) {
        const cat = String(item.category || '').toLowerCase();
        const name = String(item.aromaName || '').toLowerCase();
        const note = String(item.notesPromo || '').toLowerCase();
        const vol = Number(item.volumeMl) || 0;
        const qual = String(item.quality || '');

        const isBooster = cat === 'booster' || name.includes('booster') || /\bbo[1-4]\b/i.test(name);
        const isMalam = cat === 'malam' || name.includes('parfum malam');
        const isFs = cat.startsWith('flashsale') || name.includes('flash sale');
        const isTe = cat.startsWith('timteng') || /\b(te|timteng)\b/i.test(name) || /\bte\b/i.test(note);
        const isNa = name.includes('(na)') || note.includes('na') || (isBooster && note.includes('na karakter'));
        const isKarakter = cat === 'karakter' || cat === 'timteng_karakter' || (isBooster && note.includes('na karakter'));
        const isInspired = cat === 'inspired' || cat === 'timteng_inspired' || cat === 'flashsale_inspired';

        // Inspired tidak masuk target penjualan; Karakter 15ml dikecualikan dari target penjualan
        const isExcludedFromTargets = (isInspired && !isTe && !isFs && !isNa) || (isKarakter && vol === 15);

        return {
            vol,
            qual,
            isBooster,
            isMalam,
            isFs,
            isTe,
            isNa,
            isKarakter,
            isExcludedFromTargets
        };
    }

    function itemMatchesRule(item, rule) {
        const meta = normalizeOrderItemTags(item);
        if (meta.isExcludedFromTargets) return false;

        const grp = String(rule.targetGroup || '').toUpperCase();
        if (grp === 'BO' && !meta.isBooster) return false;
        if (grp === 'NA' && !meta.isNa) return false;
        if (grp === 'PM' && !meta.isMalam) return false;
        if (grp === 'TE' && !meta.isTe) return false;
        if (grp === 'FS' && !meta.isFs) return false;
        if (grp === 'KARAKTER' && !meta.isKarakter) return false;

        if (rule.volumeMl && Number(rule.volumeMl) > 0 && meta.vol !== Number(rule.volumeMl)) {
            return false;
        }
        if (rule.quality && rule.quality !== 'ALL' && meta.qual.toLowerCase() !== String(rule.quality).toLowerCase()) {
            return false;
        }

        const scope = rule.pricingScope || 'ANY';
        if (scope === 'REGULAR_ONLY' && meta.isTe) {
            return false; // contoh: karakter reguler 100ml tidak menghitung 100ml TE
        }
        if (scope === 'NA_ONLY' && !meta.isNa) {
            return false; // contoh: NA karakter 700ml wajib berstatus NA
        }

        return true;
    }

    function evaluateStaffTargets(staffId, orders) {
        const { source, rules } = getEffectiveRulesForStaff(staffId);
        const staffOrders = (orders || []).filter(o => o.servedByStaffId === staffId);

        const breakdown = rules.map(rule => {
            let achievedBottles = 0;
            let achievedMl = 0;

            staffOrders.forEach(order => {
                (order.items || []).forEach(item => {
                    if (itemMatchesRule(item, rule)) {
                        const qty = Number(item.qty) || 1;
                        const vol = Number(item.volumeMl) || 0;
                        achievedBottles += qty;
                        achievedMl += vol * qty; // BTS maupun botol rak tetap dihitung volumenya
                    }
                });
            });

            const reqBottles = rule.targetBottles && Number(rule.targetBottles) > 0 ? Number(rule.targetBottles) : null;
            const reqMl = rule.targetMl && Number(rule.targetMl) > 0 ? Number(rule.targetMl) : null;

            const bottlesDone = reqBottles ? achievedBottles >= reqBottles : true;
            const mlDone = reqMl ? achievedMl >= reqMl : true;
            const isCompleted = (reqBottles || reqMl) ? (bottlesDone && mlDone) : false;

            return {
                rule,
                achievedBottles,
                achievedMl,
                reqBottles,
                reqMl,
                bottlesDone,
                mlDone,
                isCompleted
            };
        });

        return { source, breakdown };
    }

    return {
        ensureDefaultRosterAndAccounts,
        authenticateConsultant,
        changeOwnPassword,
        getPublicAccountInfoForLeader,
        loadTargetsStore,
        setGlobalRules,
        setIndividualRules,
        getEffectiveRulesForStaff,
        evaluateStaffTargets
    };
})();
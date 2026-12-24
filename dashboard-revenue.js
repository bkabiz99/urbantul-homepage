/**
 * dashboard-revenue.js
 * Modul terpisah untuk Tab 6: Rekap Pendapatan Harian, Shift & Grafik Interaktif
 * Mendukung 6 kategori: Total Pendapatan, Sales Booster (BO), PM, FS, NA, TE
 */
(function () {
    const REVENUE_TARGET_KEY = 'upp_daily_revenue_targets_v2';
    const REVENUE_OVERRIDE_KEY = 'upp_shift_revenue_overrides_v2';

    const CATEGORIES = [
        { id: 'TOTAL', label: '1. Total Pendapatan', shortLabel: 'Total Pendapatan', isTotal: true },
        { id: 'BO', label: '2. Sales Booster (BO)', shortLabel: 'Sales Booster', isTotal: false },
        { id: 'PM', label: '3. Sales PM (Parfum Malam)', shortLabel: 'Sales PM', isTotal: false },
        { id: 'FS', label: '4. Sales FS (Flash Sale)', shortLabel: 'Sales FS', isTotal: false },
        { id: 'NA', label: '5. Sales NA (New Arrival)', shortLabel: 'Sales NA', isTotal: false },
        { id: 'TE', label: '6. Sales TE (Timteng & Eropa)', shortLabel: 'Sales TE', isTotal: false }
    ];

    let revPeriodFilter = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    let revCategoryFilter = 'TOTAL';
    let revChartInstance = null;

    function getCategoryMeta(catId) {
        return CATEGORIES.find(c => c.id === catId) || CATEGORIES[0];
    }

    function loadRevenueTarget(monthStr, catId) {
        try {
            const all = JSON.parse(localStorage.getItem(REVENUE_TARGET_KEY) || '{}');
            const cfg = (all[monthStr] && all[monthStr][catId]) || {};
            const [yr, mo] = monthStr.split('-').map(Number);
            const daysInMonth = new Date(yr, mo, 0).getDate();
            return {
                dailyTarget: Math.max(0, Number(cfg.dailyTarget) || 0),
                monthlyTarget: Math.max(0, Number(cfg.monthlyTarget) || 0),
                daysInMonth
            };
        } catch (e) {
            return { dailyTarget: 0, monthlyTarget: 0, daysInMonth: 30 };
        }
    }

    function saveRevenueTarget(monthStr, catId, dailyTarget, monthlyTarget) {
        let all = {};
        try { all = JSON.parse(localStorage.getItem(REVENUE_TARGET_KEY) || '{}'); } catch (e) {}
        if (!all[monthStr]) all[monthStr] = {};
        all[monthStr][catId] = {
            dailyTarget: Math.max(0, Number(dailyTarget) || 0),
            monthlyTarget: Math.max(0, Number(monthlyTarget) || 0)
        };
        localStorage.setItem(REVENUE_TARGET_KEY, JSON.stringify(all));
    }

    function loadShiftOverrides(monthStr, catId) {
        try {
            const all = JSON.parse(localStorage.getItem(REVENUE_OVERRIDE_KEY) || '{}');
            return (all[monthStr] && all[monthStr][catId]) ? all[monthStr][catId] : {};
        } catch (e) {
            return {};
        }
    }

    function saveShiftOverrideDay(monthStr, catId, dayNum, shiftKey, val) {
        let all = {};
        try { all = JSON.parse(localStorage.getItem(REVENUE_OVERRIDE_KEY) || '{}'); } catch (e) {}
        if (!all[monthStr]) all[monthStr] = {};
        if (!all[monthStr][catId]) all[monthStr][catId] = {};
        if (!all[monthStr][catId][dayNum]) all[monthStr][catId][dayNum] = {};

        if (val === null || val === '') {
            delete all[monthStr][catId][dayNum][shiftKey];
        } else {
            all[monthStr][catId][dayNum][shiftKey] = Math.max(0, Number(val) || 0);
        }
        localStorage.setItem(REVENUE_OVERRIDE_KEY, JSON.stringify(all));
    }

    function parseOrderDateTime(order) {
        const raw = order.date || order.createdAt || '';
        const d = new Date(raw);
        if (!Number.isNaN(d.getTime())) return d;

        const m = /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:[,\s]+(\d{1,2})[:.](\d{1,2}))?/.exec(String(order.createdAt || ''));
        if (m) {
            return new Date(
                Number(m[3]),
                Number(m[2]) - 1,
                Number(m[1]),
                m[4] !== undefined ? Number(m[4]) : 12,
                m[5] !== undefined ? Number(m[5]) : 0
            );
        }
        return null;
    }

    function getShiftKeyByHour(hour) {
        if (hour >= 8 && hour < 13) return 'pagi';
        if (hour >= 13 && hour < 18) return 'siang';
        return 'malam'; // 18:00 - 23:59 & closing
    }

    // Fallback pemetaan kategori otomatis untuk data dari december_orders.js
    function resolveItemCategory(it, classifyItemFn) {
        if (typeof classifyItemFn === 'function') {
            const res = classifyItemFn(it);
            if (res) return res;
        }
        const cat = String(it.category || '').trim().toUpperCase();
        if (cat === 'BO' || cat.includes('BOOSTER')) return 'BO';
        if (cat === 'PM' || cat.includes('PARFUM MALAM')) return 'PM';
        if (cat === 'FS' || cat.includes('FLASH SALE')) return 'FS';
        if (cat === 'NA' || cat.includes('NEW ARRIVAL')) return 'NA';
        if (cat === 'TE' || cat.includes('TIMTENG') || cat.includes('EROPA')) return 'TE';
        return null;
    }

    function computeMonthlyShiftRecap(orders, monthStr, catId, classifyItemFn) {
        const targetCfg = loadRevenueTarget(monthStr, catId);
        const overrides = loadShiftOverrides(monthStr, catId);
        const [yr, mo] = monthStr.split('-').map(Number);
        const daysInMonth = new Date(yr, mo, 0).getDate();
        const monthNamesShort = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
        const moLabel = monthNamesShort[mo - 1] || '';

        const rows = [];
        for (let day = 1; day <= daysInMonth; day++) {
            rows.push({
                day,
                label: `${day}-${moLabel}`,
                pagi: 0, siang: 0, malam: 0,
                btlPagi: 0, btlSiang: 0, btlMalam: 0,
                isOverridden: { pagi: false, siang: false, malam: false }
            });
        }

        const isTotal = catId === 'TOTAL';

        orders.forEach(o => {
            const dt = parseOrderDateTime(o);
            if (!dt) return;
            const ordMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
            if (ordMonth !== monthStr) return;

            const dayIdx = dt.getDate() - 1;
            const row = rows[dayIdx];
            if (!row) return;

            const sh = getShiftKeyByHour(dt.getHours());
            const shBtlKey = sh === 'pagi' ? 'btlPagi' : (sh === 'siang' ? 'btlSiang' : 'btlMalam');

            if (isTotal) {
                row[sh] += Number(o.totalAmount) || 0;
                const totalQty = (o.items || []).reduce((s, it) => s + Math.max(1, Number(it.qty) || 1), 0);
                row[shBtlKey] += totalQty;
            } else {
                (o.items || []).forEach(it => {
                    const typeKey = resolveItemCategory(it, classifyItemFn);
                    if (typeKey !== catId) return;
                    const qty = Math.max(1, Number(it.qty) || 1);
                    const unitPrice = Number(it.unitPrice) || 0;
                    row[sh] += unitPrice * qty;
                    row[shBtlKey] += qty;
                });
            }
        });

        // Terapkan override manual jika ada
        rows.forEach(r => {
            const ov = overrides[r.day];
            if (ov) {
                ['pagi', 'siang', 'malam'].forEach(sk => {
                    if (ov[sk] !== undefined && ov[sk] !== null) {
                        r[sk] = Number(ov[sk]) || 0;
                        r.isOverridden[sk] = true;
                    }
                });
            }
            r.total = r.pagi + r.siang + r.malam;
            r.totalBtl = r.btlPagi + r.btlSiang + r.btlMalam;
            r.target = targetCfg.dailyTarget;
            r.pct = r.target > 0 ? Math.round(((r.total - r.target) / r.target) * 100) : null;
            r.diff = r.target > 0 ? (r.total - r.target) : null;
        });

        const maxPagi = Math.max(0, ...rows.map(r => r.pagi));
        const maxSiang = Math.max(0, ...rows.map(r => r.siang));
        const maxMalam = Math.max(0, ...rows.map(r => r.malam));
        const maxTotal = Math.max(0, ...rows.map(r => r.total));

        const sumPagi = rows.reduce((s, r) => s + r.pagi, 0);
        const sumSiang = rows.reduce((s, r) => s + r.siang, 0);
        const sumMalam = rows.reduce((s, r) => s + r.malam, 0);
        const sumTotal = sumPagi + sumSiang + sumMalam;
        const sumBottles = rows.reduce((s, r) => s + r.totalBtl, 0);

        const first14 = rows.slice(0, 14);
        const restDays = rows.slice(14);
        const meanFirst14 = first14.length ? Math.round(first14.reduce((s, r) => s + r.total, 0) / first14.length) : 0;
        const meanSecond14 = restDays.length ? Math.round(restDays.reduce((s, r) => s + r.total, 0) / restDays.length) : 0;

        const hasMonthlyTarget = targetCfg.monthlyTarget > 0;
        const sisaTarget = hasMonthlyTarget ? (targetCfg.monthlyTarget - sumTotal) : 0;
        const now = new Date();
        const currentMoStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const remainingDays = monthStr === currentMoStr
            ? Math.max(1, daysInMonth - now.getDate() + 1)
            : 1;
        const needPerDay = (hasMonthlyTarget && sisaTarget > 0) ? Math.ceil(sisaTarget / remainingDays) : 0;

        return {
            rows,
            targetCfg,
            hasMonthlyTarget,
            sumPagi, sumSiang, sumMalam, sumTotal, sumBottles,
            maxPagi, maxSiang, maxMalam, maxTotal,
            meanFirst14, meanSecond14,
            sisaTarget, remainingDays, needPerDay
        };
    }

    window.UPP_REVENUE = {
        renderTab: function (panel, orders, formatRupiahFn, classifyItemFn, rerenderFn) {
            // Otomatis gabungkan data transaksi lama dengan window.DECEMBER_ORDERS
            const decOrders = Array.isArray(window.DECEMBER_ORDERS) ? window.DECEMBER_ORDERS : [];
            const mergedOrders = [...(Array.isArray(orders) ? orders : []), ...decOrders];

            const catMeta = getCategoryMeta(revCategoryFilter);
            const recap = computeMonthlyShiftRecap(mergedOrders, revPeriodFilter, revCategoryFilter, classifyItemFn);
            const fmtCell = (rp, btl, isOv) => {
                if (rp === 0 && btl === 0) return '';
                const btlTag = (!catMeta.isTotal && btl > 0) ? `<br><small style="color:#6E655F;font-weight:400;">(${btl} btl)</small>` : '';
                return `${formatRupiahFn(rp)}${isOv ? ' *' : ''}${btlTag}`;
            };

            panel.innerHTML = `
                <div class="ach-toolbar" style="margin-bottom:16px;">
                    <div class="ach-filter-group">
                        <label for="revMonthPicker" style="font-size:13px;font-weight:700;">Bulan:</label>
                        <input type="month" id="revMonthPicker" class="dash-input" style="min-width:155px;" value="${revPeriodFilter}">

                        <label for="revCategoryPicker" style="font-size:13px;font-weight:700;">Laporan:</label>
                        <select id="revCategoryPicker" class="dash-input" style="min-width:215px;font-weight:600;">
                            ${CATEGORIES.map(c => `<option value="${c.id}"${c.id === revCategoryFilter ? ' selected' : ''}>${c.label}</option>`).join('')}
                        </select>
                    </div>
                    <form id="formRevTargets" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                        <label style="font-size:12px;font-weight:700;">Target/Hari (Rp):
                            <input type="number" id="inpRevDailyTarget" class="dash-input" style="width:125px;padding:6px 10px;" min="0" step="50000" value="${recap.targetCfg.dailyTarget}">
                        </label>
                        <label style="font-size:12px;font-weight:700;">Target Bulan (Rp):
                            <input type="number" id="inpRevMonthlyTarget" class="dash-input" style="width:135px;padding:6px 10px;" min="0" step="100000" value="${recap.targetCfg.monthlyTarget}">
                        </label>
                        <button type="submit" class="nav-pill-auth" style="border:none;cursor:pointer;padding:7px 14px;font-size:12.5px;">Simpan Target</button>
                    </form>
                </div>

                <section class="kpi-grid" style="margin-bottom:18px;">
                    <div class="kpi-card">
                        <span class="kpi-label">${catMeta.shortLabel} Bulan Ini</span>
                        <span class="kpi-value">${formatRupiahFn(recap.sumTotal)}</span>
                        <span class="kpi-sub">${recap.sumBottles} botol terjual &bull; Target: ${recap.hasMonthlyTarget ? formatRupiahFn(recap.targetCfg.monthlyTarget) : 'Belum diset (0)'}</span>
                    </div>
                    <div class="kpi-card">
                        <span class="kpi-label">Sisa Target Bulanan</span>
                        <span class="kpi-value" style="color:${!recap.hasMonthlyTarget ? '#6E655F' : (recap.sisaTarget > 0 ? '#B91C1C' : '#166534')};">
                            ${!recap.hasMonthlyTarget ? '-' : `${recap.sisaTarget > 0 ? '-' : '+'}${formatRupiahFn(Math.abs(recap.sisaTarget))}`}
                        </span>
                        <span class="kpi-sub">${!recap.hasMonthlyTarget ? 'Isi target di atas untuk melacak sisa' : (recap.sisaTarget > 0 ? `Butuh ${formatRupiahFn(recap.needPerDay)} / hari (${recap.remainingDays} hari)` : 'Target bulanan tercapai!')}</span>
                    </div>
                    <div class="kpi-card">
                        <span class="kpi-label">Rata-rata 14 Hari Pertama</span>
                        <span class="kpi-value">${formatRupiahFn(recap.meanFirst14)}</span>
                        <span class="kpi-sub">Mean hari 15+: ${formatRupiahFn(recap.meanSecond14)}</span>
                    </div>
                    <div class="kpi-card">
                        <span class="kpi-label">Kontribusi per Shift</span>
                        <span class="kpi-value" style="font-size:15px;">Pagi: ${formatRupiahFn(recap.sumPagi)}</span>
                        <span class="kpi-sub">Siang: ${formatRupiahFn(recap.sumSiang)} &bull; Malam: ${formatRupiahFn(recap.sumMalam)}</span>
                    </div>
                </section>

                <div style="background:#FFF;border:1px solid var(--border-soft);border-radius:14px;padding:16px;margin-bottom:18px;">
                    <h3 style="margin:0 0 12px;font-size:16px;color:var(--obsidian);">Grafik ${catMeta.shortLabel} &amp; Performa Shift</h3>
                    <div style="position:relative;height:320px;width:100%;">
                        <canvas id="revShiftChart"></canvas>
                    </div>
                </div>

                <p style="font-size:12px;color:#6E655F;margin:0 0 8px;">
                    Menampilkan: <strong>${catMeta.shortLabel}</strong> &bull; Otomatis dari transaksi POS &amp; Web (<strong>Pagi: 08–13</strong>, <strong>Siang: 13–18</strong>, <strong>Malam: 18–23+</strong>). Klik angka shift untuk koreksi manual.
                </p>

                <div class="dash-table-wrap">
                    <table class="dash-table" style="font-size:12.5px;">
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Shift Pagi</th>
                                <th>Shift Siang</th>
                                <th>Shift Malam</th>
                                <th>Total</th>
                                <th>Target</th>
                                <th>Persentase</th>
                                <th>Selisih</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${recap.rows.map(r => {
                                const isMaxPagi = r.pagi > 0 && r.pagi === recap.maxPagi;
                                const isMaxSiang = r.siang > 0 && r.siang === recap.maxSiang;
                                const isMaxMalam = r.malam > 0 && r.malam === recap.maxMalam;
                                const isMaxTotal = r.total > 0 && r.total === recap.maxTotal;
                                return `
                                    <tr>
                                        <td><strong>${r.label}</strong></td>
                                        <td data-ov-day="${r.day}" data-ov-shift="pagi" style="cursor:pointer;${isMaxPagi ? 'color:#DC2626;font-weight:700;' : ''}" title="Klik untuk edit manual">${fmtCell(r.pagi, r.btlPagi, r.isOverridden.pagi)}</td>
                                        <td data-ov-day="${r.day}" data-ov-shift="siang" style="cursor:pointer;${isMaxSiang ? 'color:#DC2626;font-weight:700;' : ''}" title="Klik untuk edit manual">${fmtCell(r.siang, r.btlSiang, r.isOverridden.siang)}</td>
                                        <td data-ov-day="${r.day}" data-ov-shift="malam" style="cursor:pointer;${isMaxMalam ? 'color:#DC2626;font-weight:700;' : ''}" title="Klik untuk edit manual">${fmtCell(r.malam, r.btlMalam, r.isOverridden.malam)}</td>
                                        <td style="font-weight:700;${isMaxTotal ? 'color:#DC2626;' : ''}">${fmtCell(r.total, r.totalBtl, false)}</td>
                                        <td>${r.target > 0 ? formatRupiahFn(r.target) : '-'}</td>
                                        <td style="font-weight:700;color:${r.pct === null || r.total === 0 ? '#9CA3AF' : (r.pct >= 0 ? '#166534' : '#DC2626')};">${r.pct === null || r.total === 0 ? '-' : `${r.pct}%`}</td>
                                        <td style="color:${r.diff === null || r.total === 0 ? '#9CA3AF' : (r.diff >= 0 ? '#166534' : '#DC2626')};">${r.diff === null || r.total === 0 ? '-' : formatRupiahFn(r.diff)}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                        <tfoot>
                            <tr style="background:#FAF8F5;font-weight:700;">
                                <td>Total</td>
                                <td>${formatRupiahFn(recap.sumPagi)}</td>
                                <td>${formatRupiahFn(recap.sumSiang)}</td>
                                <td>${formatRupiahFn(recap.sumMalam)}</td>
                                <td>${formatRupiahFn(recap.sumTotal)}${!catMeta.isTotal ? ` (${recap.sumBottles} btl)` : ''}</td>
                                <td>${recap.hasMonthlyTarget ? formatRupiahFn(recap.targetCfg.monthlyTarget) : '-'}</td>
                                <td>-</td>
                                <td>${recap.hasMonthlyTarget ? formatRupiahFn(recap.sumTotal - recap.targetCfg.monthlyTarget) : '-'}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            `;

            document.getElementById('revMonthPicker')?.addEventListener('change', (e) => {
                revPeriodFilter = e.target.value || revPeriodFilter;
                rerenderFn();
            });

            document.getElementById('revCategoryPicker')?.addEventListener('change', (e) => {
                revCategoryFilter = e.target.value || 'TOTAL';
                rerenderFn();
            });

            document.getElementById('formRevTargets')?.addEventListener('submit', (e) => {
                e.preventDefault();
                const dVal = Number(document.getElementById('inpRevDailyTarget').value) || 0;
                const mVal = Number(document.getElementById('inpRevMonthlyTarget').value) || 0;
                saveRevenueTarget(revPeriodFilter, revCategoryFilter, dVal, mVal);
                rerenderFn();
            });

            panel.querySelectorAll('[data-ov-day]').forEach(td => {
                td.addEventListener('click', () => {
                    const dayNum = Number(td.dataset.ovDay);
                    const shKey = td.dataset.ovShift;
                    const input = prompt(
                        `Koreksi manual ${catMeta.shortLabel} - Shift ${shKey.toUpperCase()} tanggal ${dayNum} (${revPeriodFilter}).\nKosongkan untuk kembali ke hitung otomatis:`,
                        ''
                    );
                    if (input === null) return;
                    saveShiftOverrideDay(revPeriodFilter, revCategoryFilter, dayNum, shKey, input.trim());
                    rerenderFn();
                });
            });

            const canvas = document.getElementById('revShiftChart');
            if (canvas && typeof Chart !== 'undefined') {
                if (revChartInstance) revChartInstance.destroy();
                const datasets = [
                    { label: 'Shift Pagi', data: recap.rows.map(r => r.pagi), borderColor: '#2563EB', backgroundColor: '#2563EB', borderWidth: 2, tension: 0.15, pointRadius: 2 },
                    { label: 'Shift Siang', data: recap.rows.map(r => r.siang), borderColor: '#EA580C', backgroundColor: '#EA580C', borderWidth: 2, tension: 0.15, pointRadius: 2 },
                    { label: 'Shift Malam', data: recap.rows.map(r => r.malam), borderColor: '#6B7280', backgroundColor: '#6B7280', borderWidth: 2, tension: 0.15, pointRadius: 2 },
                    { label: 'Total', data: recap.rows.map(r => r.total), borderColor: '#F59E0B', backgroundColor: '#F59E0B', borderWidth: 3, tension: 0.15, pointRadius: 3 }
                ];

                if (recap.targetCfg.dailyTarget > 0) {
                    datasets.push({
                        label: 'Target',
                        data: recap.rows.map(r => r.target),
                        borderColor: '#DC2626',
                        backgroundColor: '#DC2626',
                        borderWidth: 2,
                        borderDash: [6, 4],
                        pointRadius: 0
                    });
                }

                revChartInstance = new Chart(canvas, {
                    type: 'line',
                    data: {
                        labels: recap.rows.map(r => r.label),
                        datasets
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false },
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: { callback: (v) => 'Rp' + Number(v).toLocaleString('id-ID') }
                            }
                        }
                    }
                });
            }
        }
    };
})();
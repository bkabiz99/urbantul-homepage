import json
import random

# Seed agar hasil acaknya konsisten setiap kali dijalankan
random.seed(2026)

# Data fiktif (tidak ada nama/data asli perusahaan)
CASHIERS = ["Rina", "Dimas", "Sinta", "Budi"]
PAYMENTS = ["Cash", "QRIS", "Transfer"]

AROMA_POOL = {
    "Inspired": [
        ("Ocean Breeze", 30000, 20, "BTS"),
        ("Vanilla Velvet", 36000, 30, "BTS"),
        ("Citrus Mist", 24000, 20, "T990m"),
        ("Amber Dusk", 45000, 30, "Digio 30"),
        ("Fresh Linen", 50000, 50, "Digio 50"),
    ],
    "Limpida": [
        ("Midnight Bloom", 110000, 23, "Lelabo 30"),
        ("Santal Noir", 150000, 40, "Lelabo 50"),
        ("Rose Quartz", 40000, 8, "PE 15"),
    ],
    "Serena": [
        ("Velvet Oud", 95000, 30, "Lelabo 30"),
        ("Silk Musk", 130000, 50, "Lelabo 50"),
    ],
    "Custom": [
        ("Mix Custom A", 55000, 25, "BTS"),
        ("Mix Custom B", 70000, 30, "Digio 30"),
    ],
    "PM": [
        ("Night Jasmine (PM)", 25000, 17, "BTS"),
        ("Moonlight Musk (PM)", 35000, 25, "BTS"),
    ],
    "TE": [
        ("Desert Oud (TE)", 55000, 15, "PE 15"),
        ("Arabian Amber (TE)", 75000, 30, "Lelabo 30"),
    ],
    "BO": [
        ("Booster BO1", 20000, 10, "PE 15"),
        ("Booster BO2", 20000, 10, "PE 15"),
    ],
}

CATEGORIES = list(AROMA_POOL.keys())
WEIGHTS = [55, 14, 8, 7, 6, 5, 5]  # Proporsi simulasi

orders = []
counter = 1

for day in range(1, 32):
    date_str = f"2026-12-{day:02d}"
    # Simulasi 40 s/d 75 transaksi acak per hari
    trx_today = random.randint(40, 75)

    for _ in range(trx_today):
        hour = random.randint(8, 22)
        minute = random.randint(0, 59)
        jam_str = f"{hour:02d}:{minute:02d}:00"
        shift = "PAGI" if hour < 13 else ("SIANG" if hour < 18 else "MALAM")

        num_items = random.choices([1, 2, 3], weights=[55, 30, 15])[0]
        items = []
        total_amount = 0

        for _ in range(num_items):
            cat = random.choices(CATEGORIES, weights=WEIGHTS)[0]
            name, price, ml, bottle = random.choice(AROMA_POOL[cat])
            items.append({
                "name": name,
                "category": cat,
                "qty": 1,
                "unitPrice": price,
                "ml": ml,
                "bottle": bottle
            })
            total_amount += price

        orders.append({
            "id": f"DEMO-{counter:04d}",
            "date": f"{date_str}T{jam_str}",
            "createdAt": f"{date_str}T{jam_str}",
            "shift": shift,
            "cashier": random.choice(CASHIERS),
            "paymentMethod": random.choice(PAYMENTS),
            "totalAmount": total_amount,
            "items": items
        })
        counter += 1

output_file = "december_orders.js"
with open(output_file, "w", encoding="utf-8") as f:
    f.write("// Data SIMULASI (DUMMY) Desember 2026 untuk keperluan demo / portofolio\n")
    f.write("window.DECEMBER_ORDERS = ")
    json.dump(orders, f, ensure_ascii=False)
    f.write(";\n")

print(f"SELESAI! Berhasil membuat {output_file} versi DUMMY dengan {len(orders)} transaksi.")
print(f"Total omzet simulasi: Rp {sum(o['totalAmount'] for o in orders):,}".replace(",", "."))
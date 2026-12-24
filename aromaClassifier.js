// aromaClassifier.js

// Definisi kategori aroma dan kata kunci yang terkait (Sudah disesuaikan ke Bahasa Indonesia)
// Pastikan kata kunci ini dalam huruf kecil
const aromaCategories = {
    "Floral": ["mawar", "melati", "freesia", "peony", "lili", "gardenia", "sedap malam", "anggrek", "honeysuckle", "violet", "bunga jeruk", "magnolia", "bunga putih", "pomarose", "mahonia", "iris", "cyclamen", "floral notes", "bunga"],
    "Citrus": ["bergamot", "lemon", "jeruk", "jeruk bali", "jeruk mandarin", "jeruk pahit", "tangerine", "neroli", "limau", "orange"],
    "Fruity": ["persik", "raspberry", "apel", "red berries", "black currant", "nanas", "mangga", "leci", "pir", "ceri", "plum", "jambu biji", "pisang", "markisa", "buah kering", "buah", "green apple", "peach", "semangka", "tomat"],
    "Sweet/Gourmand": ["vanila", "karamel", "cokelat", "madu", "kacang tonka", "kakao", "kue", "krim kocok", "es krim", "manis", "almond", "licorice", "konyak", "rum", "heliotrope", "vanilla", "sweet notes", "cake notes", "whipped cream", "ice cream notes", "gula", "praline"],
    "Woody": ["cendana", "kayu cedar", "nilam", "akar wangi", "kayu", "cashmeran", "clearwood", "lumut ek", "sandalwood", "cedar", "patchouli", "vetiver", "woody notes", "oakmoss", "cypress", "birch"],
    "Oud": ["oud", "agarwood", "gaharu"],
    "Spicy": ["lada pink", "lada", "kapulaga", "pala", "kayu manis", "rempah-rempah", "jahe", "elemi", "styrax", "saffron", "pedas", "pink pepper", "pepper", "spices", "cardamom", "nutmeg", "ginger", "cengkeh", "ketumbar"],
    "Musk/Amber": ["musk", "musk putih", "amber", "ambroxan", "labdanum", "white musk", "hewan", "civet", "castoreum"],
    "Fresh/Clean": ["aldehida", "mint", "solar", "susu", "krim", "segar", "aldehydes", "milk notes", "creamy notes", "fresh scent", "solar notes", "bersih", "cotton", "linen"],
    "Coffee/Tobacco": ["kopi", "daun tembakau", "coffee", "tobacco leaf", "kakao", "tembakau"],
    "Leather": ["kulit", "leather", "suede", "birch tar"],
    "Powdery": ["bedak", "powdery notes", "iris", "violet", "heliotrope"],
    "Resin/Balsamic": ["benzoin", "olibanum", "dupa", "davana", "incense", "resin", "balsam", "opoponax"],
    "Aquatic/Ozonic": ["laut", "marine", "air", "ozonic", "hujan", "embun", "udara segar", "aquatic", "ozonic notes"],
    "Green": ["hijau", "rumput", "dedaunan", "galbanum", "daun ara", "green notes", "flax", "nuansa hijau"],
    "Aromatic/Herbal": ["lavender", "rosemary", "kemangi", "thyme", "clary sage", "petitgrain", "herbal", "mint", "teh"],
    "Miscellaneous": ["sake", "pasir", "vodka", "gin", "plum kering", "akar iris", "dedak", "metalik", "mineral", "ozone"]
};

// MAPPING NAMA KATEGORI KE BAHASA INDONESIA UNTUK TAMPILAN
const categoryDisplayMap = {
    "Floral": "Bunga",
    "Citrus": "Jeruk",
    "Fruity": "Buah - buahan",
    "Sweet/Gourmand": "Manis",
    "Woody": "Kayu - kayuan",
    "Oud": "Oud",
    "Spicy": "Rempah",
    "Musk/Amber": "Hewan",
    "Fresh/Clean": "Segar & Bersih",
    "Coffee/Tobacco": "Minuman",
    "Leather": "Kulit",
    "Powdery": "Bedak",
    "Resin/Balsamic": "Resin & Balsam",
    "Aquatic/Ozonic": "Akuatik & Ozonic",
    "Green": "Aroma Alam",
    "Aromatic/Herbal": "Herbal",
    "Miscellaneous": "Lain-lain"
};

// ===================================================================================
// KAMUS NOTE -> KATEGORI
// Setiap note (persis seperti ditulis di aromas_data.js, huruf kecil) dipetakan ke SATU kategori.
// Sumber: nama note dari Fragrantica (diterjemahkan ke Bahasa Indonesia), dikelompokkan sesuai
// 17 kategori toko. Untuk menambah / mengubah kategori sebuah note, cukup edit barisnya di sini.
// Note yang belum ada di kamus ini akan dicocokkan lewat daftar kata kunci (aromaCategories) sebagai cadangan.
// ===================================================================================
const noteCategoryMap = {
    // --- Citrus (32 note) ---
    "amalfi lemon": "Citrus",
    "aroma citrus": "Citrus",
    "bergamot": "Citrus",
    "bergamot calabria": "Citrus",
    "bergamot calabrian": "Citrus",
    "blood orange": "Citrus",
    "chinotto": "Citrus",
    "citrus": "Citrus",
    "daun jeruk": "Citrus",
    "grapefruit": "Citrus",
    "grapefruit merah muda": "Citrus",
    "jeruk": "Citrus",
    "jeruk bali": "Citrus",
    "jeruk bali merah muda": "Citrus",
    "jeruk california": "Citrus",
    "jeruk darah": "Citrus",
    "jeruk keprok": "Citrus",
    "jeruk mandarin": "Citrus",
    "jeruk mandarin hijau": "Citrus",
    "jeruk manis": "Citrus",
    "jeruk nipis": "Citrus",
    "jeruk pahit": "Citrus",
    "jeruk siam (tangerin)": "Citrus",
    "jeruk sisilia": "Citrus",
    "kumquat": "Citrus",
    "lemon": "Citrus",
    "lemon sisilia": "Citrus",
    "neroli": "Citrus",
    "oranye": "Citrus",
    "petitgrain": "Citrus",
    "pohon lemon": "Citrus",
    "yuzu": "Citrus",
    // --- Fruity (56 note) ---
    "apel": "Fruity",
    "apel granny smith": "Fruity",
    "apel hijau": "Fruity",
    "apel merah": "Fruity",
    "aprikot": "Fruity",
    "ara": "Fruity",
    "aroma buah": "Fruity",
    "belimbing": "Fruity",
    "black cherry": "Fruity",
    "black currant": "Fruity",
    "blackberry": "Fruity",
    "blackcurrant": "Fruity",
    "buah ara": "Fruity",
    "buah beri liar": "Fruity",
    "buah beri merah": "Fruity",
    "buah kering": "Fruity",
    "buah manisan": "Fruity",
    "buah merah": "Fruity",
    "cassis": "Fruity",
    "ceri": "Fruity",
    "ceri asam": "Fruity",
    "cherry": "Fruity",
    "cranberry": "Fruity",
    "delima": "Fruity",
    "dewberry": "Fruity",
    "framboise": "Fruity",
    "glaze raspberry": "Fruity",
    "goji berries": "Fruity",
    "jambu biji": "Fruity",
    "kiwi": "Fruity",
    "leci": "Fruity",
    "leci merah": "Fruity",
    "litchi": "Fruity",
    "mangga": "Fruity",
    "markisa": "Fruity",
    "melon": "Fruity",
    "nanas": "Fruity",
    "nektar black currant": "Fruity",
    "nektar persik": "Fruity",
    "nektarin": "Fruity",
    "pear": "Fruity",
    "persik": "Fruity",
    "persik putih": "Fruity",
    "pir": "Fruity",
    "pir berkilau": "Fruity",
    "pisang": "Fruity",
    "plum": "Fruity",
    "plum kering": "Fruity",
    "quince": "Fruity",
    "raspberry": "Fruity",
    "red berries": "Fruity",
    "rhubarb": "Fruity",
    "semangka": "Fruity",
    "stroberi": "Fruity",
    "stroberi besar": "Fruity",
    "wild berries": "Fruity",
    // --- Floral (96 note) ---
    "air mawar": "Floral",
    "anggrek": "Floral",
    "anggrek vanila": "Floral",
    "anggrek vanilla": "Floral",
    "anyelir": "Floral",
    "aroma bunga": "Floral",
    "aroma bunga putih": "Floral",
    "bakung lembah": "Floral",
    "bellflower": "Floral",
    "bunga": "Floral",
    "bunga apel": "Floral",
    "bunga asam jawa": "Floral",
    "bunga bakung": "Floral",
    "bunga jahe": "Floral",
    "bunga jeruk": "Floral",
    "bunga jeruk afrika": "Floral",
    "bunga jeruk keprok": "Floral",
    "bunga jeruk nipis": "Floral",
    "bunga kaktus": "Floral",
    "bunga lemon": "Floral",
    "bunga limau": "Floral",
    "bunga pir": "Floral",
    "bunga plum": "Floral",
    "bunga putih": "Floral",
    "bunga tiare": "Floral",
    "bunga-bunga": "Floral",
    "cereus mekar malam": "Floral",
    "cyclamen": "Floral",
    "dahlia": "Floral",
    "daisy": "Floral",
    "datura": "Floral",
    "eceng gondok": "Floral",
    "frangipani": "Floral",
    "freesia": "Floral",
    "freesia ungu": "Floral",
    "gardenia": "Floral",
    "gardenia putih": "Floral",
    "geranium": "Floral",
    "hedione": "Floral",
    "honeysuckle": "Floral",
    "hyacinth": "Floral",
    "jeruk palsu": "Floral",
    "kembang sepatu": "Floral",
    "kenanga": "Floral",
    "lilac": "Floral",
    "lili": "Floral",
    "lili air": "Floral",
    "lili casablanca": "Floral",
    "lili lembah": "Floral",
    "lili merah": "Floral",
    "lily": "Floral",
    "lily of the valley": "Floral",
    "lily-of-the-valley": "Floral",
    "lotus": "Floral",
    "magnolia": "Floral",
    "mahonial": "Floral",
    "mawar": "Floral",
    "mawar absolute": "Floral",
    "mawar absolute de mai": "Floral",
    "mawar bulgaria": "Floral",
    "mawar damask": "Floral",
    "mawar damaskus": "Floral",
    "mawar grasse": "Floral",
    "mawar hitam": "Floral",
    "mawar liar": "Floral",
    "mawar mei": "Floral",
    "mawar merah muda": "Floral",
    "mawar putih": "Floral",
    "mawar saya": "Floral",
    "mawar turki": "Floral",
    "melati": "Floral",
    "melati absolute": "Floral",
    "melati air": "Floral",
    "melati india": "Floral",
    "melati maroko": "Floral",
    "melati mesir": "Floral",
    "melati sambac": "Floral",
    "melati sambac absolute": "Floral",
    "mimosa": "Floral",
    "moonflower": "Floral",
    "narcissus": "Floral",
    "night blooming melati": "Floral",
    "osmanthus": "Floral",
    "peony": "Floral",
    "peony merah": "Floral",
    "peony merah muda": "Floral",
    "petalia": "Floral",
    "pomarose": "Floral",
    "poppy": "Floral",
    "sedap malam": "Floral",
    "sedap malam india": "Floral",
    "sweet pea": "Floral",
    "teratai": "Floral",
    "teratai air": "Floral",
    "violet": "Floral",
    "violet hitam": "Floral",
    // --- Aromatic/Herbal (18 note) ---
    "aroma aromatik": "Aromatic/Herbal",
    "artemisia": "Aromatic/Herbal",
    "basil": "Aromatic/Herbal",
    "buah juniper": "Aromatic/Herbal",
    "chamomile": "Aromatic/Herbal",
    "clary sage": "Aromatic/Herbal",
    "davana": "Aromatic/Herbal",
    "juniper": "Aromatic/Herbal",
    "juniper berries": "Aromatic/Herbal",
    "kamomil": "Aromatic/Herbal",
    "kayu putih": "Aromatic/Herbal",
    "kemangi": "Aromatic/Herbal",
    "lavendel": "Aromatic/Herbal",
    "lavender": "Aromatic/Herbal",
    "mint": "Aromatic/Herbal",
    "rosemary": "Aromatic/Herbal",
    "sage": "Aromatic/Herbal",
    "spearmint": "Aromatic/Herbal",
    // --- Green (20 note) ---
    "aloe vera": "Green",
    "aroma hijau": "Green",
    "bambu": "Green",
    "barley": "Green",
    "catatan hutan": "Green",
    "daun bambu": "Green",
    "daun hijau": "Green",
    "daun nanas": "Green",
    "daun tomat": "Green",
    "daun violet": "Green",
    "flax": "Green",
    "galbanum": "Green",
    "green sap": "Green",
    "jus kaktus": "Green",
    "lidah buaya": "Green",
    "marigold": "Green",
    "paku-pakuan": "Green",
    "pohon palem": "Green",
    "pohon zaitun": "Green",
    "tomat": "Green",
    // --- Spicy (23 note) ---
    "adas": "Spicy",
    "adas manis": "Spicy",
    "aroma pedas": "Spicy",
    "aroma rempah": "Spicy",
    "cassia": "Spicy",
    "cengkeh": "Spicy",
    "daun salam": "Spicy",
    "jahe": "Spicy",
    "kapulaga": "Spicy",
    "kapulaga guatemala": "Spicy",
    "kapulaga hitam": "Spicy",
    "kayu manis": "Spicy",
    "kayu manis ceylon": "Spicy",
    "ketumbar": "Spicy",
    "lada": "Spicy",
    "lada hitam": "Spicy",
    "lada merah muda": "Spicy",
    "lada putih": "Spicy",
    "lada sichuan": "Spicy",
    "pala": "Spicy",
    "pink pepper": "Spicy",
    "rempah-rempah": "Spicy",
    "saffron": "Spicy",
    // --- Sweet/Gourmand (44 note) ---
    "air kelapa": "Sweet/Gourmand",
    "almond": "Sweet/Gourmand",
    "almond pahit": "Sweet/Gourmand",
    "aroma es krim": "Sweet/Gourmand",
    "aroma kue": "Sweet/Gourmand",
    "aroma manis": "Sweet/Gourmand",
    "buah cokelat": "Sweet/Gourmand",
    "cokelat": "Sweet/Gourmand",
    "cokelat meksiko": "Sweet/Gourmand",
    "cokelat putih": "Sweet/Gourmand",
    "cupcake": "Sweet/Gourmand",
    "gula": "Sweet/Gourmand",
    "gula merah": "Sweet/Gourmand",
    "hazelnut": "Sweet/Gourmand",
    "ice cream": "Sweet/Gourmand",
    "kacang manis": "Sweet/Gourmand",
    "kacang tonka": "Sweet/Gourmand",
    "kakao": "Sweet/Gourmand",
    "karamel": "Sweet/Gourmand",
    "kelapa": "Sweet/Gourmand",
    "krim kocok": "Sweet/Gourmand",
    "kue": "Sweet/Gourmand",
    "kue mangkuk": "Sweet/Gourmand",
    "kulit vanila hitam": "Sweet/Gourmand",
    "kulit vanilla hitam": "Sweet/Gourmand",
    "licorice": "Sweet/Gourmand",
    "lilin lebah": "Sweet/Gourmand",
    "macarons": "Sweet/Gourmand",
    "madu": "Sweet/Gourmand",
    "permen karet": "Sweet/Gourmand",
    "pralin": "Sweet/Gourmand",
    "praline": "Sweet/Gourmand",
    "sugar chestnut": "Sweet/Gourmand",
    "susu kelapa": "Sweet/Gourmand",
    "tonka bean": "Sweet/Gourmand",
    "vanila": "Sweet/Gourmand",
    "vanila bourbon": "Sweet/Gourmand",
    "vanila madagaskar": "Sweet/Gourmand",
    "vanila tahiti": "Sweet/Gourmand",
    "vanili": "Sweet/Gourmand",
    "vanilla": "Sweet/Gourmand",
    "vanilla absolute": "Sweet/Gourmand",
    "vanilla hangat": "Sweet/Gourmand",
    "vanilla madagaskar": "Sweet/Gourmand",
    // --- Woody (48 note) ---
    "akar wangi": "Woody",
    "akar wangi haiti": "Woody",
    "akar wangi tahiti": "Woody",
    "akigalawood": "Woody",
    "akor kayu pirang": "Woody",
    "amyris elemifera": "Woody",
    "aroma kayu": "Woody",
    "cashmeran": "Woody",
    "cedar": "Woody",
    "cedar atlas": "Woody",
    "cedar virginia": "Woody",
    "cedarwood": "Woody",
    "cemara": "Woody",
    "cendana": "Woody",
    "clearwood": "Woody",
    "cypress": "Woody",
    "ekstrak cedar putih": "Woody",
    "esensi kayu jati": "Woody",
    "iso e super": "Woody",
    "kayu berharga": "Woody",
    "kayu cendana": "Woody",
    "kayu ebony": "Woody",
    "kayu guaiac": "Woody",
    "kayu jati": "Woody",
    "kayu kashmir": "Woody",
    "kayu kasmir": "Woody",
    "kayu massoia": "Woody",
    "kulit cedar": "Woody",
    "lumut": "Woody",
    "lumut ek": "Woody",
    "lumut oak": "Woody",
    "minyak cypriol atau nagarmotha": "Woody",
    "minyak nilam": "Woody",
    "nilam": "Woody",
    "nilam india": "Woody",
    "nilam putih": "Woody",
    "oakmoss": "Woody",
    "papirus": "Woody",
    "papyrus": "Woody",
    "pepperwood": "Woody",
    "pohon birch kering": "Woody",
    "pohon cedar": "Woody",
    "pohon ebony": "Woody",
    "pohon pinus": "Woody",
    "rosewood": "Woody",
    "rosewood brasil": "Woody",
    "rosewood palisander": "Woody",
    "sandalwood": "Woody",
    // --- Oud (4 note) ---
    "agarwood (oud)": "Oud",
    "agarwood oud": "Oud",
    "gaharu (oud)": "Oud",
    "oud assam": "Oud",
    // --- Resin/Balsamic (12 note) ---
    "aroma balsamic": "Resin/Balsamic",
    "balsam fir": "Resin/Balsamic",
    "benzoin": "Resin/Balsamic",
    "dupa": "Resin/Balsamic",
    "elemi": "Resin/Balsamic",
    "kemenyan": "Resin/Balsamic",
    "labdanum": "Resin/Balsamic",
    "olibanum": "Resin/Balsamic",
    "opoponax": "Resin/Balsamic",
    "resin cemara": "Resin/Balsamic",
    "resin elemi": "Resin/Balsamic",
    "styrax": "Resin/Balsamic",
    // --- Musk/Amber (14 note) ---
    "amber": "Musk/Amber",
    "amber hitam": "Musk/Amber",
    "amber putih": "Musk/Amber",
    "ambergris": "Musk/Amber",
    "amberwood": "Musk/Amber",
    "ambroxan": "Musk/Amber",
    "biji ambrette": "Musk/Amber",
    "lili musk": "Musk/Amber",
    "musk": "Musk/Amber",
    "musk chiffon": "Musk/Amber",
    "musk dan cedar": "Musk/Amber",
    "musk hitam": "Musk/Amber",
    "musk putih": "Musk/Amber",
    "white musk": "Musk/Amber",
    // --- Coffee/Tobacco (16 note) ---
    "absinth": "Coffee/Tobacco",
    "absinthe": "Coffee/Tobacco",
    "amaretto": "Coffee/Tobacco",
    "apple martini": "Coffee/Tobacco",
    "bunga tembakau": "Coffee/Tobacco",
    "cognac": "Coffee/Tobacco",
    "daun tembakau": "Coffee/Tobacco",
    "gin": "Coffee/Tobacco",
    "kopi": "Coffee/Tobacco",
    "rum": "Coffee/Tobacco",
    "sake": "Coffee/Tobacco",
    "teh": "Coffee/Tobacco",
    "teh earl grey": "Coffee/Tobacco",
    "teh putih": "Coffee/Tobacco",
    "tembakau": "Coffee/Tobacco",
    "vodka": "Coffee/Tobacco",
    // --- Fresh/Clean (8 note) ---
    "aldehida": "Fresh/Clean",
    "aldehydes": "Fresh/Clean",
    "aroma krim": "Fresh/Clean",
    "aroma solar": "Fresh/Clean",
    "aroma susu": "Fresh/Clean",
    "bunga kapas": "Fresh/Clean",
    "krim": "Fresh/Clean",
    "susu": "Fresh/Clean",
    // --- Powdery (7 note) ---
    "akar iris": "Powdery",
    "akar orris": "Powdery",
    "aroma bedak": "Powdery",
    "bunga iris": "Powdery",
    "heliotrope": "Powdery",
    "iris": "Powdery",
    "orris": "Powdery",
    // --- Leather (3 note) ---
    "aroma kulit": "Leather",
    "kulit": "Leather",
    "suede": "Leather",
    // --- Aquatic/Ozonic (10 note) ---
    "akuatik": "Aquatic/Ozonic",
    "aroma air": "Aquatic/Ozonic",
    "aroma akuatik": "Aquatic/Ozonic",
    "aroma aqua": "Aquatic/Ozonic",
    "aroma laut": "Aquatic/Ozonic",
    "aroma ozon": "Aquatic/Ozonic",
    "aroma ozonic": "Aquatic/Ozonic",
    "calone": "Aquatic/Ozonic",
    "garam laut": "Aquatic/Ozonic",
    "rumput laut": "Aquatic/Ozonic",
    // --- Miscellaneous (8 note) ---
    "aroma asap": "Miscellaneous",
    "aroma mineral": "Miscellaneous",
    "beras basmati": "Miscellaneous",
    "biji-bijian kecil": "Miscellaneous",
    "dedak": "Miscellaneous",
    "garam": "Miscellaneous",
    "pasir": "Miscellaneous",
    "ungu": "Miscellaneous"
};

// Mengubah satu isian note menjadi bentuk baku: huruf kecil, tanpa titik di akhir, tanpa "dan" di awal.
function normalizeNoteToken(token) {
    return String(token || '')
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\.+$/, '')
        .trim()
        .replace(/^dan\s+/, '');
}

// Memecah string notes ("Bergamot, Melati dan Mawar") menjadi daftar note baku.
function splitNotes(noteString) {
    const result = [];
    if (!noteString) return result;
    noteString.split(',').forEach(raw => {
        raw = normalizeNoteToken(raw);
        if (!raw) return;
        raw.split(/\s+dan\s+/).forEach(part => {
            const clean = normalizeNoteToken(part);
            if (clean) result.push(clean);
        });
    });
    return result;
}

// Menentukan kategori satu note. Urutan: kamus -> kata kunci (cadangan) -> null jika tidak dikenali.
const noteCategoryCache = {};
function classifyNoteToken(token) {
    if (Object.prototype.hasOwnProperty.call(noteCategoryMap, token)) {
        return noteCategoryMap[token];
    }
    if (Object.prototype.hasOwnProperty.call(noteCategoryCache, token)) {
        return noteCategoryCache[token];
    }
    let bestCategory = null;
    let bestCount = 0;
    for (const category in aromaCategories) {
        let count = 0;
        for (const keyword of aromaCategories[category]) {
            if (new RegExp(`\\b${keyword}\\b`).test(token)) count++;
        }
        if (count > bestCount) {
            bestCount = count;
            bestCategory = category;
        }
    }
    noteCategoryCache[token] = bestCategory;
    return bestCategory;
}

// Menghitung berapa note pada sebuah aroma yang masuk tiap kategori.
// Mengembalikan { counts: { kategori: jumlah }, order: [kategori sesuai urutan kemunculan] }.
function getAromaCategoryCounts(aroma) {
    const counts = {};
    const order = [];
    const sudahDihitung = {}; // Note yang sama (misalnya muncul di top DAN middle) hanya dihitung sekali per aroma
    [aroma.topNote, aroma.middleNote, aroma.baseNote].forEach(noteString => {
        splitNotes(noteString).forEach(token => {
            if (sudahDihitung[token]) return;
            sudahDihitung[token] = true;
            const category = classifyNoteToken(token);
            if (!category) return;
            if (!Object.prototype.hasOwnProperty.call(counts, category)) {
                counts[category] = 0;
                order.push(category);
            }
            counts[category]++;
        });
    });
    // Cadangan: aroma yang notes-nya kosong / tidak dikenali dibaca dari namanya lewat kata kunci
    if (order.length === 0) {
        const nameText = `${aroma.namaBesar || ''} ${aroma.namaKecil || ''}`.toLowerCase();
        for (const category in aromaCategories) {
            let count = 0;
            for (const keyword of aromaCategories[category]) {
                const matches = nameText.match(new RegExp(`\\b${keyword}\\b`, 'g'));
                if (matches) count += matches.length;
            }
            if (count > 0) {
                counts[category] = count;
                order.push(category);
            }
        }
        order.sort((a, b) => counts[b] - counts[a]);
    }

    return { counts: counts, order: order };
}

// Fungsi utilitas untuk membuat nama kelas CSS dari nama kategori internal.
// Contoh: "Sweet/Gourmand" -> "Sweet-Gourmand" (cocok dengan .category-Sweet-Gourmand di aroma-notes-style.css).
// Memakai nama internal (bukan nama tampilan Bahasa Indonesia), jadi mengganti nama tampilan tidak merusak warna.
function getSafeCategoryName(category) {
    if (!category) return 'Miscellaneous'; // Fallback jika kategori kosong
    return category
        .replace(/\s*\/\s*/g, '-')
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
}

/**
 * Mengidentifikasi 2 kategori aroma paling dominan dari notes aroma.
 * Setiap note dicocokkan ke kategorinya lewat kamus (noteCategoryMap), lalu kategori dengan
 * jumlah note terbanyak diambil. Jika jumlahnya sama, kategori yang notes-nya muncul lebih dulu menang.
 * @param {object} aroma - Objek aroma yang berisi properti notes (topNote, middleNote, baseNote).
 * @returns {string[]} Array nama kategori dominan (string internal seperti "Citrus", "Fruity").
 */
function getDominantCategoriesFromNotes(aroma) {
    const info = getAromaCategoryCounts(aroma);
    const sorted = info.order.slice().sort((a, b) => info.counts[b] - info.counts[a]); // sort stabil
    const dominant = sorted.slice(0, 2);
    if (dominant.length === 0) {
        dominant.push("Miscellaneous");
    }
    return dominant;
}

// Objek untuk menyimpan hasil klasifikasi aroma (untuk halaman aroma-notes.html)
let classifiedAromas = {};

// Fungsi untuk mengklasifikasikan aroma berdasarkan notes (digunakan di aroma-notes.html)
// Ini akan mengklasifikasikan aroma ke SEMUA kategori yang cocok, untuk pengisian popup
function classifyAromasForPopup() {
    const result = {};
    if (typeof inspiredAromas === 'undefined' || !Array.isArray(inspiredAromas)) {
        console.error("Kesalahan: 'inspiredAromas' tidak ditemukan atau bukan array. Pastikan data/aromas_data.js dimuat duluan.");
        return {};
    }

    // Inisialisasi setiap kategori dengan array kosong
    for (const category in aromaCategories) {
        result[category] = [];
    }
    if (!result["Miscellaneous"]) {
        result["Miscellaneous"] = [];
    }

    inspiredAromas.forEach(aroma => {
        const baseData = {
            no: aroma.no,
            namaKecil: aroma.namaKecil,
            namaBesar: aroma.namaBesar,
            topNote: aroma.topNote,
            middleNote: aroma.middleNote,
            baseNote: aroma.baseNote,
            imageFileName: aroma.imageFileName
        };

        // Skor relevansi = jumlah note aroma ini yang termasuk kategori tersebut
        const info = getAromaCategoryCounts(aroma);
        let adaKategoriCocok = false;

        info.order.forEach(category => {
            if (!result[category]) result[category] = [];
            adaKategoriCocok = true;
            result[category].push({ ...baseData, score: info.counts[category] });
        });

        // Jika tidak ada note yang dikenali, masukkan ke Miscellaneous
        if (!adaKategoriCocok) {
            result["Miscellaneous"].push({ ...baseData, score: 0 });
        }
    });

    // Urutkan tiap kategori: skor tertinggi (paling kuat kategorinya) di depan, lalu abjad
    for (const category in result) {
        result[category].sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            const nameA = (a.namaKecil || a.namaBesar || '').toLowerCase();
            const nameB = (b.namaKecil || b.namaBesar || '').toLowerCase();
            return nameA.localeCompare(nameB);
        });
    }
    return result;
}

// Mencari nama kategori internal (misalnya "Sweet/Gourmand") dari nama tampilan di kartu (misalnya "Manis").
function getCategoryKeyFromDisplayName(displayName) {
    const target = String(displayName || '').replace(/\s+/g, ' ').trim().toLowerCase();
    for (const key in categoryDisplayMap) {
        if (categoryDisplayMap[key].toLowerCase() === target) return key;
    }
    return null;
}

// Fungsi UNIVERSAL untuk membuat elemen HTML kartu aroma
// Fungsi ini akan dipanggil oleh aroma-inspired-renderer.js dan juga oleh displayAromasInPopup
function createAromaCardHTML(aroma, imagePathPrefix = 'assets/aromaInspired/') {
    const card = document.createElement('div');
    card.classList.add('aroma-card', 'aroma-card-in-popup');

    // Dapatkan 2 kategori dominan untuk ditampilkan dan sebagai kelas CSS
    const dominantCategories = getDominantCategoriesFromNotes(aroma);

    // Tambahkan kelas CSS untuk setiap kategori dominan (untuk pewarnaan/styling)
    // Ambil kategori pertama sebagai acuan warna utama kartu jika ada
    const categoryForStyle = dominantCategories.length > 0
        ? getSafeCategoryName(dominantCategories[0])
        : 'Miscellaneous'; // Fallback jika tidak ada kategori dominan
    card.classList.add(`category-${categoryForStyle}`);

    // Gambar Aroma
    const img = document.createElement('img');
    img.src = `${imagePathPrefix}${aroma.imageFileName || aroma.no + '.jpg'}`;
    img.alt = aroma.namaKecil || aroma.namaBesar || 'Aroma Image';
    img.classList.add('aroma-card-image');
    img.loading = 'lazy'; // Gambar baru dimuat saat kartu hampir terlihat (hemat kuota)
    img.onerror = function() {
        this.onerror = null;
        this.src = 'assets/images/placeholder.jpg';
    };
    card.appendChild(img);

    // Nama Aroma
    const title = document.createElement('h3');
    title.textContent = aroma.namaKecil || 'Nama Tidak Tersedia';
    card.appendChild(title);

    // Detail Aroma (Kelas Aroma dan Notes)
    const aromaNotesDiv = document.createElement('div');
    aromaNotesDiv.classList.add('aroma-notes');

    // Kelas Aroma (hanya menampilkan 2 yang dominan, diformat untuk tampilan)
    let categoriesHtml = '';
    if (dominantCategories.length > 0) {
        const displayNames = dominantCategories.map(cat => categoryDisplayMap[cat] || cat);
        categoriesHtml = `Kelas Aroma : <strong>${displayNames.join(', ')}</strong>`;
    } else {
        categoriesHtml = `Kelas Aroma : <strong>${categoryDisplayMap["Miscellaneous"] || "N/A"}</strong>`;
    }
    aromaNotesDiv.innerHTML = categoriesHtml + '<br>';

    // Notes
    aromaNotesDiv.innerHTML += `Top: ${aroma.topNote || 'N/A'}<br>`;
    aromaNotesDiv.innerHTML += `Middle: ${aroma.middleNote || 'N/A'}<br>`;
    aromaNotesDiv.innerHTML += `Base: ${aroma.baseNote || 'N/A'}`;

    card.appendChild(aromaNotesDiv);

    return card;
}

// Daftar aroma pada kategori yang sedang dibuka di popup (sudah terurut berdasarkan relevansi)
let popupAromaList = [];

// Menggambar kartu di popup. Jika keyword diisi, hanya aroma yang cocok (nama atau notes) yang ditampilkan.
function renderPopupCards(keyword = '') {
    const listContainer = document.getElementById('aroma-list-container');
    const countElement = document.getElementById('popup-count');
    if (!listContainer) return;

    const query = keyword.trim().toLowerCase();
    const filtered = query
        ? popupAromaList.filter(aroma => {
            const teks = [aroma.namaKecil, aroma.namaBesar, aroma.topNote, aroma.middleNote, aroma.baseNote]
                .filter(Boolean).join(' ').toLowerCase();
            return teks.includes(query);
        })
        : popupAromaList;

    listContainer.innerHTML = '';
    listContainer.scrollTop = 0;

    if (filtered.length === 0) {
        const pesan = document.createElement('p');
        pesan.className = 'popup-empty-message';
        pesan.textContent = query
            ? `Tidak ada aroma yang cocok dengan "${keyword.trim()}".`
            : 'Maaf, belum ada aroma pada kategori ini.';
        listContainer.appendChild(pesan);
    } else {
        filtered.forEach(aroma => {
            listContainer.appendChild(createAromaCardHTML(aroma, 'assets/aromaInspired/'));
        });
    }

    if (countElement) {
        countElement.textContent = query
            ? `${filtered.length} dari ${popupAromaList.length} aroma`
            : `${popupAromaList.length} aroma`;
    }
}

// Fungsi untuk menampilkan aroma di popup (untuk Kelas Aroma di aroma-notes.html)
function displayAromasInPopup(className) {
    const overlay = document.getElementById('aroma-popup-overlay');
    const popupTitle = document.getElementById('popup-title');
    const aromaListContainer = document.getElementById('aroma-list-container');
    const searchInput = document.getElementById('popup-search');

    if (!overlay || !popupTitle || !aromaListContainer) {
        console.error("Elemen popup tidak ditemukan. Pastikan HTML popup sudah ada.");
        return;
    }

    const displayCategoryName = categoryDisplayMap[className] || className; // Nama kategori dalam Bahasa Indonesia
    popupTitle.textContent = `Aroma dalam Kategori ${displayCategoryName}`;

    popupAromaList = classifiedAromas[className] || [];
    if (searchInput) searchInput.value = ''; // Kosongkan pencarian setiap popup dibuka
    renderPopupCards('');

    overlay.style.display = 'flex';
}

// Fungsi untuk menutup popup
function closeAromaPopup() {
    const overlay = document.getElementById('aroma-popup-overlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

// ===================================================================================
// KONFIGURASI DINAMIS FS / TE / NA + PARFUM BARU TOKO (MASA BERLAKU NA OTOMATIS)
// ===================================================================================
const UPP_PROMO_NA_CONFIG_KEY = 'upp_store_promo_na_v1';
const UPP_NEW_AROMAS_KEY = 'upp_new_custom_aromas_v1';

// Menghitung akhir bulan berikutnya dari tanggal masuk (format YYYY-MM-DD atau Date)
// Contoh: 2026-12-09 -> 2027-01-31 | 2027-01-01 -> 2027-02-28 | 2028-01-10 -> 2028-02-29
function computeNaExpiryDateStr(entryDateInput) {
    let baseDate;
    if (entryDateInput instanceof Date && !Number.isNaN(entryDateInput.getTime())) {
        baseDate = new Date(entryDateInput.getFullYear(), entryDateInput.getMonth(), entryDateInput.getDate());
    } else {
        const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(entryDateInput || '').trim());
        if (match) {
            baseDate = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
        } else {
            const parsed = new Date(entryDateInput || Date.now());
            if (Number.isNaN(parsed.getTime())) {
                const now = new Date();
                baseDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            } else {
                baseDate = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
            }
        }
    }

    const endOfNextMonth = new Date(baseDate.getFullYear(), baseDate.getMonth() + 2, 0);
    const yyyy = endOfNextMonth.getFullYear();
    const mm = String(endOfNextMonth.getMonth() + 1).padStart(2, '0');
    const dd = String(endOfNextMonth.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function getTodayIsoDateStr() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function isNaPeriodActive(aromaObj, refDateStr = getTodayIsoDateStr()) {
    if (!aromaObj) return false;
    const expiry = aromaObj.naExpiresAt || computeNaExpiryDateStr(aromaObj.entryDate || refDateStr);
    return String(refDateStr) <= String(expiry);
}

function getStoreNewCustomAromas() {
    try {
        const raw = JSON.parse(localStorage.getItem(UPP_NEW_AROMAS_KEY) || '[]');
        if (!Array.isArray(raw)) return [];
        const todayStr = getTodayIsoDateStr();
        return raw
            .filter(item => item && String(item.namaBesar || '').trim() !== '')
            .map(item => {
                const entryDate = item.entryDate || todayStr;
                const naExpiresAt = item.naExpiresAt || computeNaExpiryDateStr(entryDate);
                const namaBesar = String(item.namaBesar).trim();
                const namaKecil = String(item.namaKecil || '').trim() || namaBesar;
                const source = item.source === 'Karakter' ? 'Karakter' : 'Inspired';
                return {
                    ...item,
                    id: item.id || `new-${namaBesar.toLowerCase().replace(/\W+/g, '-')}-${entryDate}`,
                    source,
                    namaBesar,
                    namaKecil,
                    topNote: String(item.topNote || '').trim(),
                    middleNote: String(item.middleNote || '').trim(),
                    baseNote: String(item.baseNote || '').trim(),
                    entryDate,
                    naExpiresAt,
                    alsoTe: Boolean(item.alsoTe),
                    isStoreCustomNew: true,
                    naActive: isNaPeriodActive({ entryDate, naExpiresAt }, todayStr)
                };
            });
    } catch (e) {
        return [];
    }
}

function getStorePromoNaOverrides() {
    try {
        const raw = JSON.parse(localStorage.getItem(UPP_PROMO_NA_CONFIG_KEY) || 'null');
        if (!raw || typeof raw !== 'object') return null;
        return raw;
    } catch (e) {
        return null;
    }
}

// === DATA AROMA BOOSTER (MUTLAK PUSAT) ===
const boosterAromaNos = [155, 156, 157, 158]; // Angka-angka ini harus sesuai dengan 'no' di karakterAromas

function getBoosterAromas() {
    if (typeof karakterAromas === 'undefined' || !Array.isArray(karakterAromas)) {
        console.error("Kesalahan: 'karakterAromas' tidak ditemukan atau bukan array. Pastikan data/aromas_data.js dimuat duluan.");
        return [];
    }
    return karakterAromas.filter(aroma => boosterAromaNos.includes(aroma.no));
}

// FUNGSI INI AKAN BERUBAH UNTUK MENAMPILKAN KELAS AROMA DENGAN PRIORITAS (sedikit modifikasi)
function displayBoosterAromas() {
    const boosterAromas = getBoosterAromas();

    if (boosterAromas.length < 4) {
        console.warn("Peringatan: Tidak cukup data aroma booster untuk mengisi semua 4 card.");
    }

    const cardElements = [
        document.querySelector('.booster-card.bo1'),
        document.querySelector('.booster-card.bo2'),
        document.querySelector('.booster-card.bo3'),
        document.querySelector('.booster-card.bo4')
    ];

    cardElements.forEach((card, index) => {
        if (card && boosterAromas[index]) {
            const aroma = boosterAromas[index];
            card.innerHTML = '';

            const nameDiv = document.createElement('div');
            nameDiv.className = 'booster-name';
            nameDiv.innerHTML = `BO${index + 1}`;
            card.appendChild(nameDiv);

            const imgElement = document.createElement('img');
            imgElement.src = 'Booster/booster-image.jpg'; // Path gambar generik untuk Booster
            imgElement.alt = `Booster Image ${index + 1}`;
            imgElement.className = 'booster-card-image';
            card.appendChild(imgElement);

            const notesDiv = document.createElement('div');
            notesDiv.className = 'booster-notes';

            // Dapatkan 2 kategori dominan untuk booster
            const dominantCategoriesBooster = getDominantCategoriesFromNotes(aroma);

            let categoriesHtml = '';
            if (dominantCategoriesBooster.length > 0) {
                const displayNames = dominantCategoriesBooster.map(cat => categoryDisplayMap[cat] || cat);
                categoriesHtml = `Kelas Aroma : <strong>${displayNames.join(', ')}</strong><br>`;
            } else {
                categoriesHtml = `Kelas Aroma : <strong>${categoryDisplayMap["Miscellaneous"] || "N/A"}</strong><br>`;
            }

            notesDiv.innerHTML = `
                ${categoriesHtml}
                <small>Top: ${aroma.topNote || '-'}</small><br>
                <small>Middle: ${aroma.middleNote || '-'}</small><br>
                <small>Base: ${aroma.baseNote || '-'}</small>
            `;
            card.appendChild(notesDiv);

        } else if (card) {
            // Jika tidak ada data, tetap tampilkan placeholder
            card.innerHTML = `
                <div class="booster-name">BO${index + 1}</div>
                <img src="Booster/booster-image.jpg" alt="Booster Image ${index + 1}" class="booster-card-image">
                <div class="booster-notes">
                    <small>Top: -</small><br>
                    <small>Middle: -</small><br>
                    <small>Base: -</small>
                </div>
            `;
        }
    });

    const oldDisplayContainer = document.getElementById('aroma-display-container');
    if (oldDisplayContainer) {
        oldDisplayContainer.style.display = 'none';
    }
}

// === DATA AROMA NEW ARRIVAL ===
// 1. Tentukan nomor parfum yang baru datang di sini
const naKarakterNos = [1, 6, 89, 56, 98, 125];
const naInspiredNos = [2, 56, 67, 89, 99, 101];

// 2. Fungsi untuk mengambil data dari gudang + override Kepala Toko + parfum baru masa aktif NA
function getNewArrivalAromas() {
    const overrides = getStorePromoNaOverrides();
    const naAromas = [];

    if (overrides && Array.isArray(overrides.NA)) {
        overrides.NA.forEach(entry => {
            if (entry.customNewId) {
                const customFound = getStoreNewCustomAromas().find(c => c.id === entry.customNewId && c.naActive);
                if (customFound) naAromas.push({ ...customFound });
                return;
            }
            const srcType = entry.source === 'Karakter' ? 'Karakter' : 'Inspired';
            const gudang = srcType === 'Karakter'
                ? (typeof karakterAromas !== 'undefined' ? karakterAromas : [])
                : (typeof inspiredAromas !== 'undefined' ? inspiredAromas : []);
            const found = gudang.find(a => a.no === Number(entry.no));
            if (found) {
                naAromas.push({ ...found, source: srcType });
            } else {
                console.warn(`New Arrival: aroma ${srcType} no. ${entry.no} tidak ditemukan di aromas_data.js`);
            }
        });
    } else {
        if (typeof karakterAromas !== 'undefined' && Array.isArray(karakterAromas)) {
            naKarakterNos.forEach(no => {
                const aroma = karakterAromas.find(a => a.no === no);
                if (aroma) {
                    naAromas.push({ ...aroma, source: 'Karakter' });
                } else {
                    console.warn(`New Arrival: aroma Karakter no. ${no} tidak ditemukan di aromas_data.js`);
                }
            });
        }

        if (typeof inspiredAromas !== 'undefined' && Array.isArray(inspiredAromas)) {
            naInspiredNos.forEach(no => {
                const aroma = inspiredAromas.find(a => a.no === no);
                if (aroma) {
                    naAromas.push({ ...aroma, source: 'Inspired' });
                } else {
                    console.warn(`New Arrival: aroma Inspired no. ${no} tidak ditemukan di aromas_data.js`);
                }
            });
        }
    }

    // Parfum baru buatan Kepala Toko / Asisten otomatis masuk NA selama masa berlakunya aktif
    getStoreNewCustomAromas()
        .filter(c => c.naActive)
        .forEach(c => {
            const exists = naAromas.some(a =>
                (a.id && c.id && a.id === c.id) ||
                (!a.isStoreCustomNew && a.no === c.no && a.source === c.source)
            );
            if (!exists) naAromas.push({ ...c });
        });

    return naAromas;
}

// 3. Fungsi untuk merakit kotak HTML secara otomatis (seragam dengan Timteng-Eropa)
function displayNewArrivalAromas() {
    const container = document.getElementById('newArrivalContainer');
    if (!container) return; // Abaikan kalau bukan di halaman NA

    container.innerHTML = ''; // Hapus teks "Memuat..."
    getNewArrivalAromas().forEach(aroma => {
        const isKarakter = aroma.source === 'Karakter';
        const namaParfum = isKarakter ? aroma.namaBesar : aroma.namaKecil;

        const card = document.createElement('div');
        card.className = 'na-card';

        const badge = document.createElement('div');
        badge.className = 'na-badge ' + (isKarakter ? 'karakter' : 'inspired');
        badge.textContent = isKarakter ? 'Karakter' : 'Inspired';

        const img = document.createElement('img');
        img.className = 'na-card-image';
        img.alt = namaParfum || 'Aroma';
        img.loading = 'lazy';
        img.src = (aroma.tanpaData || aroma.isStoreCustomNew)
            ? 'assets/images/placeholder.jpg'
            : `${isKarakter ? 'assets/aromaKarakter/' : 'assets/aromaInspired/'}${aroma.no}.jpg`;
        img.onerror = function () {
            this.onerror = null;
            this.src = 'assets/images/placeholder.jpg';
        };

        const name = document.createElement('h3');
        name.className = 'na-card-name';
        name.textContent = namaParfum || 'Nama Tidak Tersedia';

        const notes = document.createElement('div');
        notes.className = 'na-card-notes';
        [['Top', aroma.topNote], ['Middle', aroma.middleNote], ['Base', aroma.baseNote]].forEach(([label, value], i) => {
            if (i > 0) notes.appendChild(document.createElement('br'));
            const line = document.createElement('small');
            line.textContent = `${label}: ${value || '-'}`;
            notes.appendChild(line);
        });

        card.appendChild(badge);
        card.appendChild(img);
        card.appendChild(name);
        card.appendChild(notes);
        container.appendChild(card);
    });
}

// === DATA AROMA TIMTENG-EROPA ===
const timtengEropaItems = [
    // --- Inspired (nama yang tampil = namaKecil) ---
    { type: 'Inspired', nama: 'Burbery Goddes' },       // 1. belum ada di data
    { type: 'Inspired', no: 84 },                       // 2. Guci Rush 2
    { type: 'Inspired', no: 93 },                       // 3. HMNS Orgasm
    { type: 'Inspired', no: 105 },                      // 4. Jomalone Poppy
    { type: 'Inspired', no: 106 },                      // 5. Jomalone Wood Sage & Sea Salt (di data: "Jomalone Sea Salt")
    { type: 'Inspired', no: 110 },                      // 6. Kayali Vanila
    { type: 'Inspired', no: 116 },                      // 7. LV Monde
    { type: 'Inspired', nama: 'LV Ombre Nomade' },      // 8. di data hanya ada sebagai Karakter no. 20 (Blue Shine)
    { type: 'Inspired', no: 117 },                      // 9. LV Rose the Vent
    { type: 'Inspired', no: 132 },                      // 10. Paco One Million Lucky
    { type: 'Inspired', no: 145 },                      // 11. Santal Lelabo
    { type: 'Inspired', no: 155 },                      // 12. Tomford Tobaco Vanilla
    { type: 'Inspired', no: 68 },                       // 13. Versace Erost Flame (di data: "Erost Flame")
    { type: 'Inspired', nama: 'Xerjoff Erba Pura' },    // 14. belum ada di data
    { type: 'Inspired', no: 187 },                      // 15. Zara Gardenia
    { type: 'Inspired', no: 190 },                      // 16. Zara Man
    { type: 'Inspired', no: 191 },                      // 17. Zara Orchid
    { type: 'Inspired', no: 196 },                      // 18. Zara Wonderose
    // --- Karakter (nama yang tampil = namaBesar) ---
    { type: 'Karakter', no: 105 },                      // 19. Ood Super
    { type: 'Karakter', no: 2 },                        // 20. Aquazone
    { type: 'Karakter', no: 161 },                      // 21. Classy Way
    { type: 'Karakter', no: 44 },                       // 22. Eramus
    { type: 'Karakter', no: 160 },                      // 23. Eternal Dream
    { type: 'Karakter', no: 49 },                       // 24. Fabolous
    { type: 'Karakter', no: 62 },                       // 25. Guci Gold
    { type: 'Karakter', no: 73 },                       // 26. Juno
    { type: 'Karakter', no: 83 },                       // 27. Lugsary
    { type: 'Karakter', no: 155 },                      // 28. Sisleys (di data: "Sis Leys")
    { type: 'Karakter', no: 157 },                      // 29. Tokyo 2020
    { type: 'Karakter', no: 158 }                       // 30. Vanila Bliss
];

// Mengubah daftar di atas menjadi data aroma lengkap (dengan notes) dari aromas_data.js + override TE
function getTimtengEropaAromas() {
    const overrides = getStorePromoNaOverrides();
    let items = [];

    if (overrides && Array.isArray(overrides.TE)) {
        items = overrides.TE.map(entry => {
            if (entry.customNewId) {
                const customFound = getStoreNewCustomAromas().find(c => c.id === entry.customNewId);
                if (customFound) return { ...customFound };
            }
            if (entry.customName) {
                return {
                    source: entry.source === 'Karakter' ? 'Karakter' : 'Inspired',
                    namaBesar: entry.customName,
                    namaKecil: entry.customName,
                    topNote: entry.topNote || '',
                    middleNote: entry.middleNote || '',
                    baseNote: entry.baseNote || '',
                    tanpaData: true
                };
            }
            const sumber = entry.type === 'Karakter'
                ? (typeof karakterAromas !== 'undefined' ? karakterAromas : [])
                : (typeof inspiredAromas !== 'undefined' ? inspiredAromas : []);
            if (entry.no !== undefined && entry.no !== null) {
                const aroma = sumber.find(a => a.no === Number(entry.no));
                if (aroma) return { ...aroma, source: entry.type };
            }
            return { source: entry.type || 'Inspired', namaBesar: entry.nama || '-', namaKecil: entry.nama || '-', tanpaData: true };
        });
    } else {
        items = timtengEropaItems.map(item => {
            const sumber = item.type === 'Karakter'
                ? (typeof karakterAromas !== 'undefined' ? karakterAromas : [])
                : (typeof inspiredAromas !== 'undefined' ? inspiredAromas : []);
            if (item.no !== undefined) {
                const aroma = sumber.find(a => a.no === item.no);
                if (aroma) return { ...aroma, source: item.type };
                console.warn(`Timteng-Eropa: aroma ${item.type} no. ${item.no} tidak ditemukan di aromas_data.js`);
            }
            // Aroma belum ada di data: tampilkan namanya saja
            return { source: item.type, namaBesar: item.nama, namaKecil: item.nama, tanpaData: true };
        });
    }

    // Parfum baru toko yang juga dicentang masuk TE otomatis ikut tampil di TE
    getStoreNewCustomAromas()
        .filter(c => c.alsoTe)
        .forEach(c => {
            const exists = items.some(it =>
                (it.id && c.id && it.id === c.id) ||
                (String(it.namaBesar || '').toLowerCase() === c.namaBesar.toLowerCase())
            );
            if (!exists) items.push({ ...c });
        });

    return items;
}

// Merakit kartu-kartu di halaman timteng-eropa.html
function displayTimtengEropaAromas() {
    const container = document.getElementById('timtengEropaContainer');
    if (!container) return; // Abaikan kalau bukan di halaman Timteng-Eropa

    container.innerHTML = '';
    getTimtengEropaAromas().forEach(aroma => {
        const isKarakter = aroma.source === 'Karakter';
        // Aturan nama (sama dengan New Arrival): Karakter pakai namaBesar, Inspired pakai namaKecil
        const namaParfum = isKarakter ? aroma.namaBesar : aroma.namaKecil;

        const card = document.createElement('div');
        card.className = 'timteng-card';

        const badge = document.createElement('div');
        badge.className = 'timteng-badge ' + (isKarakter ? 'karakter' : 'inspired');
        badge.textContent = isKarakter ? 'Karakter' : 'Inspired';

        const img = document.createElement('img');
        img.className = 'timteng-card-image';
        img.alt = namaParfum || 'Aroma';
        img.loading = 'lazy';
        img.src = (aroma.tanpaData || aroma.isStoreCustomNew)
            ? 'assets/images/placeholder.jpg'
            : `${isKarakter ? 'assets/aromaKarakter/' : 'assets/aromaInspired/'}${aroma.no}.jpg`;
        img.onerror = function () {
            this.onerror = null;
            this.src = 'assets/images/placeholder.jpg';
        };

        const name = document.createElement('h3');
        name.className = 'timteng-card-name';
        name.textContent = namaParfum || 'Nama Tidak Tersedia';

        const notes = document.createElement('div');
        notes.className = 'timteng-card-notes';
        [['Top', aroma.topNote], ['Middle', aroma.middleNote], ['Base', aroma.baseNote]].forEach(([label, value], i) => {
            if (i > 0) notes.appendChild(document.createElement('br'));
            const line = document.createElement('small');
            line.textContent = `${label}: ${value || '-'}`;
            notes.appendChild(line);
        });

        card.appendChild(badge);
        card.appendChild(img);
        card.appendChild(name);
        card.appendChild(notes);
        container.appendChild(card);
    });
}

// === DATA AROMA PARFUM MALAM (MUTLAK PUSAT) ===
const parfumMalamItems = [
    { no: 151, nama: 'Switzal' },   // Switzal
    { no: 94,  nama: 'Extreme' },   // Incanto Shine
    { no: 54,  nama: 'COC' },       // Coffee Oh Coklat
    { no: 147, nama: 'Soft' }       // Selena Gomez
];

function getParfumMalamAromas() {
    const sumber = (typeof inspiredAromas !== 'undefined' && Array.isArray(inspiredAromas)) ? inspiredAromas : [];
    return parfumMalamItems.map(item => {
        const aroma = sumber.find(a => a.no === item.no);
        return {
            ...(aroma || {}),
            no: item.no,
            nama: item.nama,
            namaKecil: (aroma && aroma.namaKecil) ? aroma.namaKecil : item.nama,
            namaBesar: item.nama,
            source: 'Inspired'
        };
    });
}

// Merakit kartu-kartu di halaman parfum-malam.html
function displayParfumMalamAromas() {
    const container = document.getElementById('parfumMalamContainer');
    if (!container) return; // Abaikan kalau bukan di halaman Parfum Malam

    container.innerHTML = '';
    getParfumMalamAromas().forEach(item => {
        const aroma = (typeof inspiredAromas !== 'undefined' ? inspiredAromas : []).find(a => a.no === item.no);
        if (!aroma) console.warn(`Parfum Malam: aroma Inspired no. ${item.no} tidak ditemukan di aromas_data.js`);

        const card = document.createElement('div');
        card.className = 'malam-card';

        const img = document.createElement('img');
        img.className = 'malam-card-image';
        img.alt = item.nama;
        img.loading = 'lazy';
        img.src = `assets/aromaInspired/${item.no}.jpg`;
        img.onerror = function () {
            this.onerror = null;
            this.src = 'assets/images/placeholder.jpg';
        };

        const name = document.createElement('h3');
        name.className = 'malam-card-name';
        name.textContent = item.nama;

        card.appendChild(img);
        card.appendChild(name);

        if (aroma) {
            // Aroma acuan (hanya ditampilkan jika berbeda dengan nama Parfum Malam)
            if (aroma.namaKecil && aroma.namaKecil.trim().toLowerCase() !== item.nama.trim().toLowerCase()) {
                const acuan = document.createElement('p');
                acuan.className = 'malam-card-acuan';
                acuan.textContent = `Inspired: ${aroma.namaKecil}`;
                card.appendChild(acuan);
            }

            // Kelas aroma (2 kategori dominan, sama seperti di kartu lain)
            const kelas = document.createElement('p');
            kelas.className = 'malam-card-kelas';
            kelas.textContent = 'Kelas Aroma: ' + getDominantCategoriesFromNotes(aroma)
                .map(cat => categoryDisplayMap[cat] || cat).join(', ');
            card.appendChild(kelas);

            const notes = document.createElement('div');
            notes.className = 'malam-card-notes';
            [['Top', aroma.topNote], ['Middle', aroma.middleNote], ['Base', aroma.baseNote]].forEach(([label, value], i) => {
                if (i > 0) notes.appendChild(document.createElement('br'));
                const line = document.createElement('small');
                line.textContent = `${label}: ${value || '-'}`;
                notes.appendChild(line);
            });
            card.appendChild(notes);
        }

        container.appendChild(card);
    });
}

// === DATA AROMA FLASH SALE ===
const flashSaleInspiredNos = [126, 80, 66, 198, 199, 6];
const flashSaleKarakterNos = [51, 145];

function getFlashSaleAromas() {
    const overrides = getStorePromoNaOverrides();
    const flashSaleAromas = [];

    if (overrides && Array.isArray(overrides.FS)) {
        overrides.FS.forEach(entry => {
            if (entry.customName) {
                flashSaleAromas.push({
                    source: entry.source === 'Karakter' ? 'Karakter' : 'Inspired',
                    namaBesar: entry.customName,
                    namaKecil: entry.customName,
                    topNote: entry.topNote || '',
                    middleNote: entry.middleNote || '',
                    baseNote: entry.baseNote || '',
                    tanpaData: true
                });
                return;
            }
            const srcType = entry.source === 'Karakter' ? 'Karakter' : 'Inspired';
            const gudang = srcType === 'Karakter'
                ? (typeof karakterAromas !== 'undefined' ? karakterAromas : [])
                : (typeof inspiredAromas !== 'undefined' ? inspiredAromas : []);
            const found = gudang.find(a => a.no === Number(entry.no));
            if (found) {
                flashSaleAromas.push({ ...found, source: srcType });
            } else {
                console.warn(`Flash Sale: aroma ${srcType} no. ${entry.no} tidak ditemukan di aromas_data.js`);
            }
        });
        return flashSaleAromas;
    }

    if (typeof inspiredAromas === 'undefined' || !Array.isArray(inspiredAromas)) {
        console.error("Kesalahan: 'inspiredAromas' tidak ditemukan atau bukan array.");
    } else {
        flashSaleInspiredNos.forEach(no => {
            const aroma = inspiredAromas.find(a => a.no === no);
            if (aroma) {
                flashSaleAromas.push({ ...aroma, source: 'Inspired' });
            } else {
                console.warn(`Flash Sale: aroma Inspired no. ${no} tidak ditemukan di aromas_data.js`);
            }
        });
    }

    if (typeof karakterAromas === 'undefined' || !Array.isArray(karakterAromas)) {
        console.error("Kesalahan: 'karakterAromas' tidak ditemukan atau bukan array.");
    } else {
        flashSaleKarakterNos.forEach(no => {
            const aroma = karakterAromas.find(a => a.no === no);
            if (aroma) {
                flashSaleAromas.push({ ...aroma, source: 'Karakter' });
            } else {
                console.warn(`Flash Sale: aroma Karakter no. ${no} tidak ditemukan di aromas_data.js`);
            }
        });
    }

    return flashSaleAromas;
}

function displayFlashSaleAromas() {
    const container = document.getElementById('flashSaleContainer');
    if (!container) return; // Abaikan kalau bukan di halaman Flash Sale

    container.innerHTML = ''; // Hapus teks "Memuat..."
    getFlashSaleAromas().forEach(aroma => {
        const isKarakter = aroma.source === 'Karakter';
        const namaParfum = isKarakter ? aroma.namaBesar : aroma.namaKecil;

        const card = document.createElement('div');
        card.className = 'fs-card';

        const badge = document.createElement('div');
        badge.className = 'fs-badge ' + (isKarakter ? 'karakter' : 'inspired');
        badge.textContent = isKarakter ? 'Karakter' : 'Inspired';

        const img = document.createElement('img');
        img.className = 'fs-card-image';
        img.alt = namaParfum || 'Aroma';
        img.loading = 'lazy';
        img.src = aroma.tanpaData
            ? 'assets/images/placeholder.jpg'
            : `${isKarakter ? 'assets/aromaKarakter/' : 'assets/aromaInspired/'}${aroma.no}.jpg`;
        img.onerror = function () {
            this.onerror = null;
            this.src = 'assets/images/placeholder.jpg';
        };

        const name = document.createElement('h3');
        name.className = 'fs-card-name';
        name.textContent = namaParfum || 'Nama Tidak Tersedia';

        const notes = document.createElement('div');
        notes.className = 'fs-card-notes';
        [['Top', aroma.topNote], ['Middle', aroma.middleNote], ['Base', aroma.baseNote]].forEach(([label, value], i) => {
            if (i > 0) notes.appendChild(document.createElement('br'));
            const line = document.createElement('small');
            line.textContent = `${label}: ${value || '-'}`;
            notes.appendChild(line);
        });

        card.appendChild(badge);
        card.appendChild(img);
        card.appendChild(name);
        card.appendChild(notes);
        container.appendChild(card);
    });
}


// Event Listener yang akan dijalankan saat DOM selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    // Logic untuk aroma-notes.html
    if (window.location.pathname.includes('aroma-notes.html')) {
        // Pastikan inspiredAromas sudah dimuat sebelum memanggil classifyAromasForPopup
        if (typeof inspiredAromas !== 'undefined' && Array.isArray(inspiredAromas)) {
            classifiedAromas = classifyAromasForPopup();
        } else {
            console.error("Kesalahan: 'inspiredAromas' tidak ditemukan saat mencoba mengklasifikasikan aroma.");
        }

        const classCards = document.querySelectorAll('.class-card');

        // --- LOGIC UNTUK GAMBAR KELAS AROMA DI AROMA-NOTES.HTML ---
        const imagePathPrefix = 'assets/aroma-icons/';
        const imageExtension = '.jpg';

        const aromaNotesImageFileNameMap = {
            'Citrus': 'citrus',
            'Fruity': 'fruity',
            'Floral': 'floral',
            'Aromatic/Herbal': 'herbal',
            'Spicy': 'rempah',
            'Sweet/Gourmand': 'manis',
            'Woody': 'kayu',
            'Oud': 'oud',
            'Resin/Balsamic': 'resin',
            'Musk/Amber': 'hewan',
            'Coffee/Tobacco': 'minuman',
            'Green': 'alam',
            'Fresh/Clean': 'segar-bersih',
            'Leather': 'kulit',
            'Powdery': 'bedak',
            'Aquatic/Ozonic': 'akuatik',
            'Miscellaneous': 'lain-lain'
        };

        classCards.forEach(card => {
            const dataCategory = card.dataset.category;
            const classBlockElement = card.querySelector('.class-block');

            if (dataCategory && classBlockElement) {
                const imageFileName = aromaNotesImageFileNameMap[dataCategory];
                if (imageFileName) {
                    const imageUrl = `${imagePathPrefix}${imageFileName}${imageExtension}`;

                    classBlockElement.style.backgroundImage = `url('${imageUrl}')`;
                    classBlockElement.style.backgroundSize = 'cover';
                    classBlockElement.style.backgroundPosition = 'center';
                    classBlockElement.style.backgroundRepeat = 'no-repeat';
                    classBlockElement.style.backgroundColor = 'transparent';
                    classBlockElement.style.overflow = 'hidden';
                } else {
                    console.warn(`Peringatan: Tidak ada nama file gambar yang ditemukan di aromaNotesImageFileNameMap untuk kategori: ${dataCategory}`);
                }
            }
        });
        // --- AKHIR LOGIC UNTUK GAMBAR KELAS AROMA DI AROMA-NOTES.HTML ---

        // Event Listener untuk setiap kartu kategori di aroma-notes.html
        classCards.forEach(card => {
            card.addEventListener('click', () => {
                const categoryToFilter = card.dataset.category; // Ambil kategori dari data-attribute
                if (categoryToFilter) {
                    displayAromasInPopup(categoryToFilter); // Panggil fungsi popup
                }
            });
        });

        // Hapus atau sembunyikan container display lama
        const oldDisplayContainer = document.getElementById('aroma-display-container');
        if (oldDisplayContainer) {
            oldDisplayContainer.style.display = 'none';
        }

        // Event listener untuk kotak pencarian di dalam popup
        const popupSearchInput = document.getElementById('popup-search');
        if (popupSearchInput) {
            popupSearchInput.addEventListener('input', (event) => {
                renderPopupCards(event.target.value);
            });
        }

        // Event listener untuk tombol close popup
        const closeButton = document.querySelector('#aroma-popup-content .close-popup-button');
        if (closeButton) {
            closeButton.addEventListener('click', closeAromaPopup);
        }

        // Event listener untuk menutup popup saat mengklik overlay
        const popupOverlay = document.getElementById('aroma-popup-overlay');
        if (popupOverlay) {
            popupOverlay.addEventListener('click', (event) => {
                if (event.target === popupOverlay) {
                    closeAromaPopup();
                }
            });
        }

        // Buka popup otomatis jika alamat halaman berisi "#kelas-<kategori>" (misalnya dari kotak Kelas Aroma di beranda)
        function bukaKelasDariAlamat() {
            const cocok = /^#kelas-(.+)$/.exec(window.location.hash || '');
            if (!cocok) return;
            classCards.forEach(card => {
                const kategori = card.dataset.category;
                if (kategori && getSafeCategoryName(kategori).toLowerCase() === decodeURIComponent(cocok[1]).toLowerCase()) {
                    displayAromasInPopup(kategori);
                }
            });
        }
        bukaKelasDariAlamat();
        window.addEventListener('hashchange', bukaKelasDariAlamat);
    }

    // === Logic BARU untuk new-arrival.html ===
    if (window.location.pathname.includes('new-arrival.html')) {
        displayNewArrivalAromas();
    }

    // === Logic untuk parfum-malam.html ===
    if (window.location.pathname.includes('parfum-malam.html')) {
        displayParfumMalamAromas();
    }

    // === Logic untuk timteng-eropa.html ===
    if (window.location.pathname.includes('timteng-eropa.html')) {
        displayTimtengEropaAromas();
    }

    // Logic untuk booster.html
    if (window.location.pathname.includes('booster.html')) {
        displayBoosterAromas();
    }

    // === Logic BARU untuk flash-sale.html ===
    if (window.location.pathname.includes('flash-sale.html')) {
        displayFlashSaleAromas();
    }

    // Logic untuk homepage (index.html) images.
    // Beranda dikenali dari adanya kotak Kelas Aroma (bukan dari alamat folder), jadi tetap jalan
    // walau situs ditaruh di folder lain, misalnya di GitHub Pages (https://nama.github.io/nama-repo/).
    const isHomePage = document.querySelector('.aroma-classes-grid-main-page') !== null;

    if (isHomePage) {
        const aromaClassItems = document.querySelectorAll('.aroma-class-item-main-page');
        const imagePathPrefix = 'assets/aroma-icons/';
        const imageExtension = '.jpg';

        const categoryImagePrefixMap = {
            'jeruk': 'citrus',
            'buah-buahan': 'fruity',
            'bunga': 'floral',
            'kayu-kayuan': 'kayu',
            'resin-balsam': 'resin',
            'aroma-alam': 'alam'
        };

        aromaClassItems.forEach(item => {
            const aromaNameElement = item.querySelector('.aroma-class-name-main-page');
            const aromaBoxElement = item.querySelector('.aroma-class-box-main-page');

            if (aromaNameElement && aromaBoxElement) {
                let aromaNameFromHTML = aromaNameElement.textContent.trim();
                let normalizedKey = aromaNameFromHTML
                    .toLowerCase()
                    .replace(/ - /g, '-')
                    .replace(/ & /g, '-')
                    .replace(/\s/g, '-')
                    .replace(/[^a-z0-9-]/g, '')
                    .replace(/-+/g, '-');

                const imageFileNamePrefix = categoryImagePrefixMap[normalizedKey] || normalizedKey;

                const imageUrl = `${imagePathPrefix}${imageFileNamePrefix}${imageExtension}`;

                aromaBoxElement.style.backgroundImage = `url('${imageUrl}')`;
                aromaBoxElement.style.backgroundSize = 'cover';
                aromaBoxElement.style.backgroundPosition = 'center';
                aromaBoxElement.style.backgroundRepeat = 'no-repeat';
                aromaBoxElement.style.overflow = 'hidden';
                aromaBoxElement.style.backgroundColor = 'transparent';

                // Kotak bisa diklik: membuka popup kategori yang sama di aroma-notes.html
                const kategori = getCategoryKeyFromDisplayName(aromaNameFromHTML);
                if (kategori && item.parentNode && !item.parentNode.classList.contains('aroma-class-link')) {
                    const tautan = document.createElement('a');
                    tautan.className = 'aroma-class-link';
                    tautan.href = `aroma-notes.html#kelas-${getSafeCategoryName(kategori)}`;
                    tautan.title = `Lihat aroma kelas ${aromaNameFromHTML}`;
                    item.parentNode.insertBefore(tautan, item);
                    tautan.appendChild(item);
                }
            }
        });

        // Gaya kecil untuk tautan kotak Kelas Aroma
        if (!document.getElementById('aroma-class-link-style')) {
            const style = document.createElement('style');
            style.id = 'aroma-class-link-style';
            style.textContent = `
                .aroma-class-link { display: block; text-decoration: none; color: inherit; cursor: pointer; }
                .aroma-class-item-main-page { transition: transform 0.2s ease-in-out; }
                .aroma-class-link:hover .aroma-class-item-main-page { transform: translateY(-4px); }
            `;
            document.head.appendChild(style);
        }
    }
});
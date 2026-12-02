export interface MasterVariantSeed {
  name: string;
  skuPrefix?: string;
  barcode?: string;
  suggestedPricePaise: number;
  mrpPaise?: number;
  defaultStock: number;
  unitLabel?: string;
}

export interface MasterProductSeed {
  code: string;
  name: string;
  description: string;
  storeTypes: string[];
  category: string;
  subCategory: string;
  searchAliases: string[];
  gstPercent: number;
  emoji: string;
  imageUrl?: string;
  sortOrder: number;
  variants: MasterVariantSeed[];
}

export const STORE_TYPE_PACKS = [
  {
    code: 'SABJI_MANDI',
    label: 'Sabji Mandi & Fruits',
    emoji: '🥦',
    description: 'Daily vegetables, leafy greens, herbs, and seasonal fruits with 250g/500g/1kg weights.',
  },
  {
    code: 'GENERAL_STORE',
    label: 'General Store & Kirana',
    emoji: '🛒',
    description: 'Atta, rice, dals, oils, spices, packaged snacks, soaps, and everyday household staples.',
  },
  {
    code: 'DAIRY_BAKERY',
    label: 'Dairy & Morning Bakery',
    emoji: '🥛',
    description: 'Milk pouches, fresh paneer, curd, butter, eggs, breads, pav, and biscuits.',
  },
  {
    code: 'SNACKS_HOME_CHEF',
    label: 'Snacks & Home Kitchen',
    emoji: '🥟',
    description: 'Chivda, pickles, laddoo, cold drinks, mineral water, and ready-to-eat namkeen.',
  },
] as const;

export const MASTER_PRODUCT_IMAGES: Record<string, string> = {
  'MC-SABJI-TOMATO': 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-ONION': 'https://images.unsplash.com/photo-1615486171815-2611a6e3cd02?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-POTATO': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-PALAK': 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-CORIANDER': 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-CHILLI': 'https://images.unsplash.com/photo-1597115580039-b849ed2d6398?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-GINGER': 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-GARLIC': 'https://images.unsplash.com/photo-1625229466998-42ee9c597290?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-LEMON': 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-BHINDI': 'https://images.unsplash.com/photo-1523349462262-054f5b3aa500?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-CAULIFLOWER': 'https://images.unsplash.com/photo-1510627498534-cf7e9002facc?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-CABBAGE': 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-CARROT': 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-CUCUMBER': 'https://images.unsplash.com/photo-1523349462262-054f5b3aa500?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-BRINJAL': 'https://images.unsplash.com/photo-1528826007177-f38517ce9a8a?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-METHI': 'https://images.unsplash.com/photo-1595855759920-86582396756a?auto=format&fit=crop&w=500&q=80',
  'MC-SABJI-PEAS': 'https://images.unsplash.com/photo-1587334207407-deb137a955ba?auto=format&fit=crop&w=500&q=80',
  'MC-FRUIT-BANANA': 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=500&q=80',
  'MC-FRUIT-APPLE': 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=500&q=80',
  'MC-FRUIT-ORANGE': 'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-ATTA-AASHIRVAAD': 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-RICE-BASMATI': 'https://images.unsplash.com/photo-1630409346824-4f0e7b080087?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-RICE-KOLAM': 'https://images.unsplash.com/photo-1630409346824-4f0e7b080087?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-POHA': 'https://images.unsplash.com/photo-1630409346824-4f0e7b080087?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-TOOR-DAL': 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-MOONG-DAL': 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-CHANA-DAL': 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-OIL-SUNFLOWER': 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-GHEE-AMUL': 'https://images.unsplash.com/photo-1708793873401-e8c6c153b76a?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-SALT-TATA': 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-SUGAR': 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-BESAN': 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-TEA-TATA': 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-MAGGI': 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-PARLEG': 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-PEANUTS': 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-HALDI': 'https://images.unsplash.com/photo-1666818398897-381dd5eb9139?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-MIRCHI-PWD': 'https://images.unsplash.com/photo-1597115580039-b849ed2d6398?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-JEERA': 'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-SURF': 'https://images.unsplash.com/photo-1642429970888-b8bf4bd24462?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-DETTOL-SOAP': 'https://images.unsplash.com/photo-1739984730991-3a592bc6f12d?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-COLGATE': 'https://images.unsplash.com/photo-1759910548177-638d4e6ee0d5?auto=format&fit=crop&w=500&q=80',
  'MC-KIRANA-VIM': 'https://images.unsplash.com/photo-1740325952758-eff797651e2d?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-MILK-TAAZA': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-MILK-GOLD': 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-PANEER': 'https://images.unsplash.com/photo-1563300806-fe496a006daa?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-CURD': 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-BUTTER': 'https://images.unsplash.com/photo-1708793873401-e8c6c153b76a?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-BREAD': 'https://images.unsplash.com/photo-1598373182133-52452f7691ef?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-PAV': 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-EGGS': 'https://images.unsplash.com/photo-1598965675045-45c5e72c7d05?auto=format&fit=crop&w=500&q=80',
  'MC-DAIRY-CHEESE': 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=500&q=80',
  'MC-SNACK-CHIVDA': 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=500&q=80',
  'MC-SNACK-BHUJIA': 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=500&q=80',
  'MC-BEV-WATER': 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=500&q=80',
  'MC-BEV-COLD-DRINK': 'https://images.unsplash.com/photo-1627362243539-d75798dff766?auto=format&fit=crop&w=500&q=80',
  'MC-HOME-PICKLE': 'https://images.unsplash.com/photo-1519147683487-66e0c2d0b5a0?auto=format&fit=crop&w=500&q=80',
  'MC-HOME-LADDOO': 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=500&q=80',
};

export function resolveMasterProductImage(code?: string, name?: string, category?: string): string {
  const cleanCode = (code || '').trim().toUpperCase();
  if (cleanCode && MASTER_PRODUCT_IMAGES[cleanCode]) {
    return MASTER_PRODUCT_IMAGES[cleanCode];
  }
  const text = `${name || ''} ${category || ''}`.toLowerCase();
  if (/tomato|tamatar/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-TOMATO'];
  if (/onion|kanda|pyaaz|pyaz/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-ONION'];
  if (/potato|aloo|batata/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-POTATO'];
  if (/spinach|palak|cabbage|gobhi/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-PALAK'];
  if (/coriander|kothimbir|dhaniya|methi/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-CORIANDER'];
  if (/chilli|mirch|mirchi|tikhat/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-CHILLI'];
  if (/ginger|adrak/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-GINGER'];
  if (/garlic|lehsun|lasun/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-GARLIC'];
  if (/lemon|nimbu|limbu/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-LEMON'];
  if (/carrot|gajar/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-CARROT'];
  if (/brinjal|baingan|eggplant/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-BRINJAL'];
  if (/peas|matar/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-PEAS'];
  if (/bhindi|okra|cucumber|kheera/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-BHINDI'];
  if (/banana|kela/.test(text)) return MASTER_PRODUCT_IMAGES['MC-FRUIT-BANANA'];
  if (/apple|seb/.test(text)) return MASTER_PRODUCT_IMAGES['MC-FRUIT-APPLE'];
  if (/orange|santra/.test(text)) return MASTER_PRODUCT_IMAGES['MC-FRUIT-ORANGE'];
  if (/pickle|achar|lonche/.test(text)) return MASTER_PRODUCT_IMAGES['MC-HOME-PICKLE'];
  if (/laddoo|laddu|sweet|mithai|gulab/.test(text)) return MASTER_PRODUCT_IMAGES['MC-HOME-LADDOO'];
  if (/milk|taaza|gold|doodh/.test(text)) return MASTER_PRODUCT_IMAGES['MC-DAIRY-MILK-TAAZA'];
  if (/paneer|cottage/.test(text)) return MASTER_PRODUCT_IMAGES['MC-DAIRY-PANEER'];
  if (/curd|dahi|yogurt/.test(text)) return MASTER_PRODUCT_IMAGES['MC-DAIRY-CURD'];
  if (/cheese/.test(text)) return MASTER_PRODUCT_IMAGES['MC-DAIRY-CHEESE'];
  if (/butter|ghee/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-GHEE-AMUL'];
  if (/bread/.test(text)) return MASTER_PRODUCT_IMAGES['MC-DAIRY-BREAD'];
  if (/pav|bakery/.test(text)) return MASTER_PRODUCT_IMAGES['MC-DAIRY-PAV'];
  if (/egg|ande|anda/.test(text)) return MASTER_PRODUCT_IMAGES['MC-DAIRY-EGGS'];
  if (/tea|chai|coffee/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-TEA-TATA'];
  if (/maggi|noodle/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-MAGGI'];
  if (/biscuit|parle|cookie/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-PARLEG'];
  if (/peanut|shengdana/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-PEANUTS'];
  if (/turmeric|haldi/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-HALDI'];
  if (/cumin|jeera|jira/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-JEERA'];
  if (/water|bisleri|mineral/.test(text)) return MASTER_PRODUCT_IMAGES['MC-BEV-WATER'];
  if (/cola|thums|coke|drink|soda|juice/.test(text)) return MASTER_PRODUCT_IMAGES['MC-BEV-COLD-DRINK'];
  if (/bhujia|chivda|namkeen|sev|chips|snack/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SNACK-BHUJIA'];
  if (/surf|detergent|wash/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-SURF'];
  if (/soap|dettol|sabun/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-DETTOL-SOAP'];
  if (/colgate|toothpaste/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-COLGATE'];
  if (/vim|dishwash|clean/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-VIM'];
  if (/oil|sunflower/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-OIL-SUNFLOWER'];
  if (/dal|toor|moong|chana/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-TOOR-DAL'];
  if (/rice|basmati|kolam|poha|chawal/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-RICE-BASMATI'];
  if (/atta|flour|besan|salt|sugar/.test(text)) return MASTER_PRODUCT_IMAGES['MC-KIRANA-ATTA-AASHIRVAAD'];
  if (/veg|fruit/.test(text)) return MASTER_PRODUCT_IMAGES['MC-SABJI-TOMATO'];
  return 'https://images.unsplash.com/photo-1627485937980-221c88ac04f9?auto=format&fit=crop&w=500&q=80';
}

const RAW_MASTER_CATALOG_SEED: MasterProductSeed[] = [
  // =========================================================================
  // 1. SABJI MANDI & FRUITS (20 everyday essentials)
  // =========================================================================
  {
    code: 'MC-SABJI-TOMATO',
    name: 'Fresh Desi Tomatoes (Tamatar)',
    description: 'Farm-fresh naturally ripened desi tomatoes for daily curries and salads.',
    storeTypes: ['SABJI_MANDI', 'GENERAL_STORE'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['tamatar', 'tomato', 'desi tomato', 'sabji'],
    gstPercent: 0,
    emoji: '🍅',
    sortOrder: 10,
    variants: [
      { name: '500g', skuPrefix: 'MC-TOM-500', suggestedPricePaise: 2200, mrpPaise: 2800, defaultStock: 40, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-TOM-1KG', suggestedPricePaise: 4000, mrpPaise: 5000, defaultStock: 30, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-SABJI-ONION',
    name: 'Red Onions (Kanda / Pyaaz)',
    description: 'Dry, crisp Nashik/Lasalgaon red onions sorted for daily kitchen use.',
    storeTypes: ['SABJI_MANDI', 'GENERAL_STORE'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['kanda', 'pyaaz', 'pyaz', 'onion', 'red onion'],
    gstPercent: 0,
    emoji: '🧅',
    sortOrder: 11,
    variants: [
      { name: '500g', skuPrefix: 'MC-ONI-500', suggestedPricePaise: 2500, mrpPaise: 3000, defaultStock: 50, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-ONI-1KG', suggestedPricePaise: 4500, mrpPaise: 5500, defaultStock: 50, unitLabel: '1 kg' },
      { name: '2 kg', skuPrefix: 'MC-ONI-2KG', suggestedPricePaise: 8500, mrpPaise: 10500, defaultStock: 25, unitLabel: '2 kg' },
    ],
  },
  {
    code: 'MC-SABJI-POTATO',
    name: 'Fresh Potatoes (Aloo / Batata)',
    description: 'Clean, soil-free medium-size potatoes ideal for sabzi, paratha, and fries.',
    storeTypes: ['SABJI_MANDI', 'GENERAL_STORE'],
    category: 'Vegetables & Fruits',
    subCategory: 'Root Vegetables',
    searchAliases: ['aloo', 'alu', 'batata', 'potato'],
    gstPercent: 0,
    emoji: '🥔',
    sortOrder: 12,
    variants: [
      { name: '500g', skuPrefix: 'MC-POT-500', suggestedPricePaise: 1800, mrpPaise: 2200, defaultStock: 50, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-POT-1KG', suggestedPricePaise: 3200, mrpPaise: 4000, defaultStock: 50, unitLabel: '1 kg' },
      { name: '2 kg', skuPrefix: 'MC-POT-2KG', suggestedPricePaise: 6000, mrpPaise: 7500, defaultStock: 25, unitLabel: '2 kg' },
    ],
  },
  {
    code: 'MC-SABJI-PALAK',
    name: 'Fresh Spinach (Palak)',
    description: 'Morning-harvested tender green spinach bundles, washed and trimmed.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Leafy Greens',
    searchAliases: ['palak', 'spinach', 'bhaji', 'leafy'],
    gstPercent: 0,
    emoji: '🥬',
    sortOrder: 13,
    variants: [
      { name: '250g Bundle', skuPrefix: 'MC-PLK-250', suggestedPricePaise: 2000, mrpPaise: 2500, defaultStock: 35, unitLabel: '250g' },
      { name: '500g Value Pack', skuPrefix: 'MC-PLK-500', suggestedPricePaise: 3500, mrpPaise: 4500, defaultStock: 20, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-SABJI-CORIANDER',
    name: 'Fresh Coriander Leaves (Kothimbir / Dhaniya)',
    description: 'Aromatic fresh green coriander leaves for garnishing and chutney.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Herbs & Leafy Greens',
    searchAliases: ['dhaniya', 'kothimbir', 'sambhar', 'coriander'],
    gstPercent: 0,
    emoji: '🌿',
    sortOrder: 14,
    variants: [
      { name: '100g Bunch', skuPrefix: 'MC-COR-100', suggestedPricePaise: 1500, mrpPaise: 2000, defaultStock: 40, unitLabel: '100g' },
      { name: '250g Bunch', skuPrefix: 'MC-COR-250', suggestedPricePaise: 3000, mrpPaise: 4000, defaultStock: 25, unitLabel: '250g' },
    ],
  },
  {
    code: 'MC-SABJI-CHILLI',
    name: 'Green Chillies (Hari Mirch)',
    description: 'Spicy fresh green chillies sorted daily.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Herbs & Ginger Garlic',
    searchAliases: ['mirch', 'mirchi', 'hari mirch', 'green chilli'],
    gstPercent: 0,
    emoji: '🌶️',
    sortOrder: 15,
    variants: [
      { name: '100g', skuPrefix: 'MC-CHL-100', suggestedPricePaise: 1200, mrpPaise: 1500, defaultStock: 50, unitLabel: '100g' },
      { name: '250g', skuPrefix: 'MC-CHL-250', suggestedPricePaise: 2500, mrpPaise: 3200, defaultStock: 30, unitLabel: '250g' },
    ],
  },
  {
    code: 'MC-SABJI-GINGER',
    name: 'Fresh Ginger (Adrak)',
    description: 'Fragrant mature ginger roots for tea and curries.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Herbs & Ginger Garlic',
    searchAliases: ['adrak', 'ale', 'ginger'],
    gstPercent: 0,
    emoji: '🫚',
    sortOrder: 16,
    variants: [
      { name: '100g', skuPrefix: 'MC-GNG-100', suggestedPricePaise: 1800, mrpPaise: 2200, defaultStock: 40, unitLabel: '100g' },
      { name: '250g', skuPrefix: 'MC-GNG-250', suggestedPricePaise: 4000, mrpPaise: 4800, defaultStock: 25, unitLabel: '250g' },
    ],
  },
  {
    code: 'MC-SABJI-GARLIC',
    name: 'Desi Garlic (Lehsun / Lasun)',
    description: 'Aromatic tight-clove desi garlic bulbs.',
    storeTypes: ['SABJI_MANDI', 'GENERAL_STORE'],
    category: 'Vegetables & Fruits',
    subCategory: 'Herbs & Ginger Garlic',
    searchAliases: ['lehsun', 'lasun', 'garlic'],
    gstPercent: 0,
    emoji: '🧄',
    sortOrder: 17,
    variants: [
      { name: '100g', skuPrefix: 'MC-GRL-100', suggestedPricePaise: 2200, mrpPaise: 2800, defaultStock: 40, unitLabel: '100g' },
      { name: '250g', skuPrefix: 'MC-GRL-250', suggestedPricePaise: 5000, mrpPaise: 6000, defaultStock: 25, unitLabel: '250g' },
    ],
  },
  {
    code: 'MC-SABJI-LEMON',
    name: 'Fresh Yellow Lemon (Nimbu)',
    description: 'Juicy thin-skin yellow lemons.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['nimbu', 'limbu', 'lemon'],
    gstPercent: 0,
    emoji: '🍋',
    sortOrder: 18,
    variants: [
      { name: '4 Pieces', skuPrefix: 'MC-LMN-4PC', suggestedPricePaise: 2000, mrpPaise: 2500, defaultStock: 45, unitLabel: '4 pcs' },
      { name: '250g (~6-7 pcs)', skuPrefix: 'MC-LMN-250', suggestedPricePaise: 3200, mrpPaise: 4000, defaultStock: 30, unitLabel: '250g' },
    ],
  },
  {
    code: 'MC-SABJI-BHINDI',
    name: 'Tender Okra (Bhindi)',
    description: 'Crisp, tender green lady finger hand-picked daily.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['bhindi', 'bhendi', 'okra', 'lady finger'],
    gstPercent: 0,
    emoji: '🫛',
    sortOrder: 19,
    variants: [
      { name: '250g', skuPrefix: 'MC-BHN-250', suggestedPricePaise: 2000, mrpPaise: 2500, defaultStock: 30, unitLabel: '250g' },
      { name: '500g', skuPrefix: 'MC-BHN-500', suggestedPricePaise: 3800, mrpPaise: 4500, defaultStock: 25, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-SABJI-CAULIFLOWER',
    name: 'Fresh Cauliflower (Phool Gobhi)',
    description: 'Tight creamy-white cauliflower head.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['gobhi', 'phool gobhi', 'flower', 'cauliflower'],
    gstPercent: 0,
    emoji: '🥦',
    sortOrder: 20,
    variants: [
      { name: '1 Piece (500-700g)', skuPrefix: 'MC-GOB-1PC', suggestedPricePaise: 3500, mrpPaise: 4500, defaultStock: 20, unitLabel: '1 pc' },
    ],
  },
  {
    code: 'MC-SABJI-CABBAGE',
    name: 'Green Cabbage (Patta Gobhi)',
    description: 'Fresh leafy green cabbage head.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['patta gobhi', 'band gobhi', 'kobi', 'cabbage'],
    gstPercent: 0,
    emoji: '🥬',
    sortOrder: 21,
    variants: [
      { name: '1 Piece (~600g)', skuPrefix: 'MC-CAB-1PC', suggestedPricePaise: 2800, mrpPaise: 3500, defaultStock: 25, unitLabel: '1 pc' },
    ],
  },
  {
    code: 'MC-SABJI-CARROT',
    name: 'Sweet Red/Orange Carrots (Gajar)',
    description: 'Crunchy sweet carrots for salads, sabzi, and halwa.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Root Vegetables',
    searchAliases: ['gajar', 'carrot'],
    gstPercent: 0,
    emoji: '🥕',
    sortOrder: 22,
    variants: [
      { name: '500g', skuPrefix: 'MC-CAR-500', suggestedPricePaise: 3000, mrpPaise: 3800, defaultStock: 30, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-CAR-1KG', suggestedPricePaise: 5500, mrpPaise: 6800, defaultStock: 20, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-SABJI-CUCUMBER',
    name: 'Fresh Green Cucumber (Kheera / Kakdi)',
    description: 'Cooling crisp green cucumbers ideal for salads.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['kheera', 'kakdi', 'cucumber'],
    gstPercent: 0,
    emoji: '🥒',
    sortOrder: 23,
    variants: [
      { name: '500g', skuPrefix: 'MC-CUC-500', suggestedPricePaise: 2400, mrpPaise: 3000, defaultStock: 30, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-CUC-1KG', suggestedPricePaise: 4500, mrpPaise: 5500, defaultStock: 20, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-SABJI-BRINJAL',
    name: 'Purple Brinjal / Eggplant (Baingan)',
    description: 'Fresh glossy purple brinjals for bhartha and daily sabzi.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['baingan', 'vangi', 'brinjal', 'eggplant'],
    gstPercent: 0,
    emoji: '🍆',
    sortOrder: 24,
    variants: [
      { name: '500g', skuPrefix: 'MC-BRN-500', suggestedPricePaise: 2800, mrpPaise: 3500, defaultStock: 25, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-SABJI-METHI',
    name: 'Fresh Fenugreek Leaves (Methi)',
    description: 'Aromatic tender methi greens cleaned and tied.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Leafy Greens',
    searchAliases: ['methi', 'fenugreek', 'bhaji'],
    gstPercent: 0,
    emoji: '🌿',
    sortOrder: 25,
    variants: [
      { name: '250g Bundle', skuPrefix: 'MC-MTH-250', suggestedPricePaise: 2200, mrpPaise: 2800, defaultStock: 30, unitLabel: '250g' },
    ],
  },
  {
    code: 'MC-SABJI-PEAS',
    name: 'Fresh Green Peas (Matar)',
    description: 'Sweet plump green peas pods.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Daily Vegetables',
    searchAliases: ['matar', 'watana', 'peas', 'green peas'],
    gstPercent: 0,
    emoji: '🫛',
    sortOrder: 26,
    variants: [
      { name: '500g', skuPrefix: 'MC-PEA-500', suggestedPricePaise: 4500, mrpPaise: 5500, defaultStock: 25, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-PEA-1KG', suggestedPricePaise: 8500, mrpPaise: 10000, defaultStock: 15, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-FRUIT-BANANA',
    name: 'Robusta Bananas (Kela)',
    description: 'Naturally ripened sweet bananas rich in energy.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Seasonal Fruits',
    searchAliases: ['kela', 'kele', 'banana'],
    gstPercent: 0,
    emoji: '🍌',
    sortOrder: 27,
    variants: [
      { name: '6 Pieces (Half Dozen)', skuPrefix: 'MC-BAN-6PC', suggestedPricePaise: 3000, mrpPaise: 3600, defaultStock: 30, unitLabel: '6 pcs' },
      { name: '12 Pieces (1 Dozen)', skuPrefix: 'MC-BAN-12PC', suggestedPricePaise: 5500, mrpPaise: 6800, defaultStock: 20, unitLabel: '12 pcs' },
    ],
  },
  {
    code: 'MC-FRUIT-APPLE',
    name: 'Shimla Red Apples (Seb)',
    description: 'Crisp, sweet Himalayan red apples.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Seasonal Fruits',
    searchAliases: ['seb', 'apple', 'shimla apple', 'fruit'],
    gstPercent: 0,
    emoji: '🍎',
    sortOrder: 28,
    variants: [
      { name: '500g (3-4 pcs)', skuPrefix: 'MC-APL-500', suggestedPricePaise: 9000, mrpPaise: 11000, defaultStock: 25, unitLabel: '500g' },
      { name: '1 kg (6-7 pcs)', skuPrefix: 'MC-APL-1KG', suggestedPricePaise: 17000, mrpPaise: 20000, defaultStock: 20, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-FRUIT-ORANGE',
    name: 'Nagpur Juicy Santra (Oranges)',
    description: 'Authentic sweet-tangy Nagpur oranges.',
    storeTypes: ['SABJI_MANDI'],
    category: 'Vegetables & Fruits',
    subCategory: 'Seasonal Fruits',
    searchAliases: ['santra', 'orange', 'nagpur santra', 'narangi'],
    gstPercent: 0,
    emoji: '🍊',
    sortOrder: 29,
    variants: [
      { name: '1 kg', skuPrefix: 'MC-ORG-1KG', suggestedPricePaise: 8000, mrpPaise: 10000, defaultStock: 25, unitLabel: '1 kg' },
    ],
  },

  // =========================================================================
  // 2. GENERAL STORE & KIRANA (25 high-velocity staples)
  // =========================================================================
  {
    code: 'MC-KIRANA-ATTA-AASHIRVAAD',
    name: 'Aashirvaad Shuddha Chakki Whole Wheat Atta',
    description: '100% MP Sharbati whole wheat chakki atta for soft rotis.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Atta & Flours',
    searchAliases: ['atta', 'aashirvaad', 'wheat flour', 'gehu atta'],
    gstPercent: 0,
    emoji: '🌾',
    sortOrder: 30,
    variants: [
      { name: '5 kg Pack', skuPrefix: 'MC-ATT-5KG', barcode: '8901725121105', suggestedPricePaise: 26500, mrpPaise: 29500, defaultStock: 25, unitLabel: '5 kg' },
      { name: '10 kg Family Pack', skuPrefix: 'MC-ATT-10KG', barcode: '8901725121112', suggestedPricePaise: 49500, mrpPaise: 54000, defaultStock: 15, unitLabel: '10 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-RICE-BASMATI',
    name: 'India Gate Everyday Basmati Rice',
    description: 'Aged long-grain aromatic basmati rice for daily pulao and steamed rice.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Rice & Poha',
    searchAliases: ['chawal', 'rice', 'basmati', 'tandul'],
    gstPercent: 5,
    emoji: '🍚',
    sortOrder: 31,
    variants: [
      { name: '1 kg Pouch', skuPrefix: 'MC-BAS-1KG', barcode: '8901595001010', suggestedPricePaise: 11500, mrpPaise: 13500, defaultStock: 30, unitLabel: '1 kg' },
      { name: '5 kg Bag', skuPrefix: 'MC-BAS-5KG', barcode: '8901595001027', suggestedPricePaise: 54000, mrpPaise: 62000, defaultStock: 15, unitLabel: '5 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-RICE-KOLAM',
    name: 'Surti Kolam Daily Steam Rice',
    description: 'Light, fluffy daily meal kolam rice ideal for everyday dal-chawal.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Rice & Poha',
    searchAliases: ['kolam', 'chawal', 'rice', 'tandul'],
    gstPercent: 0,
    emoji: '🍚',
    sortOrder: 32,
    variants: [
      { name: '1 kg', skuPrefix: 'MC-KOL-1KG', suggestedPricePaise: 6800, mrpPaise: 7800, defaultStock: 40, unitLabel: '1 kg' },
      { name: '5 kg', skuPrefix: 'MC-KOL-5KG', suggestedPricePaise: 32000, mrpPaise: 36000, defaultStock: 20, unitLabel: '5 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-POHA',
    name: 'Thick Indori Kanda Poha',
    description: 'Clean thick flattened rice flakes for morning poha breakfast.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Rice & Poha',
    searchAliases: ['poha', 'pohe', 'flattened rice'],
    gstPercent: 0,
    emoji: '🥣',
    sortOrder: 33,
    variants: [
      { name: '500g', skuPrefix: 'MC-POH-500', suggestedPricePaise: 3200, mrpPaise: 3800, defaultStock: 35, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-POH-1KG', suggestedPricePaise: 6000, mrpPaise: 7000, defaultStock: 25, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-TOOR-DAL',
    name: 'Unpolished Toor Dal (Arhar Dal)',
    description: 'Farm-sourced unpolished split pigeon pea dal rich in protein.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Dals & Pulses',
    searchAliases: ['toor dal', 'tur dal', 'arhar', 'dal'],
    gstPercent: 0,
    emoji: '🫘',
    sortOrder: 34,
    variants: [
      { name: '500g', skuPrefix: 'MC-TOR-500', suggestedPricePaise: 8500, mrpPaise: 9800, defaultStock: 35, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-TOR-1KG', suggestedPricePaise: 16500, mrpPaise: 19000, defaultStock: 30, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-MOONG-DAL',
    name: 'Yellow Split Moong Dal',
    description: 'Easy-to-digest yellow split moong dal for khichdi and daily dal.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Dals & Pulses',
    searchAliases: ['moong dal', 'mug dal', 'yellow dal'],
    gstPercent: 0,
    emoji: '🫘',
    sortOrder: 35,
    variants: [
      { name: '500g', skuPrefix: 'MC-MNG-500', suggestedPricePaise: 6800, mrpPaise: 7800, defaultStock: 30, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-MNG-1KG', suggestedPricePaise: 13000, mrpPaise: 15000, defaultStock: 25, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-CHANA-DAL',
    name: 'Premium Chana Dal (Split Bengal Gram)',
    description: 'Clean golden chana dal for puran poli, tadka, and home besan.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Dals & Pulses',
    searchAliases: ['chana dal', 'harbara dal'],
    gstPercent: 0,
    emoji: '🫘',
    sortOrder: 36,
    variants: [
      { name: '500g', skuPrefix: 'MC-CHN-500', suggestedPricePaise: 5200, mrpPaise: 6000, defaultStock: 30, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-CHN-1KG', suggestedPricePaise: 9800, mrpPaise: 11500, defaultStock: 25, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-OIL-SUNFLOWER',
    name: 'Fortune Sunlite Refined Sunflower Oil',
    description: 'Light & healthy refined sunflower cooking oil enriched with vitamins.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Edible Oils & Ghee',
    searchAliases: ['oil', 'tel', 'sunflower oil', 'fortune'],
    gstPercent: 5,
    emoji: '🫗',
    sortOrder: 37,
    variants: [
      { name: '1 Litre Pouch', skuPrefix: 'MC-OIL-1L', barcode: '8906007280115', suggestedPricePaise: 13800, mrpPaise: 15500, defaultStock: 30, unitLabel: '1 L' },
      { name: '5 Litre Jar', skuPrefix: 'MC-OIL-5L', barcode: '8906007280153', suggestedPricePaise: 68500, mrpPaise: 76000, defaultStock: 10, unitLabel: '5 L' },
    ],
  },
  {
    code: 'MC-KIRANA-GHEE-AMUL',
    name: 'Amul Pure Cow / Buffalo Ghee',
    description: 'Rich granular pure dairy ghee for daily rotis and sweets.',
    storeTypes: ['GENERAL_STORE', 'DAIRY_BAKERY'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Edible Oils & Ghee',
    searchAliases: ['ghee', 'tup', 'amul ghee'],
    gstPercent: 12,
    emoji: '🧈',
    sortOrder: 38,
    variants: [
      { name: '500 ml Carton', skuPrefix: 'MC-GHE-500', barcode: '8901262010016', suggestedPricePaise: 32500, mrpPaise: 34500, defaultStock: 20, unitLabel: '500 ml' },
      { name: '1 Litre Carton', skuPrefix: 'MC-GHE-1L', barcode: '8901262010023', suggestedPricePaise: 63500, mrpPaise: 67500, defaultStock: 12, unitLabel: '1 L' },
    ],
  },
  {
    code: 'MC-KIRANA-SALT-TATA',
    name: 'Tata Salt Vacuum Evaporated Iodized',
    description: 'India’s trusted vacuum-evaporated iodized cooking salt.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Salt, Sugar & Jaggery',
    searchAliases: ['namak', 'mith', 'salt', 'tata salt'],
    gstPercent: 0,
    emoji: '🧂',
    sortOrder: 39,
    variants: [
      { name: '1 kg Pack', skuPrefix: 'MC-SLT-1KG', barcode: '8904043901015', suggestedPricePaise: 2600, mrpPaise: 2800, defaultStock: 50, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-SUGAR',
    name: 'Fine Crystal White Sugar (Shakkar / Sakhar)',
    description: 'Sparkling pure cane sugar for tea, coffee, and desserts.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Salt, Sugar & Jaggery',
    searchAliases: ['cheeni', 'shakkar', 'sakhar', 'sugar'],
    gstPercent: 5,
    emoji: '🧊',
    sortOrder: 40,
    variants: [
      { name: '1 kg Pack', skuPrefix: 'MC-SUG-1KG', suggestedPricePaise: 4600, mrpPaise: 5200, defaultStock: 45, unitLabel: '1 kg' },
      { name: '2 kg Pack', skuPrefix: 'MC-SUG-2KG', suggestedPricePaise: 9000, mrpPaise: 10200, defaultStock: 25, unitLabel: '2 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-BESAN',
    name: 'Fine Chana Besan (Gram Flour)',
    description: '100% pure chana dal besan for pakodas, kadhi, and laddoos.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Atta & Flours',
    searchAliases: ['besan', 'gram flour'],
    gstPercent: 0,
    emoji: '🌾',
    sortOrder: 41,
    variants: [
      { name: '500g', skuPrefix: 'MC-BSN-500', suggestedPricePaise: 5500, mrpPaise: 6500, defaultStock: 30, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-BSN-1KG', suggestedPricePaise: 10500, mrpPaise: 12000, defaultStock: 20, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-TEA-TATA',
    name: 'Tata Tea Gold / Assam CTC Chai Patti',
    description: 'Rich aromatic Assam CTC tea leaves with long aroma leaves.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Packaged Foods & Beverages',
    subCategory: 'Tea & Coffee',
    searchAliases: ['chai', 'chaha', 'tea', 'tata tea', 'patti'],
    gstPercent: 5,
    emoji: '☕',
    sortOrder: 42,
    variants: [
      { name: '250g Pouch', skuPrefix: 'MC-TEA-250', barcode: '8901052010218', suggestedPricePaise: 14500, mrpPaise: 16500, defaultStock: 30, unitLabel: '250g' },
      { name: '500g Pouch', skuPrefix: 'MC-TEA-500', barcode: '8901052010225', suggestedPricePaise: 28000, mrpPaise: 32000, defaultStock: 20, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-KIRANA-MAGGI',
    name: 'Maggi 2-Minute Masala Noodles',
    description: 'Favorite instant masala noodles with tastemaker.',
    storeTypes: ['GENERAL_STORE', 'SNACKS_HOME_CHEF'],
    category: 'Packaged Foods & Beverages',
    subCategory: 'Biscuits & Namkeen',
    searchAliases: ['maggi', 'noodles', 'instant noodles'],
    gstPercent: 18,
    emoji: '🍜',
    sortOrder: 43,
    variants: [
      { name: 'Single Pack (70g)', skuPrefix: 'MC-MAG-70', barcode: '8901058852424', suggestedPricePaise: 1400, mrpPaise: 1400, defaultStock: 60, unitLabel: '70g' },
      { name: 'Family Pack (280g / 4 pcs)', skuPrefix: 'MC-MAG-280', barcode: '8901058852431', suggestedPricePaise: 5400, mrpPaise: 5600, defaultStock: 30, unitLabel: '280g' },
    ],
  },
  {
    code: 'MC-KIRANA-PARLEG',
    name: 'Parle-G Original Gluco Biscuits',
    description: 'Classic glucose tea-time biscuits loved by everyone.',
    storeTypes: ['GENERAL_STORE', 'SNACKS_HOME_CHEF', 'DAIRY_BAKERY'],
    category: 'Packaged Foods & Beverages',
    subCategory: 'Biscuits & Namkeen',
    searchAliases: ['parle', 'parle g', 'biscuit', 'biskit'],
    gstPercent: 18,
    emoji: '🍪',
    sortOrder: 44,
    variants: [
      { name: 'Family Pack (250g)', skuPrefix: 'MC-PRL-250', barcode: '8901719110016', suggestedPricePaise: 2500, mrpPaise: 2500, defaultStock: 50, unitLabel: '250g' },
      { name: 'Mega Pack (800g)', skuPrefix: 'MC-PRL-800', barcode: '8901719110023', suggestedPricePaise: 8500, mrpPaise: 9000, defaultStock: 25, unitLabel: '800g' },
    ],
  },
  {
    code: 'MC-KIRANA-PEANUTS',
    name: 'Raw Groundnuts / Peanuts (Shengdana)',
    description: 'Bold sweet raw groundnut kernels for poha, sabudana khichdi, and chutney.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Dals & Pulses',
    searchAliases: ['shengdana', 'moongphali', 'mungfali', 'peanut'],
    gstPercent: 5,
    emoji: '🥜',
    sortOrder: 45,
    variants: [
      { name: '500g', skuPrefix: 'MC-PNT-500', suggestedPricePaise: 7800, mrpPaise: 9000, defaultStock: 30, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-KIRANA-HALDI',
    name: 'Pure Turmeric Powder (Haldi)',
    description: 'Vibrant high-curcumin golden turmeric powder.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Spices & Masalas',
    searchAliases: ['haldi', 'halad', 'turmeric'],
    gstPercent: 5,
    emoji: '✨',
    sortOrder: 46,
    variants: [
      { name: '200g', skuPrefix: 'MC-HLD-200', suggestedPricePaise: 5800, mrpPaise: 6800, defaultStock: 30, unitLabel: '200g' },
    ],
  },
  {
    code: 'MC-KIRANA-MIRCHI-PWD',
    name: 'Kashmiri / Tikhat Red Chilli Powder (Mirchi)',
    description: 'Finely ground pure red chilli powder for color and spice.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Spices & Masalas',
    searchAliases: ['lal mirch', 'tikhat', 'chilli powder', 'masala'],
    gstPercent: 5,
    emoji: '🌶️',
    sortOrder: 47,
    variants: [
      { name: '200g', skuPrefix: 'MC-MRP-200', suggestedPricePaise: 7200, mrpPaise: 8500, defaultStock: 30, unitLabel: '200g' },
    ],
  },
  {
    code: 'MC-KIRANA-JEERA',
    name: 'Whole Cumin Seeds (Jeera)',
    description: 'Aromatic whole cumin seeds for daily tadka.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Grocery & Daily Needs',
    subCategory: 'Spices & Masalas',
    searchAliases: ['jeera', 'jira', 'cumin'],
    gstPercent: 5,
    emoji: '🌿',
    sortOrder: 48,
    variants: [
      { name: '100g', skuPrefix: 'MC-JRA-100', suggestedPricePaise: 5500, mrpPaise: 6500, defaultStock: 30, unitLabel: '100g' },
      { name: '200g', skuPrefix: 'MC-JRA-200', suggestedPricePaise: 10500, mrpPaise: 12000, defaultStock: 20, unitLabel: '200g' },
    ],
  },
  {
    code: 'MC-KIRANA-SURF',
    name: 'Surf Excel Easy Wash Detergent Powder',
    description: 'Removes tough stains easily in bucket and washing machine.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Personal Care & Hygiene',
    subCategory: 'Household & Laundry',
    searchAliases: ['surf', 'detergent', 'washing powder', 'nirma'],
    gstPercent: 18,
    emoji: '🧺',
    sortOrder: 49,
    variants: [
      { name: '500g', skuPrefix: 'MC-SRF-500', barcode: '8901030812347', suggestedPricePaise: 6800, mrpPaise: 7500, defaultStock: 30, unitLabel: '500g' },
      { name: '1 kg', skuPrefix: 'MC-SRF-1KG', barcode: '8901030812354', suggestedPricePaise: 13200, mrpPaise: 14500, defaultStock: 25, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-KIRANA-DETTOL-SOAP',
    name: 'Dettol Original Germ Protection Bathing Soap',
    description: 'Trusted antiseptic bathing bar value pack.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Personal Care & Hygiene',
    subCategory: 'Bath & Body',
    searchAliases: ['soap', 'sabun', 'dettol', 'bath'],
    gstPercent: 18,
    emoji: '🧼',
    sortOrder: 50,
    variants: [
      { name: 'Single Bar (125g)', skuPrefix: 'MC-DTL-1PC', barcode: '8901396381013', suggestedPricePaise: 4200, mrpPaise: 4500, defaultStock: 40, unitLabel: '125g' },
      { name: 'Pack of 4 (4x125g)', skuPrefix: 'MC-DTL-4PC', barcode: '8901396381044', suggestedPricePaise: 15500, mrpPaise: 17500, defaultStock: 20, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-KIRANA-COLGATE',
    name: 'Colgate Strong Teeth Anticavity Toothpaste',
    description: 'Calcium-boost dental protection toothpaste.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Personal Care & Hygiene',
    subCategory: 'Oral Care',
    searchAliases: ['colgate', 'toothpaste', 'manjan', 'brush'],
    gstPercent: 18,
    emoji: '🪥',
    sortOrder: 51,
    variants: [
      { name: '100g Tube', skuPrefix: 'MC-CLG-100', barcode: '8901314010018', suggestedPricePaise: 6200, mrpPaise: 6600, defaultStock: 40, unitLabel: '100g' },
      { name: '200g Saver Pack', skuPrefix: 'MC-CLG-200', barcode: '8901314010025', suggestedPricePaise: 11800, mrpPaise: 13000, defaultStock: 25, unitLabel: '200g' },
    ],
  },
  {
    code: 'MC-KIRANA-VIM',
    name: 'Vim Dishwash Liquid Gel / Bar',
    description: 'Concentrated lemon dishwashing cleaner for sparkling utensils.',
    storeTypes: ['GENERAL_STORE'],
    category: 'Personal Care & Hygiene',
    subCategory: 'Household & Laundry',
    searchAliases: ['vim', 'dishwash', 'bartan'],
    gstPercent: 18,
    emoji: '🍋',
    sortOrder: 52,
    variants: [
      { name: '500 ml Gel Bottle', skuPrefix: 'MC-VIM-500', barcode: '8901030675119', suggestedPricePaise: 10500, mrpPaise: 11900, defaultStock: 25, unitLabel: '500 ml' },
    ],
  },

  // =========================================================================
  // 3. DAIRY & MORNING BAKERY (12 items)
  // =========================================================================
  {
    code: 'MC-DAIRY-MILK-TAAZA',
    name: 'Amul Taaza Toned Fresh Milk',
    description: 'Fresh homogenized toned milk pouch (3% fat) for daily tea and cooking.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Milk',
    searchAliases: ['doodh', 'dudh', 'milk', 'amul taaza', 'toned'],
    gstPercent: 0,
    emoji: '🥛',
    sortOrder: 60,
    variants: [
      { name: '500 ml Pouch', skuPrefix: 'MC-MLK-T500', barcode: '8901262150019', suggestedPricePaise: 2700, mrpPaise: 2700, defaultStock: 50, unitLabel: '500 ml' },
      { name: '1 Litre Pouch', skuPrefix: 'MC-MLK-T1L', barcode: '8901262150026', suggestedPricePaise: 5400, mrpPaise: 5400, defaultStock: 35, unitLabel: '1 L' },
    ],
  },
  {
    code: 'MC-DAIRY-MILK-GOLD',
    name: 'Amul Gold Full Cream Milk',
    description: 'Rich full-cream pasteurized milk (6% fat) for curd, paneer, and kheer.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Milk',
    searchAliases: ['doodh', 'dudh', 'full cream', 'amul gold', 'milk'],
    gstPercent: 0,
    emoji: '🥛',
    sortOrder: 61,
    variants: [
      { name: '500 ml Pouch', skuPrefix: 'MC-MLK-G500', barcode: '8901262150118', suggestedPricePaise: 3300, mrpPaise: 3300, defaultStock: 50, unitLabel: '500 ml' },
      { name: '1 Litre Pouch', skuPrefix: 'MC-MLK-G1L', barcode: '8901262150125', suggestedPricePaise: 6600, mrpPaise: 6600, defaultStock: 30, unitLabel: '1 L' },
    ],
  },
  {
    code: 'MC-DAIRY-PANEER',
    name: 'Fresh Malai Paneer (Cottage Cheese)',
    description: 'Soft, rich malai paneer cubes ready for palak paneer and tikka.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Paneer & Tofu',
    searchAliases: ['paneer', 'malai paneer', 'cottage cheese'],
    gstPercent: 5,
    emoji: '🧀',
    sortOrder: 62,
    variants: [
      { name: '200g Pack', skuPrefix: 'MC-PNR-200', barcode: '8901262200011', suggestedPricePaise: 9000, mrpPaise: 9500, defaultStock: 25, unitLabel: '200g' },
      { name: '500g Block', skuPrefix: 'MC-PNR-500', suggestedPricePaise: 21500, mrpPaise: 23000, defaultStock: 15, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-DAIRY-CURD',
    name: 'Amul Masti Dahi (Fresh Curd)',
    description: 'Thick, creamy homestyle curd with zero preservatives.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Curd & Chaas',
    searchAliases: ['dahi', 'curd', 'yogurt'],
    gstPercent: 5,
    emoji: '🥣',
    sortOrder: 63,
    variants: [
      { name: '400g Cup', skuPrefix: 'MC-CUR-400', barcode: '8901262260015', suggestedPricePaise: 3500, mrpPaise: 3500, defaultStock: 30, unitLabel: '400g' },
      { name: '1 kg Tub', skuPrefix: 'MC-CUR-1KG', suggestedPricePaise: 7500, mrpPaise: 8000, defaultStock: 15, unitLabel: '1 kg' },
    ],
  },
  {
    code: 'MC-DAIRY-BUTTER',
    name: 'Amul Pasteurized Salted Butter',
    description: 'Classic creamy salted butter for toast, pav bhaji, and parathas.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Butter & Cream',
    searchAliases: ['butter', 'makhan', 'maska', 'amul butter'],
    gstPercent: 12,
    emoji: '🧈',
    sortOrder: 64,
    variants: [
      { name: '100g Pack', skuPrefix: 'MC-BTR-100', barcode: '8901262011013', suggestedPricePaise: 6000, mrpPaise: 6000, defaultStock: 35, unitLabel: '100g' },
      { name: '500g Pack', skuPrefix: 'MC-BTR-500', barcode: '8901262011020', suggestedPricePaise: 28500, mrpPaise: 29500, defaultStock: 15, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-DAIRY-BREAD',
    name: 'Fresh Milk / White Sandwich Bread',
    description: 'Soft baked morning sandwich bread loaf.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Eggs & Bread',
    searchAliases: ['bread', 'double roti', 'toast'],
    gstPercent: 0,
    emoji: '🍞',
    sortOrder: 65,
    variants: [
      { name: '400g Loaf', skuPrefix: 'MC-BRD-400', suggestedPricePaise: 4500, mrpPaise: 4500, defaultStock: 25, unitLabel: '400g' },
    ],
  },
  {
    code: 'MC-DAIRY-PAV',
    name: 'Fresh Bakery Ladi Pav (6 pcs)',
    description: 'Soft fluffy bakery pav ideal for vada pav, pav bhaji, and misal.',
    storeTypes: ['DAIRY_BAKERY'],
    category: 'Dairy & Breakfast',
    subCategory: 'Eggs & Bread',
    searchAliases: ['pav', 'ladi pav', 'bun', 'bakery'],
    gstPercent: 0,
    emoji: '🥖',
    sortOrder: 66,
    variants: [
      { name: 'Pack of 6 Pav', skuPrefix: 'MC-PAV-6PC', suggestedPricePaise: 3000, mrpPaise: 3000, defaultStock: 30, unitLabel: '6 pcs' },
    ],
  },
  {
    code: 'MC-DAIRY-EGGS',
    name: 'Farm Fresh White Eggs (Ande)',
    description: 'Clean protein-rich fresh table eggs.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Eggs & Bread',
    searchAliases: ['eggs', 'ande', 'anda'],
    gstPercent: 0,
    emoji: '🥚',
    sortOrder: 67,
    variants: [
      { name: '6 Eggs Tray', skuPrefix: 'MC-EGG-6PC', suggestedPricePaise: 4800, mrpPaise: 5400, defaultStock: 30, unitLabel: '6 pcs' },
      { name: '12 Eggs Tray', skuPrefix: 'MC-EGG-12PC', suggestedPricePaise: 9000, mrpPaise: 10000, defaultStock: 20, unitLabel: '12 pcs' },
    ],
  },
  {
    code: 'MC-DAIRY-CHEESE',
    name: 'Amul Processed Cheese Slices',
    description: 'Melty cheesy slices for sandwiches, burgers, and wraps.',
    storeTypes: ['DAIRY_BAKERY', 'GENERAL_STORE'],
    category: 'Dairy & Breakfast',
    subCategory: 'Butter & Cream',
    searchAliases: ['cheese', 'slices', 'amul cheese'],
    gstPercent: 12,
    emoji: '🧀',
    sortOrder: 68,
    variants: [
      { name: '200g (10 Slices)', skuPrefix: 'MC-CHS-200', barcode: '8901262080019', suggestedPricePaise: 14000, mrpPaise: 14500, defaultStock: 20, unitLabel: '200g' },
    ],
  },

  // =========================================================================
  // 4. SNACKS, BEVERAGES & HOME KITCHEN (8 items)
  // =========================================================================
  {
    code: 'MC-SNACK-CHIVDA',
    name: 'Nagpuri Spicy Poha Chivda Mix',
    description: 'Crispy roasted poha chivda with peanuts, curry leaves, and mild spice.',
    storeTypes: ['SNACKS_HOME_CHEF', 'GENERAL_STORE'],
    category: 'Packaged Foods & Beverages',
    subCategory: 'Biscuits & Namkeen',
    searchAliases: ['chivda', 'chiwda', 'namkeen', 'farsan'],
    gstPercent: 12,
    emoji: '🥨',
    sortOrder: 80,
    variants: [
      { name: '250g Pack', skuPrefix: 'MC-CHV-250', suggestedPricePaise: 7500, mrpPaise: 9000, defaultStock: 30, unitLabel: '250g' },
      { name: '500g Pack', skuPrefix: 'MC-CHV-500', suggestedPricePaise: 14500, mrpPaise: 17000, defaultStock: 20, unitLabel: '500g' },
    ],
  },
  {
    code: 'MC-SNACK-BHUJIA',
    name: 'Haldiram Bhujia Sev Namkeen',
    description: 'Crunchy traditional tepary bean & gram flour bhujia sev.',
    storeTypes: ['SNACKS_HOME_CHEF', 'GENERAL_STORE'],
    category: 'Packaged Foods & Beverages',
    subCategory: 'Biscuits & Namkeen',
    searchAliases: ['bhujia', 'sev', 'haldiram', 'namkeen'],
    gstPercent: 12,
    emoji: '🥟',
    sortOrder: 81,
    variants: [
      { name: '200g Pack', skuPrefix: 'MC-BHJ-200', barcode: '8904004400212', suggestedPricePaise: 5200, mrpPaise: 5500, defaultStock: 35, unitLabel: '200g' },
      { name: '400g Pack', skuPrefix: 'MC-BHJ-400', barcode: '8904004400229', suggestedPricePaise: 9800, mrpPaise: 10500, defaultStock: 20, unitLabel: '400g' },
    ],
  },
  {
    code: 'MC-BEV-WATER',
    name: 'Bisleri Packaged Mineral Water',
    description: 'Pure, safe mineral-balanced drinking water sealed bottle.',
    storeTypes: ['SNACKS_HOME_CHEF', 'GENERAL_STORE', 'DAIRY_BAKERY'],
    category: 'Packaged Foods & Beverages',
    subCategory: 'Beverages & Juices',
    searchAliases: ['water', 'pani', 'bisleri', 'bottle'],
    gstPercent: 18,
    emoji: '💧',
    sortOrder: 82,
    variants: [
      { name: '1 Litre Bottle', skuPrefix: 'MC-WTR-1L', barcode: '8906001050011', suggestedPricePaise: 2000, mrpPaise: 2000, defaultStock: 60, unitLabel: '1 L' },
      { name: '2 Litre Bottle', skuPrefix: 'MC-WTR-2L', barcode: '8906001050028', suggestedPricePaise: 3000, mrpPaise: 3000, defaultStock: 40, unitLabel: '2 L' },
    ],
  },
  {
    code: 'MC-BEV-COLD-DRINK',
    name: 'Thums Up / Coca-Cola Soft Drink',
    description: 'Chilled fizzy cola refreshment bottle.',
    storeTypes: ['SNACKS_HOME_CHEF', 'GENERAL_STORE'],
    category: 'Packaged Foods & Beverages',
    subCategory: 'Beverages & Juices',
    searchAliases: ['cola', 'thums up', 'coke', 'cold drink', 'soda'],
    gstPercent: 28,
    emoji: '🥤',
    sortOrder: 83,
    variants: [
      { name: '750 ml Bottle', skuPrefix: 'MC-CLD-750', barcode: '8901764012204', suggestedPricePaise: 4000, mrpPaise: 4000, defaultStock: 40, unitLabel: '750 ml' },
      { name: '2.25 Litre Party Pack', skuPrefix: 'MC-CLD-225', suggestedPricePaise: 9500, mrpPaise: 9900, defaultStock: 20, unitLabel: '2.25 L' },
    ],
  },
  {
    code: 'MC-HOME-PICKLE',
    name: 'Homestyle Mango Pickle (Aam Achar)',
    description: 'Traditional sun-matured tangy mango pickle in cold-pressed oil.',
    storeTypes: ['SNACKS_HOME_CHEF', 'GENERAL_STORE'],
    category: 'Home Bakery & Traditional Snacks',
    subCategory: 'Pickles & Papads',
    searchAliases: ['achar', 'lonche', 'pickle', 'mango pickle'],
    gstPercent: 12,
    emoji: '🥭',
    sortOrder: 84,
    variants: [
      { name: '400g Glass Jar', skuPrefix: 'MC-PKL-400', suggestedPricePaise: 14500, mrpPaise: 17500, defaultStock: 20, unitLabel: '400g' },
    ],
  },
  {
    code: 'MC-HOME-LADDOO',
    name: 'Pure Ghee Besan Laddoo',
    description: 'Hand-rolled slow-roasted besan laddoos made with pure ghee and cardamom.',
    storeTypes: ['SNACKS_HOME_CHEF', 'DAIRY_BAKERY'],
    category: 'Home Bakery & Traditional Snacks',
    subCategory: 'Homemade Laddoos',
    searchAliases: ['laddoo', 'laddu', 'besan ladoo', 'sweet'],
    gstPercent: 5,
    emoji: '🟠',
    sortOrder: 85,
    variants: [
      { name: '250g Box (6 pcs)', skuPrefix: 'MC-LDO-250', suggestedPricePaise: 16000, mrpPaise: 18500, defaultStock: 20, unitLabel: '250g' },
      { name: '500g Box (12 pcs)', skuPrefix: 'MC-LDO-500', suggestedPricePaise: 30000, mrpPaise: 35000, defaultStock: 15, unitLabel: '500g' },
    ],
  },
];

export const MASTER_CATALOG_SEED: MasterProductSeed[] = RAW_MASTER_CATALOG_SEED.map((item) => ({
  ...item,
  imageUrl: item.imageUrl || resolveMasterProductImage(item.code, item.name, item.category),
}));

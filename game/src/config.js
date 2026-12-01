// config.js — every tunable number of Ember & Earth: grid, economy, seasons, keys.
'use strict';

// Canvas the game draws on (fixed logical size; CSS scales it to the window).
const VIEW_W = 1280;
const VIEW_H = 720;

// The garden bed grid: 4 rows x 6 columns of plots.
const GRID_ROWS = 4;
const GRID_COLS = 6;
const BED_W = 108;
const BED_H = 96;
const BED_GAP_X = 14;
const BED_GAP_Y = 12;
const GRID_X = 36;
const GRID_Y = 132;

// A season lasts 20 days: 4 seasons of 5 days each.
const DAYS_TOTAL = 20;
const DAYS_PER_SEASON = 5;
const TARGET_COINS = 1800;
const START_COINS = 120;

// The watering can holds 12 pours; the pond refills it for free.
const CAN_MAX = 12;
// A crop left dry for 2 days in a row wilts and must be cleared.
const DRY_DAYS_TO_WILT = 2;

// Tools on keys 1-3.
const TOOLS = [
  { id: 'hoe', name: 'Cangkul', key: '1', desc: 'Tanam / bersihkan' },
  { id: 'can', name: 'Gembor', key: '2', desc: 'Siram (12 siraman)' },
  { id: 'basket', name: 'Keranjang', key: '3', desc: 'Panen yang matang' },
];

// Seeds on keys 4-8. growDays counts watered days; price is the sell price per crop.
const CROPS = [
  { id: 'surya', name: 'Bunga Surya', key: '4', seedCost: 6, sell: 14, growDays: 2,
    color: '#f7b500', petal: '#ffd94d', desc: 'Cepat panen, untung kecil' },
  { id: 'bulan', name: 'Melon Bulan', key: '5', seedCost: 12, sell: 30, growDays: 3,
    color: '#7ec850', petal: '#b8e986', desc: 'Manis, panen 3 hari' },
  { id: 'bara', name: 'Cabai Bara', key: '6', seedCost: 18, sell: 48, growDays: 4,
    color: '#e5484d', petal: '#ff7a45', desc: 'Pedas, harga naik' },
  { id: 'awan', name: 'Beri Awan', key: '7', seedCost: 24, sell: 70, growDays: 5,
    color: '#7aa2ff', petal: '#c3d4ff', desc: 'Langka, panen 5 hari' },
  { id: 'emas', name: 'Labu Emas', key: '8', seedCost: 40, sell: 130, growDays: 6,
    color: '#ff9f1c', petal: '#ffe08a', desc: 'Raja kebun, panen 6 hari' },
];

// The four seasons. Each season blesses one crop: it grows 1 day faster and sells for 1.5x.
const SEASONS = [
  { id: 'semi', name: 'Musim Semi', bonusCrop: 'surya', sky: '#bfe8ff', ground: '#8fce6e' },
  { id: 'panas', name: 'Musim Panas', bonusCrop: 'bara', sky: '#ffe9a8', ground: '#a8c95c' },
  { id: 'hujan', name: 'Musim Hujan', bonusCrop: 'bulan', sky: '#a8c8e8', ground: '#6fae56' },
  { id: 'gugur', name: 'Musim Gugur', bonusCrop: 'emas', sky: '#ffd9a0', ground: '#c98f4e' },
];

// Keyboard shortcuts shown in the help bar.
const HELP_KEYS = [
  ['1-3', 'Alat'], ['4-8', 'Benih'], ['Panah', 'Pindah'],
  ['Space', 'Pakai alat'], ['E', 'Akhiri hari'], ['R', 'Isi gembor'],
  ['B', 'Toko benih'], ['J', 'Jual panen'], ['M', 'Suara'],
];

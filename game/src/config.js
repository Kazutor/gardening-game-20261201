// Kebun Senja — tuning and content: the crops, the warung buyers, the
// season. Every number the rules use lives here, so balancing the game
// means editing this file and no other.
export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// One crop: how many days it needs, what its seed costs, what a harvest
// sells for, and the two colours its plant is drawn in (leaf, fruit).
// Fast crops pay little and feed the daily warung order; slow crops pay
// much more, so the choice is always "plant now or plant for later".
export const CROPS = [
  { id: 'bayam',  name: 'Bayam',  days: 2, seed: 5,  sell: 12, leaf: '#4ade80', fruit: '#22c55e' },
  { id: 'cabai',  name: 'Cabai',  days: 3, seed: 8,  sell: 22, leaf: '#16a34a', fruit: '#ef4444' },
  { id: 'tomat',  name: 'Tomat',  days: 3, seed: 10, sell: 26, leaf: '#15803d', fruit: '#f97316' },
  { id: 'wortel', name: 'Wortel', days: 4, seed: 9,  sell: 30, leaf: '#65a30d', fruit: '#fb923c' },
  { id: 'terong', name: 'Terong', days: 4, seed: 11, sell: 34, leaf: '#166534', fruit: '#a855f7' },
  { id: 'jagung', name: 'Jagung', days: 5, seed: 12, sell: 40, leaf: '#4d7c0f', fruit: '#facc15' },
];
export const cropById = (id) => CROPS.find((c) => c.id === id);

// Who orders from the garden, and the shape of an order.
export const ORDER_BUYERS = ['Warung Bu Sari', 'Pasar Pagi', 'Kafe Kopi Senja', 'Tetangga Pak RT'];
export const ORDER_BONUS = 15; // flat bonus on top of the crops' value

// The season: 7 days of Musim Hujan. Day 5 it rains, and every plot is
// watered for free — plant the slow crops the day before and they drink.
export const SEASON_DAYS = 7;
export const RAIN_DAY = 5;

// Starting purse, the watering can, and the soil.
export const START_COINS = 40;
export const CAN_MAX = 6;
export const START_SEEDS = { bayam: 3, cabai: 2, tomat: 2, wortel: 1, terong: 1, jagung: 1 };
export const PLOT_COUNT = 12;
export const MOISTURE_AFTER_PLANT = 40; // a fresh seedling starts damp
export const MOISTURE_AFTER_WATER = 100;
export const MOISTURE_LOSS_PER_DAY = 45; // dry soil stops growth

// Layout: the garden is 4 columns x 3 rows of beds between the two panels.
export const PLOT_GRID = { x: 236, y: 118, w: 196, h: 128, gap: 14, cols: 4 };
export const SEED_PANEL = { x: 16, y: 118, w: 200, h: 560 };
export const BASKET_PANEL = { x: 1072, y: 118, w: 192, h: 462 };
export const END_DAY_BUTTON = { x: 1072, y: 596, w: 192, h: 52 };
export const MESSAGE_BAR = { x: 12, y: 700, w: 1256, h: 44 };

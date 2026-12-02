// Sunpatch Garden — tuning and content tables.
// A complete gardening game: plant seeds in beds, water them, watch them grow
// through the seasons, harvest and sell. Everything below is this game's own
// content: its crops, seasons, prices and rules.

// Canvas size (the game scales to the window, this is its internal layout).
export const VIEW = { width: 1280, height: 800 };

// The garden: 4 beds across, 3 down. Each bed is one plot the player tends.
// Layout: header 0-56, calendar 66-136, garden 160-638, toolbar 660-740.
export const GARDEN = { cols: 4, rows: 3, x: 80, y: 160, cell: 150, gap: 14 };

// A season lasts 10 days; the year runs Spring, Summer, Autumn, Winter.
export const SEASON_LENGTH = 10;
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: ['#aee2ff', '#d8f3c0'], leaf: '#5da83c' },
  { name: 'Summer', color: '#f2b705', sky: ['#8fd4ff', '#fff3b0'], leaf: '#3f9e2e' },
  { name: 'Autumn', color: '#e07b39', sky: ['#ffd9a0', '#f7c873'], leaf: '#c96a1e' },
  { name: 'Winter', color: '#7fb3d5', sky: ['#cfe4f7', '#eef6fb'], leaf: '#7a9db5' },
];

// Crops. growDays is watered days to maturity; stages is how many visible
// growth stages the plant shows; value is what one harvest sells for.
export const CROPS = {
  carrot: {
    name: 'Carrot', seedCost: 2, growDays: 3, stages: 3, value: 6,
    seasons: [0, 1, 2], // Spring, Summer, Autumn
    sprout: '#6fbf3f', ripe: '#ff7f2a', blurb: 'Quick and crunchy.',
  },
  tomato: {
    name: 'Tomato', seedCost: 4, growDays: 4, stages: 4, value: 11,
    seasons: [1, 2],
    sprout: '#4da34a', ripe: '#e23b2e', blurb: 'Loves the summer sun.',
  },
  pumpkin: {
    name: 'Pumpkin', seedCost: 6, growDays: 6, stages: 4, value: 20,
    seasons: [2],
    sprout: '#5da83c', ripe: '#f08c1a', blurb: 'Slow, heavy, worth it.',
  },
  sunflower: {
    name: 'Sunflower', seedCost: 3, growDays: 5, stages: 4, value: 14,
    seasons: [0, 1],
    sprout: '#7cc24a', ripe: '#ffd23f', blurb: 'Turns to face the sun.',
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin', 'sunflower'];

// Tools the player picks from the toolbar (keys 1-4 seeds, Q can, E hand).
export const TOOLS = {
  carrot: { kind: 'seed', crop: 'carrot', key: '1', label: 'Carrot seed' },
  tomato: { kind: 'seed', crop: 'tomato', key: '2', label: 'Tomato seed' },
  pumpkin: { kind: 'seed', crop: 'pumpkin', key: '3', label: 'Pumpkin seed' },
  sunflower: { kind: 'seed', crop: 'sunflower', key: '4', label: 'Sunflower seed' },
  can: { kind: 'can', key: 'q', label: 'Watering can' },
  hand: { kind: 'hand', key: 'e', label: 'Harvest hand' },
};
export const TOOL_ORDER = ['carrot', 'tomato', 'pumpkin', 'sunflower', 'can', 'hand'];

export const START_COINS = 20;
export const SEASON_GOAL = 120; // coins to earn each season to beat it
export const WATER_PER_DAY = 1; // a watering lasts until the day ends
export const WILT_DAYS = 2; // unwatered days in a row before a crop wilts

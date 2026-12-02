// Sunpatch Garden — tuning: crops, seasons, economy.
// Every number the game balances on lives here, nowhere else.
export const CROPS = [
  { id: 'lettuce',  name: 'Lettuce',   color: '#7bc96f', dark: '#4e9a44', seedCost: 3,  sell: 6,  days: 2, season: 'Spring', key: '1' },
  { id: 'radish',   name: 'Radish',    color: '#e05252', dark: '#a83232', seedCost: 4,  sell: 9,  days: 2, season: 'Spring', key: '2' },
  { id: 'carrot',   name: 'Carrot',    color: '#f08a2e', dark: '#c25e14', seedCost: 5,  sell: 12, days: 3, season: 'Summer', key: '3' },
  { id: 'sunflower', name: 'Sunflower', color: '#f7c948', dark: '#d9a41f', seedCost: 6,  sell: 15, days: 3, season: 'Summer', key: '4' },
  { id: 'tomato',   name: 'Tomato',    color: '#d9382b', dark: '#9e1f16', seedCost: 8,  sell: 20, days: 4, season: 'Autumn', key: '5' },
  { id: 'pumpkin',  name: 'Pumpkin',   color: '#ef7d1a', dark: '#b85a0e', seedCost: 12, sell: 32, days: 5, season: 'Autumn', key: '6' },
];

export const SEASONS = [
  { name: 'Spring', color: '#8fce6e', bonusCrop: null },
  { name: 'Summer', color: '#f2b544', bonusCrop: null },
  { name: 'Autumn', color: '#e07b39', bonusCrop: null },
];

export const DAYS_PER_SEASON = 10;
export const TOTAL_DAYS = 30;
export const GOAL_COINS = 300;
export const ACTIONS_PER_DAY = 10;
export const START_COINS = 30;
export const START_SEEDS = { lettuce: 3, radish: 2, carrot: 2, sunflower: 1, tomato: 1, pumpkin: 0 };
export const SEASON_BONUS = 2; // in-season crops sell for 2x
export const GRID_COLS = 4;
export const GRID_ROWS = 3;
export const WEATHERS = ['sunny', 'sunny', 'sunny', 'cloudy', 'rainy'];

// Growth stage of a crop from age in days (age counts watered nights).
export function stageOf(crop, ageDays) {
  if (ageDays <= 0) return 0; // seed
  if (ageDays < crop.days * 0.45) return 1; // sprout
  if (ageDays < crop.days) return 2; // growing
  return 3; // mature / ready
}

export function seasonOf(day) {
  return SEASONS[Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function sellPrice(crop, day) {
  return crop.sell * (crop.season === seasonOf(day).name ? SEASON_BONUS : 1);
}

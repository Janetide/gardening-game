// Sunpatch Garden — the game state and all its rules.
// A bed: { crop: cropId | null, age: watered nights grown, moisture: 0 dry | 1 moist }.
// Moisture carries between days and decays one step a night; a crop only grows
// on a night its bed is moist. Harvest goes to the basket and is sold at day end.
import { CROPS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, ACTIONS_PER_DAY, START_COINS, START_SEEDS, WEATHERS, seasonOf, sellPrice, stageOf } from './config.js';
import { mulberry32, pick } from './random.js';

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

export function createGame(seed) {
  const rng = mulberry32(seed);
  const beds = [];
  for (let i = 0; i < 12; i++) beds.push({ crop: null, age: 0, moisture: 0 });
  return {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    earned: 0,
    actionsLeft: ACTIONS_PER_DAY,
    seeds: { ...START_SEEDS },
    basket: {}, // cropId -> count harvested, sold at day end
    beds,
    weather: 'sunny',
    weatherByDay: { 1: 'sunny' },
    tool: 'seed', // 'seed' | 'can' | 'hand' | 'shovel'
    selectedCrop: 'radish',
    message: 'Welcome to Sunpatch Garden! Pick a seed, click a bed to plant.',
    messageKind: 'info',
    over: false,
    won: false,
    daySummary: null,
    harvestFlash: -1,
    waterFlash: -1,
  };
}

export function bedReady(game, i) {
  const bed = game.beds[i];
  if (!bed.crop) return false;
  return stageOf(cropById(bed.crop), bed.age) === 3;
}

export function canAfford(game, crop) {
  return game.coins >= crop.seedCost;
}

export function buySeed(game, cropId) {
  const crop = cropById(cropId);
  if (!crop || game.over) return false;
  if (!canAfford(game, crop)) {
    setMessage(game, `Not enough coins for ${crop.name} seeds (need ${crop.seedCost}).`, 'bad');
    return false;
  }
  game.coins -= crop.seedCost;
  game.seeds[cropId] = (game.seeds[cropId] || 0) + 1;
  game.selectedCrop = cropId;
  game.tool = 'seed';
  setMessage(game, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`, 'good');
  return true;
}

export function applyTool(game, i) {
  if (game.over) return false;
  const bed = game.beds[i];
  if (game.actionsLeft <= 0) {
    setMessage(game, 'Out of energy for today — press N to end the day.', 'bad');
    return false;
  }
  if (game.tool === 'seed') {
    const crop = cropById(game.selectedCrop);
    if (bed.crop) { setMessage(game, 'That bed is already planted.', 'bad'); return false; }
    if ((game.seeds[crop.id] || 0) <= 0) {
      setMessage(game, `No ${crop.name} seeds left — buy more in the seed shop.`, 'bad');
      return false;
    }
    game.seeds[crop.id] -= 1;
    bed.crop = crop.id; bed.age = 0;
    game.actionsLeft -= 1;
    setMessage(game, `Planted ${crop.name}. Water it tonight and it will grow.`, 'good');
    return 'plant';
  }
  if (game.tool === 'can') {
    if (bed.moisture === 1) { setMessage(game, 'That bed is already moist.', 'bad'); return false; }
    bed.moisture = 1;
    game.actionsLeft -= 1;
    game.waterFlash = i;
    setMessage(game, 'Watered! This bed will grow tonight.', 'good');
    return 'water';
  }
  if (game.tool === 'hand') {
    if (!bed.crop) { setMessage(game, 'Nothing to harvest here.', 'bad'); return false; }
    if (!bedReady(game, i)) {
      const crop = cropById(bed.crop);
      setMessage(game, `${crop.name} is not ripe yet — ${crop.days - bed.age} more watered night(s).`, 'bad');
      return false;
    }
    const crop = cropById(bed.crop);
    game.basket[crop.id] = (game.basket[crop.id] || 0) + 1;
    bed.crop = null; bed.age = 0;
    game.actionsLeft -= 1;
    game.harvestFlash = i;
    setMessage(game, `Harvested a ${crop.name}! It will sell at day end.`, 'good');
    return 'harvest';
  }
  if (game.tool === 'shovel') {
    if (!bed.crop) { setMessage(game, 'Nothing to clear here.', 'bad'); return false; }
    const crop = cropById(bed.crop);
    bed.crop = null; bed.age = 0;
    game.actionsLeft -= 1;
    setMessage(game, `Cleared the ${crop.name}.`, 'info');
    return 'clear';
  }
  return false;
}

export function setMessage(game, text, kind) {
  game.message = text;
  game.messageKind = kind || 'info';
}

export function weatherForDay(game, day) {
  if (game.weatherByDay[day]) return game.weatherByDay[day];
  const w = pick(game.rng, WEATHERS);
  game.weatherByDay[day] = w;
  return w;
}

// End the day: sell the basket, grow watered crops, dry the soil, roll weather.
export function endDay(game) {
  if (game.over) return null;
  const sold = [];
  let earned = 0;
  for (const [cropId, count] of Object.entries(game.basket)) {
    const crop = cropById(cropId);
    const price = sellPrice(crop, game.day);
    const total = price * count;
    earned += total;
    sold.push({ name: crop.name, count, price, total, bonus: crop.season === seasonOf(game.day).name });
  }
  game.coins += earned;
  game.earned += earned;
  game.basket = {};

  let grown = 0;
  for (const bed of game.beds) {
    if (bed.crop && bed.moisture === 1) { bed.age += 1; grown += 1; }
    if (bed.moisture === 1) bed.moisture = 0; // soil dries overnight
  }
  game.day += 1;
  game.actionsLeft = ACTIONS_PER_DAY;
  game.weather = weatherForDay(game, game.day);
  if (game.weather === 'rainy') {
    for (const bed of game.beds) bed.moisture = 1; // rain waters every bed free
  }
  const summary = { sold, earned, grown, weather: game.weather, day: game.day };
  game.daySummary = summary;
  if (game.day > TOTAL_DAYS) {
    game.over = true;
    game.won = game.earned >= GOAL_COINS;
    setMessage(game, game.won
      ? `Harvest complete! You earned ${game.earned} coins — goal reached!`
      : `The season is over. You earned ${game.earned} of ${GOAL_COINS} coins — so close!`, game.won ? 'good' : 'bad');
  } else {
    setMessage(game, game.weather === 'rainy'
      ? `Day ${game.day} — rain watered every bed!`
      : `Day ${game.day} — ${seasonOf(game.day).name}: ${seasonCrops(game.day)} pay double.`, 'info');
  }
  return summary;
}

export function seasonCrops(day) {
  const s = seasonOf(day).name;
  return CROPS.filter((c) => c.season === s).map((c) => c.name).join(' & ');
}

export function basketValue(game) {
  let total = 0;
  for (const [cropId, count] of Object.entries(game.basket)) {
    total += sellPrice(cropById(cropId), game.day) * count;
  }
  return total;
}

export function readyCount(game) {
  return game.beds.reduce((n, _, i) => n + (bedReady(game, i) ? 1 : 0), 0);
}

export function plantedCount(game) {
  return game.beds.filter((b) => b.crop).length;
}

export { SEASONS, TOTAL_DAYS, GOAL_COINS, ACTIONS_PER_DAY };

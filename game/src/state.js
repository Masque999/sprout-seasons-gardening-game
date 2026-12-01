// Sprout Seasons — game state and rules. No rendering here, only numbers.
import { CROPS, cropById, growthRate } from './crops.js';

export const COLS = 6;
export const ROWS = 4;
export const DAYS_PER_SEASON = 7;
export const DAYS_PER_YEAR = 28;
export const YEAR_GOAL = 300; // coins earned in year 1 to call it bountiful

const WEATHERS = ['sunny', 'sunny', 'sunny', 'cloudy', 'cloudy', 'rain'];

export function newBed() {
  return { crop: null, progress: 0, moisture: 0, dryDays: 0, wilted: false };
}

export function newGame() {
  const seeds = {};
  const harvest = {};
  for (const c of CROPS) { seeds[c.id] = 0; harvest[c.id] = 0; }
  seeds.pea = 3;
  seeds.berry = 2;
  seeds.carrot = 1;
  return {
    day: 1, // 1..28 within the year
    year: 1,
    coins: 40,
    earned: 0, // coins earned from sales, this year (goal tracker)
    earnedTotal: 0,
    seeds,
    harvest,
    beds: Array.from({ length: COLS * ROWS }, () => newBed()),
    weather: 'sunny',
    tool: 'can', // 'can' | 'hand' | seed id
    selectedSeed: 'pea',
    muted: false,
    message: 'Welcome to Sprout Seasons! Pick a seed below, click a bed to plant.',
    messageAge: 0,
    yearOver: false,
    yearWon: false,
    stats: { planted: 0, watered: 0, harvested: 0, sold: 0 },
  };
}

export function seasonOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % 4;
}

export function seasonDay(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function rollWeather(rng) {
  return WEATHERS[Math.floor(rng() * WEATHERS.length)];
}

export function bedAt(state, col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  return state.beds[row * COLS + col];
}

export function say(state, text) {
  state.message = text;
  state.messageAge = 0;
}

export function plantSeed(state, col, row) {
  const bed = bedAt(state, col, row);
  if (!bed || bed.crop) return false;
  const id = state.selectedSeed;
  if ((state.seeds[id] ?? 0) <= 0) {
    say(state, `No ${cropById(id).name} seeds left — buy more in the shop below.`);
    return false;
  }
  state.seeds[id] -= 1;
  bed.crop = id;
  bed.progress = 0;
  bed.moisture = 0.35;
  bed.dryDays = 0;
  bed.wilted = false;
  state.stats.planted += 1;
  say(state, `Planted ${cropById(id).name}. Water it so it can grow!`);
  return true;
}

export function waterBed(state, col, row) {
  const bed = bedAt(state, col, row);
  if (!bed) return false;
  if (bed.moisture >= 0.99 && bed.crop === null) return false;
  bed.moisture = 1;
  bed.dryDays = 0;
  if (bed.wilted) {
    bed.wilted = false;
    say(state, 'The wilted plant perks up again!');
  }
  state.stats.watered += 1;
  return true;
}

export function harvestBed(state, col, row) {
  const bed = bedAt(state, col, row);
  if (!bed || !bed.crop || bed.progress < 1) return 0;
  const crop = cropById(bed.crop);
  state.harvest[crop.id] += crop.yield;
  state.stats.harvested += crop.yield;
  bed.crop = null;
  bed.progress = 0;
  bed.moisture = 0.3;
  bed.dryDays = 0;
  say(state, `Harvested ${crop.yield} ${crop.name}! Sell them from the harvest basket.`);
  return crop.yield;
}

export function harvestValue(state) {
  let total = 0;
  for (const c of CROPS) total += (state.harvest[c.id] ?? 0) * c.sell;
  return total;
}

export function sellHarvest(state) {
  const value = harvestValue(state);
  if (value <= 0) {
    say(state, 'The harvest basket is empty — nothing to sell yet.');
    return 0;
  }
  for (const c of CROPS) state.harvest[c.id] = 0;
  state.coins += value;
  state.earned += value;
  state.earnedTotal += value;
  state.stats.sold += value;
  say(state, `Sold the harvest for ${value} coins!`);
  return value;
}

export function buySeed(state, id) {
  const crop = cropById(id);
  if (!crop) return false;
  if (state.coins < crop.seedCost) {
    say(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost} coins).`);
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[id] += 1;
  state.selectedSeed = id;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seedCost} coins.`);
  return true;
}

// Advance one day: crops grow where the soil is wet, dry beds wilt,
// rain waters everything, and the season rolls on.
export function endDay(state, rng) {
  const season = seasonOf(state.day);
  for (const bed of state.beds) {
    if (!bed.crop) {
      bed.moisture = Math.max(0, bed.moisture - 0.3);
      continue;
    }
    const crop = cropById(bed.crop);
    if (bed.moisture > 0.25) {
      bed.progress = Math.min(1, bed.progress + growthRate(crop, season) / crop.days);
      bed.moisture = Math.max(0, bed.moisture - 0.55);
      bed.dryDays = 0;
    } else {
      bed.dryDays += 1;
      if (bed.dryDays >= 2) bed.wilted = true;
    }
  }
  state.day += 1;
  if (state.day > DAYS_PER_YEAR) {
    state.day = 1;
    state.year += 1;
    state.yearOver = true;
    state.yearWon = state.earned >= YEAR_GOAL;
    state.earned = 0;
  }
  state.weather = rollWeather(rng);
  if (state.weather === 'rain') {
    for (const bed of state.beds) bed.moisture = 1;
  }
  const ripe = state.beds.filter((b) => b.crop && b.progress >= 1).length;
  const wilted = state.beds.filter((b) => b.wilted).length;
  let note = `Day ${state.day}, ${state.weather}.`;
  if (state.weather === 'rain') note += ' Rain watered every bed!';
  if (ripe > 0) note += ` ${ripe} crop${ripe > 1 ? 's' : ''} ripe — click to harvest.`;
  if (wilted > 0) note += ` ${wilted} wilted — water them!`;
  say(state, note);
  return state;
}

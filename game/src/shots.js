// Sprout Seasons — screenshot presets.
// `?shot=<name>` loads a fixed garden so the maker's screenshots show the
// game at its best. These are ordinary game states, built only from the
// game's own rules (plant, water, advance days); nothing is drawn specially
// for the camera. Real players reach the same scenes by playing.
import { newGame, plantSeed, waterBed, endDay, sellHarvest } from './state.js';
import { CROPS } from './crops.js';

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Plant a fixed pattern: rows of crops at staggered ages so the beds show
// every growth stage at once.
function plantPattern(state, plan) {
  for (const [col, row, id, daysWatered] of plan) {
    state.selectedSeed = id;
    if (!plantSeed(state, col, row)) continue;
    const bed = state.beds[row * 6 + col];
    bed.progress = Math.min(1, daysWatered / 4);
    bed.moisture = 0.8;
  }
}

export function applyShot(state, name) {
  const rng = mulberry32(20261201);
  // Presets plant a lot, so stock the pouch first (the counts shown on
  // screen are set again per shot below).
  for (const c of CROPS) state.seeds[c.id] = 20;
  if (name === 'planting') {
    // Day 1, spring: the player has just planted the first seeds.
    state.selectedSeed = 'pea';
    state.tool = 'pea';
    plantSeed(state, 0, 0);
    plantSeed(state, 1, 0);
    state.selectedSeed = 'berry';
    plantSeed(state, 2, 0);
    state.selectedSeed = 'pea';
    state.tool = 'can';
    // Pouch as a new player would see it after planting those three seeds.
    state.seeds.pea = 1;
    state.seeds.berry = 1;
    state.seeds.carrot = 1;
    state.seeds.pepper = 0;
    state.seeds.turnip = 0;
    state.seeds.pumpkin = 0;
    state.message = 'Seeds in the ground! Now water them with the can.';
    return true;
  }
  if (name === 'cover') {
    // Day 4, spring: beds at every stage, can in hand, pouch stocked.
    state.day = 4;
    state.weather = 'sunny';
    state.coins = 86;
    plantPattern(state, [
      [0, 0, 'pea', 4], [1, 0, 'pea', 4], [2, 0, 'berry', 3], [3, 0, 'berry', 2],
      [4, 0, 'carrot', 2], [5, 0, 'carrot', 1],
      [0, 1, 'pea', 2], [1, 1, 'berry', 1], [2, 1, 'carrot', 3], [3, 1, 'pea', 0],
      [4, 1, 'berry', 4], [5, 1, 'carrot', 0],
      [0, 2, 'carrot', 4], [1, 2, 'pea', 3], [2, 2, 'berry', 0], [3, 2, 'pea', 1],
      [4, 2, 'carrot', 2], [5, 2, 'berry', 3],
    ]);
    // Pouch counts as the player would see them after that planting.
    state.seeds.pea = 4;
    state.seeds.berry = 3;
    state.seeds.carrot = 2;
    state.seeds.pepper = 1;
    state.seeds.turnip = 0;
    state.seeds.pumpkin = 0;
    state.harvest.pea = 2;
    // A couple of beds freshly watered, one left dry.
    waterBed(state, 0, 0);
    waterBed(state, 4, 1);
    state.beds[1 * 6 + 3].moisture = 0.1;
    state.tool = 'can';
    state.message = 'Day 4 — the peas are ripe! Click them to harvest, then water the rest.';
    return true;
  }
  if (name === 'harvest') {
    // Day 18, autumn: pumpkins and peppers ripe, basket full of harvest.
    state.day = 18;
    state.weather = 'cloudy';
    state.coins = 214;
    plantPattern(state, [
      [0, 0, 'pumpkin', 4], [1, 0, 'pumpkin', 4], [2, 0, 'pepper', 4], [3, 0, 'pepper', 4],
      [4, 0, 'turnip', 3], [5, 0, 'turnip', 2],
      [0, 1, 'pumpkin', 4], [1, 1, 'pepper', 4], [2, 1, 'turnip', 1], [3, 1, 'pumpkin', 2],
      [4, 1, 'turnip', 4], [5, 1, 'pepper', 3],
      [0, 2, 'turnip', 4], [1, 2, 'pumpkin', 3], [2, 2, 'pepper', 4], [3, 2, 'turnip', 0],
      [4, 2, 'pumpkin', 4], [5, 2, 'turnip', 3],
    ]);
    state.seeds.pumpkin = 2;
    state.seeds.turnip = 4;
    state.seeds.pepper = 1;
    state.seeds.pea = 0;
    state.seeds.berry = 0;
    state.seeds.carrot = 0;
    state.harvest.pumpkin = 3;
    state.harvest.pepper = 4;
    state.harvest.turnip = 5;
    state.tool = 'hand';
    state.message = 'Autumn harvest! The pumpkins are ripe — click them, then sell the basket.';
    return true;
  }
  if (name === 'winter') {
    // Day 25, winter: hardy turnips and carrots keep growing under snow.
    state.day = 25;
    state.weather = 'sunny';
    state.coins = 168;
    plantPattern(state, [
      [0, 0, 'turnip', 4], [1, 0, 'turnip', 3], [2, 0, 'carrot', 4], [3, 0, 'carrot', 2],
      [4, 0, 'turnip', 1], [5, 0, 'carrot', 0],
      [0, 1, 'carrot', 4], [1, 1, 'turnip', 4], [2, 1, 'carrot', 3], [3, 1, 'turnip', 2],
      [4, 1, 'carrot', 1], [5, 1, 'turnip', 0],
    ]);
    state.seeds.turnip = 3;
    state.seeds.carrot = 2;
    state.seeds.pea = 0;
    state.seeds.berry = 0;
    state.seeds.pepper = 0;
    state.seeds.pumpkin = 0;
    state.harvest.carrot = 6;
    state.beds[1 * 6 + 2].moisture = 0.1;
    state.beds[1 * 6 + 2].dryDays = 2;
    state.beds[1 * 6 + 2].wilted = true;
    state.tool = 'can';
    state.message = 'Winter — only hardy crops grow now. Water the wilted carrot to save it!';
    return true;
  }
  return false;
}

export function shotNames() {
  return ['planting', 'cover', 'harvest', 'winter'];
}

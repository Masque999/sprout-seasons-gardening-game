// Sprout Seasons — crop catalogue.
// Every crop is an original invention of this game: its own name, palette and
// schedule. Seasons: 0 spring, 1 summer, 2 autumn, 3 winter.
// `days` is how many watered days it takes to grow ripe. `rate` is the growth
// multiplier when planted outside its favourite season; hardy crops keep
// growing (slowly) through winter, tender ones almost stop.
export const SEASONS = [
  { name: 'Spring', color: '#7ec850', sky: '#bfe8a8', ground: '#8a6b46' },
  { name: 'Summer', color: '#e8b93c', sky: '#ffe9a8', ground: '#9a7a48' },
  { name: 'Autumn', color: '#e07b39', sky: '#f2c98f', ground: '#8d6a42' },
  { name: 'Winter', color: '#7fb2d9', sky: '#dfeefc', ground: '#7d7468' },
];

export const CROPS = [
  {
    id: 'pea', name: 'Sprout Pea', short: 'Pea',
    days: 2, yield: 2, seedCost: 3, sell: 6,
    seasons: [0], hardy: false, rate: 0.5,
    leaf: '#5da83c', fruit: '#8ed081', fruitShape: 'pod',
    blurb: 'Quick and cheerful. Loves spring.',
  },
  {
    id: 'berry', name: 'Sunberry', short: 'Berry',
    days: 3, yield: 2, seedCost: 6, sell: 12,
    seasons: [1], hardy: false, rate: 0.5,
    leaf: '#3f8f4f', fruit: '#e84a5f', fruitShape: 'berry',
    blurb: 'Sweet red berries, summer only.',
  },
  {
    id: 'pepper', name: 'Ember Pepper', short: 'Pepper',
    days: 4, yield: 2, seedCost: 8, sell: 16,
    seasons: [1, 2], hardy: false, rate: 0.5,
    leaf: '#2f7d3a', fruit: '#e85d26', fruitShape: 'pepper',
    blurb: 'Slow, hot, worth the wait.',
  },
  {
    id: 'turnip', name: 'Frost Turnip', short: 'Turnip',
    days: 3, yield: 3, seedCost: 5, sell: 11,
    seasons: [2, 3], hardy: true, rate: 0.6,
    leaf: '#6fae4e', fruit: '#f2ede2', fruitShape: 'root',
    blurb: 'Shrugs off frost. Autumn and winter.',
  },
  {
    id: 'carrot', name: 'Star Carrot', short: 'Carrot',
    days: 4, yield: 2, seedCost: 7, sell: 15,
    seasons: [0, 1, 2, 3], hardy: true, rate: 0.7,
    leaf: '#4c9a3f', fruit: '#ef8f3c', fruitShape: 'root',
    blurb: 'Grows all year round, steady pay.',
  },
  {
    id: 'pumpkin', name: 'Golden Pumpkin', short: 'Pumpkin',
    days: 5, yield: 1, seedCost: 12, sell: 30,
    seasons: [2], hardy: false, rate: 0.4,
    leaf: '#3e7d33', fruit: '#f2a71b', fruitShape: 'pumpkin',
    blurb: 'The autumn jackpot. Five long days.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// Growth multiplier for a crop in a season: 1 in its favourite season,
// `rate` outside it, and a tender crop barely grows in winter.
export function growthRate(crop, season) {
  if (crop.seasons.includes(season)) return 1;
  if (season === 3 && !crop.hardy) return 0.25;
  return crop.rate;
}

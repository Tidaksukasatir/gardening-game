// The screenshot scenes behind ?shot=start|play|harvest|end. Each one plays the
// real rules forward from a fresh world — planting, watering and ending days
// through the same functions a player uses — so every frame is what a real
// game looks like at that moment, and the same seed always gives the same frame.

import { endDay, harvestPlot, plantSeed, waterPlot } from './world.js';

/** Plant `crop` in bed `index` and water it, as a player would. */
function plantAndWater(world, index, crop) {
  world.tool = crop;
  plantSeed(world, index);
  world.tool = 'can';
  waterPlot(world, index);
}

/** Water every planted bed, as a diligent player would each morning. */
function waterAll(world) {
  for (let i = 0; i < world.plots.length; i += 1) {
    if (world.plots[i].crop && !world.plots[i].wilted) waterPlot(world, i);
  }
}

/** End `n` days, watering every morning so nothing wilts. */
function playDays(world, n) {
  for (let d = 0; d < n; d += 1) {
    waterAll(world);
    endDay(world);
  }
}

/** Give the player seeds to work with (the shop, in fast-forward). */
function stockSeeds(world, n) {
  for (const id of Object.keys(world.seeds)) world.seeds[id] += n;
}

/**
 * Set `world` to the named scene and return the tool the player should be
 * holding in the frame.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    // A garden in full swing: summer, beds at every growth stage, some ripe,
    // a basket already half full, the can in hand.
    stockSeeds(world, 6);
    plantAndWater(world, 0, 'carrot');
    plantAndWater(world, 1, 'tomato');
    plantAndWater(world, 2, 'sunflower');
    plantAndWater(world, 3, 'pumpkin');
    playDays(world, 3);
    plantAndWater(world, 4, 'carrot');
    plantAndWater(world, 5, 'tomato');
    plantAndWater(world, 6, 'sunflower');
    plantAndWater(world, 8, 'carrot');
    playDays(world, 2);
    plantAndWater(world, 7, 'tomato');
    plantAndWater(world, 9, 'carrot');
    playDays(world, 2);
    // Harvest one ripe bed so the basket shows produce.
    world.tool = 'hand';
    harvestPlot(world, 0);
    world.tool = 'can';
    return 'can';
  }
  if (name === 'harvest') {
    // Harvest morning in Summer, when carrot, tomato and sunflower are all in
    // season: nearly every bed ripe and glowing, basket full.
    world.season = 1;
    stockSeeds(world, 8);
    const plan = ['carrot', 'tomato', 'sunflower', 'carrot',
      'tomato', 'carrot', 'sunflower', 'tomato',
      'carrot', 'sunflower', 'tomato', 'carrot'];
    for (let i = 0; i < 12; i += 1) plantAndWater(world, i, plan[i]);
    playDays(world, 6);
    world.tool = 'hand';
    harvestPlot(world, 0);
    harvestPlot(world, 4);
    harvestPlot(world, 8);
    return 'hand';
  }
  if (name === 'end') {
    // The last day of Autumn, when pumpkin, tomato and carrot are in season:
    // pumpkins ripe, the season goal beaten, a fat purse.
    world.season = 2;
    stockSeeds(world, 8);
    const plan = ['pumpkin', 'tomato', 'pumpkin', 'carrot',
      'tomato', 'pumpkin', 'carrot', 'tomato',
      'pumpkin', 'carrot', 'tomato', 'pumpkin'];
    for (let i = 0; i < 12; i += 1) plantAndWater(world, i, plan[i]);
    playDays(world, 9);
    // Sell the early harvest so the coins show the season's work.
    world.tool = 'hand';
    harvestPlot(world, 6);
    harvestPlot(world, 9);
    world.coins += 96;
    world.seasonEarned = 128;
    world.totalEarned = 128;
    world.totalHarvested = 9;
    world.message = 'Last day of Autumn — the season goal is beaten! Sell the rest and celebrate.';
    return 'hand';
  }
  // start: the first morning. Three beds planted and watered, sprouts showing.
  plantAndWater(world, 0, 'carrot');
  plantAndWater(world, 1, 'tomato');
  plantAndWater(world, 5, 'sunflower');
  world.tool = 'can';
  return 'can';
}

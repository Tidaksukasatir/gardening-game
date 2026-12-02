// Sunpatch Garden — the world: beds, crops, water, days, seasons and coins.
// Pure rules, no drawing: render.js paints whatever this state holds, and
// shots.js drives it forward for the screenshots.

import { CROPS, CROP_ORDER, GARDEN, SEASON_LENGTH, SEASONS, SEASON_GOAL, START_COINS, WILT_DAYS } from './config.js';
import { makeRandom, pick } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1;
export const EVENT_WATERED = 2;
export const EVENT_HARVESTED = 4;
export const EVENT_DAY = 8;
export const EVENT_SEASON = 16;
export const EVENT_WILTED = 32;

/** One empty bed: nothing planted, dry soil, no dry streak. */
export function emptyPlot() {
  return { crop: null, growth: 0, watered: false, dryDays: 0, wilted: false, justPlanted: 0 };
}

/** A fresh game: twelve empty beds, starter coins and seeds, Spring day 1. */
export function newWorld(seed) {
  const rand = makeRandom(seed);
  const plots = [];
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i += 1) plots.push(emptyPlot());
  return {
    seed,
    rand,
    plots,
    coins: START_COINS,
    seeds: { carrot: 4, tomato: 2, pumpkin: 1, sunflower: 2 },
    harvest: { carrot: 0, tomato: 0, pumpkin: 0, sunflower: 0 },
    sold: { carrot: 0, tomato: 0, pumpkin: 0, sunflower: 0 },
    day: 1,
    season: 0,
    seasonEarned: 0,
    seasonsBeaten: 0,
    weather: 'sunny',
    weatherNote: 'A bright morning.',
    tool: 'can',
    message: 'Welcome to Sunpatch Garden! Plant a seed, water it, harvest it.',
    messageAge: 0,
    floats: [],
    dayFlash: 0,
    totalHarvested: 0,
    totalEarned: 0,
  };
}

/** Which plot, if any, sits under point (x, y); -1 when the point is not on a bed. */
export function plotAt(world, x, y) {
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const px = GARDEN.x + col * (GARDEN.cell + GARDEN.gap);
      const py = GARDEN.y + row * (GARDEN.cell + GARDEN.gap);
      if (x >= px && x <= px + GARDEN.cell && y >= py && y <= py + GARDEN.cell) {
        return row * GARDEN.cols + col;
      }
    }
  }
  return -1;
}

/** The visible growth stage of a plot's crop: 0 sprout .. stages-1 full, or -1 when empty. */
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  const stage = Math.floor((plot.growth / crop.growDays) * crop.stages);
  return Math.min(crop.stages - 1, stage);
}

/** True when a plot's crop is fully grown and ready to pick. */
export function isRipe(plot) {
  return plot.crop !== null && plot.growth >= CROPS[plot.crop].growDays && !plot.wilted;
}

/** True when this crop likes the current season (it still grows out of season, slower). */
export function inSeason(world, cropId) {
  return CROPS[cropId].seasons.includes(world.season);
}

function say(world, text) {
  world.message = text;
  world.messageAge = 0;
}

function floatText(world, x, y, text, color) {
  world.floats.push({ x, y, text, color, age: 0 });
}

/** Plant the selected seed in an empty plot. Returns an event flag. */
export function plantSeed(world, index) {
  const plot = world.plots[index];
  const cropId = world.tool;
  if (!CROPS[cropId]) return EVENT_NONE;
  if (plot.crop) {
    say(world, 'That bed is already planted.');
    return EVENT_NONE;
  }
  if (world.seeds[cropId] <= 0) {
    say(world, `No ${CROPS[cropId].name} seeds left — buy more at the shop.`);
    return EVENT_NONE;
  }
  world.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  plot.wilted = false;
  plot.justPlanted = 1;
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  floatText(world, GARDEN.x + col * (GARDEN.cell + GARDEN.gap) + GARDEN.cell / 2,
    GARDEN.y + row * (GARDEN.cell + GARDEN.gap) + 30, 'planted!', '#ffffff');
  say(world, inSeason(world, cropId)
    ? `${CROPS[cropId].name} planted — in season, it will grow fast. Water it!`
    : `${CROPS[cropId].name} planted — out of season, it grows slowly. Water it!`);
  return EVENT_PLANTED;
}

/** Water a planted plot. Returns an event flag. */
export function waterPlot(world, index) {
  const plot = world.plots[index];
  if (!plot.crop) {
    say(world, 'Nothing to water here — plant a seed first.');
    return EVENT_NONE;
  }
  if (plot.wilted) {
    say(world, 'This plant has wilted. Clear it with the harvest hand.');
    return EVENT_NONE;
  }
  if (plot.watered) {
    say(world, 'Already watered today.');
    return EVENT_NONE;
  }
  plot.watered = true;
  plot.dryDays = 0;
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  floatText(world, GARDEN.x + col * (GARDEN.cell + GARDEN.gap) + GARDEN.cell / 2,
    GARDEN.y + row * (GARDEN.cell + GARDEN.gap) + 30, 'splish!', '#bfe9ff');
  say(world, 'Watered. Come back tomorrow and it will have grown.');
  return EVENT_WATERED;
}

/** Harvest a ripe crop, or clear a wilted one. Returns an event flag. */
export function harvestPlot(world, index) {
  const plot = world.plots[index];
  if (!plot.crop) return EVENT_NONE;
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  const cx = GARDEN.x + col * (GARDEN.cell + GARDEN.gap) + GARDEN.cell / 2;
  const cy = GARDEN.y + row * (GARDEN.cell + GARDEN.gap) + 30;
  if (plot.wilted) {
    plot.crop = null;
    plot.growth = 0;
    plot.watered = false;
    plot.dryDays = 0;
    plot.wilted = false;
    say(world, 'Cleared the wilted plant. The bed is ready again.');
    return EVENT_HARVESTED;
  }
  if (!isRipe(plot)) {
    say(world, `${CROPS[plot.crop].name} is still growing — water it and wait.`);
    return EVENT_NONE;
  }
  const cropId = plot.crop;
  world.harvest[cropId] += 1;
  world.totalHarvested += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.watered = false;
  plot.dryDays = 0;
  floatText(world, cx, cy, `+1 ${CROPS[cropId].name}`, '#ffe066');
  say(world, `${CROPS[cropId].name} harvested! Sell it at the shop for ${CROPS[cropId].value} coins.`);
  return EVENT_HARVESTED;
}

/** Sell everything in the harvest basket. Returns coins earned. */
export function sellHarvest(world) {
  let earned = 0;
  let count = 0;
  for (const id of CROP_ORDER) {
    earned += world.harvest[id] * CROPS[id].value;
    count += world.harvest[id];
    world.sold[id] += world.harvest[id];
    world.harvest[id] = 0;
  }
  if (count === 0) {
    say(world, 'Nothing to sell yet — harvest something first.');
    return 0;
  }
  world.coins += earned;
  world.totalEarned += earned;
  world.seasonEarned += earned;
  say(world, `Sold ${count} harvest for ${earned} coins!`);
  return earned;
}

/** Buy one seed of a crop, if the player can afford it. */
export function buySeed(world, cropId) {
  const cost = CROPS[cropId].seedCost;
  if (world.coins < cost) {
    say(world, `Not enough coins for a ${CROPS[cropId].name} seed (${cost} coins).`);
    return false;
  }
  world.coins -= cost;
  world.seeds[cropId] += 1;
  say(world, `Bought a ${CROPS[cropId].name} seed for ${cost} coins.`);
  return true;
}

/** Roll tomorrow's weather: rain waters every bed for free. */
function rollWeather(world) {
  const roll = world.rand();
  if (roll < 0.28) {
    world.weather = 'rainy';
    world.weatherNote = 'Rain is coming — free watering today!';
  } else if (roll < 0.42) {
    world.weather = 'cloudy';
    world.weatherNote = 'A cloudy day. Crops grow as usual.';
  } else {
    world.weather = 'sunny';
    world.weatherNote = 'A bright morning.';
  }
}

/** End the day: crops grow, water dries, the calendar moves, seasons turn. */
export function endDay(world) {
  let wiltedAny = false;
  for (const plot of world.plots) {
    if (!plot.crop || plot.wilted) continue;
    const crop = CROPS[plot.crop];
    const speed = inSeason(world, plot.crop) ? 1 : 0.5;
    if (plot.watered || world.weather === 'rainy') {
      plot.growth += speed;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= WILT_DAYS) {
        plot.wilted = true;
        wiltedAny = true;
      }
    }
    plot.watered = false;
    plot.justPlanted = 0;
  }
  world.day += 1;
  world.dayFlash = 1;
  let event = EVENT_DAY;
  if (wiltedAny) event |= EVENT_WILTED;
  if (world.day > SEASON_LENGTH) {
    world.day = 1;
    const beaten = world.seasonEarned >= SEASON_GOAL;
    if (beaten) world.seasonsBeaten += 1;
    world.season = (world.season + 1) % SEASONS.length;
    world.seasonEarned = 0;
    event |= EVENT_SEASON;
    say(world, beaten
      ? `${SEASONS[world.season].name} arrives — you beat last season's goal of ${SEASON_GOAL} coins!`
      : `${SEASONS[world.season].name} arrives — last season earned under ${SEASON_GOAL} coins. Try again!`);
  } else {
    say(world, `Day ${world.day} of ${SEASONS[world.season].name}. ${world.weatherNote}`);
  }
  rollWeather(world);
  return event;
}

/** Tick the little animations: message age, floating texts, day flash. */
export function tick(world, dt) {
  world.messageAge += dt;
  world.dayFlash = Math.max(0, world.dayFlash - dt * 1.5);
  for (const f of world.floats) f.age += dt;
  world.floats = world.floats.filter((f) => f.age < 1.2);
}

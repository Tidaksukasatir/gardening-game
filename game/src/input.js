// Sunpatch Garden — input: mouse clicks on beds, toolbar, shop and buttons,
// and keyboard shortcuts for every tool, selling and ending the day.

import { CROPS, CROP_ORDER, TOOLS, TOOL_ORDER } from './config.js';
import { buySeed, endDay, harvestPlot, plantSeed, plotAt, sellHarvest, waterPlot } from './world.js';

/** Where the toolbar buttons sit: shared with render.js's layout. */
const TOOLBAR_Y = 660;
const TOOLBAR_H = 56;
const TOOL_W = 118;
const TOOL_GAP = 12;

/** Which toolbar tool, if any, sits under point (x, y); null otherwise. */
function toolAt(x, y) {
  const totalW = TOOL_ORDER.length * TOOL_W + (TOOL_ORDER.length - 1) * TOOL_GAP;
  let tx = (1280 - totalW) / 2 - 120;
  for (const id of TOOL_ORDER) {
    if (x >= tx && x <= tx + TOOL_W && y >= TOOLBAR_Y && y <= TOOLBAR_Y + TOOLBAR_H) return id;
    tx += TOOL_W + TOOL_GAP;
  }
  return null;
}

/** Fixed panel layout (mirrors render.js): sell button and shop rows. */
const SELL = { x: 766, y: 436, w: 200, h: 38 };
const SHOP_TOP = 534;
const SHOP_STEP = 26;

/** Which shop row, if any, sits under point (x, y); null otherwise. */
function shopAt(world, x, y) {
  if (x < 766 || x > 1184) return null;
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    const ry = SHOP_TOP + i * SHOP_STEP;
    if (y >= ry - 11 && y <= ry + 11) return CROP_ORDER[i];
  }
  return null;
}

/** The End Day button's box, shared with render.js's layout. */
function endDayAt(x, y) {
  const totalW = TOOL_ORDER.length * TOOL_W + (TOOL_ORDER.length - 1) * TOOL_GAP;
  const ex = (1280 - totalW) / 2 - 120 + totalW + TOOL_GAP + 20;
  return x >= ex && x <= ex + 150 && y >= TOOLBAR_Y && y <= TOOLBAR_Y + TOOLBAR_H;
}

/** The Sell button's box in the right panel (fixed layout, see render.js). */
export function sellAtWorld(world, x, y) {
  return x >= SELL.x && x <= SELL.x + SELL.w && y >= SELL.y && y <= SELL.y + SELL.h;
}

/**
 * Handle a click at canvas coordinates (x, y). Returns an event flag for the
 * sound player, or 0 when nothing happened.
 */
export function clickAt(world, x, y) {
  const tool = toolAt(x, y);
  if (tool) {
    world.tool = tool;
    return 0;
  }
  if (endDayAt(x, y)) return endDay(world);
  if (sellAtWorld(world, x, y)) {
    sellHarvest(world);
    return 0;
  }
  const crop = shopAt(world, x, y);
  if (crop) {
    buySeed(world, crop);
    return 0;
  }
  const plot = plotAt(world, x, y);
  if (plot >= 0) {
    if (world.tool === 'can') return waterPlot(world, plot);
    if (world.tool === 'hand') return harvestPlot(world, plot);
    if (TOOLS[world.tool]?.kind === 'seed') return plantSeed(world, plot);
  }
  return 0;
}

/**
 * Handle a key press. Returns an event flag for the sound player.
 * Keys: 1-4 seeds, Q watering can, E harvest hand, S sell, Space/Enter end day.
 */
export function keyPressed(world, key) {
  const k = key.toLowerCase();
  if (k === ' ') return endDay(world);
  if (k === 'enter') return endDay(world);
  if (k === 's') {
    sellHarvest(world);
    return 0;
  }
  for (const id of TOOL_ORDER) {
    if (TOOLS[id].key === k) {
      world.tool = id;
      return 0;
    }
  }
  return 0;
}

/** Convert a mouse event's client position to canvas coordinates. */
export function eventPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

// Sunpatch Garden — the entry point: canvas setup, the game loop, input wiring
// and the ?shot= scenes the screenshots are taken from. The game runs from
// static files with no network request: open game/index.html in a desktop
// browser, click a bed to tend it, press Space to end the day.

import { VIEW } from './config.js';
import { clickAt, eventPos, keyPressed } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { newWorld, tick } from './world.js';
import { playCoins, playEvent, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1') || 1;

const world = newWorld(seed);
const mouse = { x: -1, y: -1 };

let time = 0;
let last = performance.now();

/** Announce the state for screen readers, without showing extra text. */
function announce() {
  const ripe = world.plots.filter((p) => p.crop && p.growth >= 3).length;
  status.textContent = `${world.message} Day ${world.day}. ${world.coins} coins. ${ripe} beds ready to harvest.`;
}

/** Apply a game event: its sound, and the status line. */
function applyEvent(event) {
  if (event) playEvent(event);
  announce();
}

canvas.addEventListener('mousemove', (event) => {
  const pos = eventPos(canvas, event);
  mouse.x = pos.x;
  mouse.y = pos.y;
});

canvas.addEventListener('click', (event) => {
  const pos = eventPos(canvas, event);
  const before = world.coins;
  const ev = clickAt(world, pos.x, pos.y);
  if (world.coins > before) playCoins();
  applyEvent(ev);
});

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'm') {
    const muted = toggleMute();
    world.message = muted ? 'Sound off. Press M to turn it back on.' : 'Sound on.';
    return;
  }
  const ev = keyPressed(world, event.key);
  applyEvent(ev);
  if (event.key === ' ') event.preventDefault();
});

/** One frame: advance the little animations and paint the garden. */
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  time += dt;
  tick(world, dt);
  render(ctx, world, mouse, time);
}

if (shot) {
  // Screenshot mode: stage the scene, paint it twice, and say it is ready.
  // No loop runs: the frame is exactly the staged game.
  const tool = stageShot(shot, world);
  world.tool = tool;
  // Floating texts are momentary in play; clear them so the frame is clean.
  world.floats = [];
  // Put the mouse over a bed so the watering can shows in hand.
  mouse.x = 155;
  mouse.y = 235;
  render(ctx, world, mouse, 1.2);
  render(ctx, world, mouse, 1.2);
  announce();
  window.__shotReady = true;
} else {
  announce();
  const loop = (now) => {
    frame(now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

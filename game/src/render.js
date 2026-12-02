// Sunpatch Garden — the painter. Everything on screen is drawn on one canvas
// with plain shapes: sky, sun and clouds, the season calendar, the beds with
// their crops at every growth stage, the gardener with her watering can, the
// seed and harvest inventory, the shop, the toolbar and the message line.

import { CROPS, CROP_ORDER, GARDEN, SEASONS, SEASON_LENGTH, SEASON_GOAL, TOOLS, TOOL_ORDER, VIEW } from './config.js';
import { growthStage, isRipe } from './world.js';

const PANEL = { x: 750, y: 160, w: 450, h: 478 };
const TOOLBAR = { y: 660, h: 80 };

/** Round-rectangle path helper. */
function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The sky, sun, clouds and distant hills, tinted by the season. */
function drawSky(ctx, world, time) {
  const season = SEASONS[world.season];
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(0.55, season.sky[1]);
  grad.addColorStop(1, '#e8f5d8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Sun.
  const sunX = 1180;
  const sunY = 34;
  ctx.fillStyle = world.weather === 'rainy' ? '#e8e0b0' : '#ffd94d';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 217, 77, 0.5)';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.stroke();
  // Drifting clouds, kept small and high so they never cover the header text.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((time * 12 + i * 430) % 1500) - 120;
    const cy = 12 + i * 8;
    ctx.beginPath();
    ctx.arc(cx, cy, 12, 0, Math.PI * 2);
    ctx.arc(cx + 16, cy + 3, 10, 0, Math.PI * 2);
    ctx.arc(cx + 32, cy, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  if (world.weather === 'rainy') {
    ctx.fillStyle = 'rgba(120, 140, 170, 0.25)';
    ctx.fillRect(0, 0, VIEW.width, 150);
  }
  // Hills behind the garden.
  ctx.fillStyle = season.leaf;
  ctx.beginPath();
  ctx.moveTo(0, 660);
  ctx.quadraticCurveTo(320, 600, 640, 650);
  ctx.quadraticCurveTo(960, 700, 1280, 630);
  ctx.lineTo(1280, 800);
  ctx.lineTo(0, 800);
  ctx.closePath();
  ctx.fill();
}

/** Header: title, coins, season goal progress, weather. */
function drawHeader(ctx, world) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  rrect(ctx, 16, 10, 1248, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#2f5d23';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('🌻 Sunpatch Garden', 30, 33);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#5a4a2f';
  ctx.fillText(`Day ${world.day} of ${SEASONS[world.season].name}  •  ${world.weather}`, 330, 33);
  ctx.textAlign = 'right';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#4a6b2f';
  ctx.fillText(`Season goal: ${world.seasonEarned}/${SEASON_GOAL} coins  •  beaten ${world.seasonsBeaten}`, 1000, 33);
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = '#8a6d1b';
  ctx.fillText(`🪙 ${world.coins} coins`, 1252, 33);
  ctx.textAlign = 'left';
}

/** The season calendar: four seasons, ten days each, today ringed. */
function drawCalendar(ctx, world) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  rrect(ctx, 16, 62, 1248, 78, 12);
  ctx.fill();
  ctx.fillStyle = '#2f5d23';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Season calendar', 30, 78);
  const cellW = 22;
  const cellH = 24;
  for (let s = 0; s < 4; s += 1) {
    const bx = 200 + s * 260;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillStyle = SEASONS[s].color;
    ctx.fillText(SEASONS[s].name, bx, 78);
    for (let d = 0; d < SEASON_LENGTH; d += 1) {
      const x = bx + d * (cellW + 3);
      const y = 92;
      const isToday = s === world.season && d + 1 === world.day;
      const isPast = s < world.season || (s === world.season && d + 1 < world.day);
      ctx.fillStyle = isToday ? '#ffd94d' : isPast ? SEASONS[s].color : '#ffffff';
      ctx.strokeStyle = SEASONS[s].color;
      ctx.lineWidth = isToday ? 3 : 1.5;
      rrect(ctx, x, y, cellW, cellH, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = isToday || isPast ? '#ffffff' : '#7a6a45';
      if (isPast) ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), x + cellW / 2, y + cellH / 2 + 1);
      ctx.textAlign = 'left';
    }
  }
  // Goal bar under the calendar.
  const barX = 200;
  const barY = 124;
  const barW = 800;
  ctx.fillStyle = '#e8e0c8';
  rrect(ctx, barX, barY, barW, 8, 4);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  rrect(ctx, barX, barY, barW * Math.min(1, world.seasonEarned / SEASON_GOAL), 8, 4);
  ctx.fill();
  ctx.fillStyle = '#5a4a2f';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('season earnings → goal', barX + barW + 10, barY + 5);
}

/** One garden bed: soil, water shine, and the crop at its growth stage. */
function drawPlot(ctx, world, index, time) {
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  const x = GARDEN.x + col * (GARDEN.cell + GARDEN.gap);
  const y = GARDEN.y + row * (GARDEN.cell + GARDEN.gap);
  const plot = world.plots[index];
  const cx = x + GARDEN.cell / 2;
  const soilY = y + 34;
  const soilH = GARDEN.cell - 44;
  // Wooden bed frame.
  ctx.fillStyle = '#8a5a2b';
  rrect(ctx, x - 4, soilY - 6, GARDEN.cell + 8, soilH + 12, 10);
  ctx.fill();
  // Soil: darker and glossier when watered.
  ctx.fillStyle = plot.watered || world.weather === 'rainy' ? '#5d3a1e' : '#7a4a26';
  rrect(ctx, x, soilY, GARDEN.cell, soilH, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
  ctx.lineWidth = 2;
  for (let f = 1; f < 4; f += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 8, soilY + (soilH * f) / 4);
    ctx.lineTo(x + GARDEN.cell - 8, soilY + (soilH * f) / 4);
    ctx.stroke();
  }
  if (plot.watered) {
    ctx.fillStyle = 'rgba(120, 190, 255, 0.5)';
    for (let d = 0; d < 4; d += 1) {
      ctx.beginPath();
      ctx.arc(x + 24 + d * 36, soilY + soilH - 12, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (!plot.crop) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', cx, soilY + soilH / 2 + 5);
    ctx.textAlign = 'left';
    return;
  }
  drawCrop(ctx, plot, cx, soilY + soilH - 8, time);
  if (isRipe(plot)) {
    // A ripe crop sparkles: the player can see at a glance what to pick.
    const pulse = 0.5 + 0.5 * Math.sin(time * 4 + index);
    ctx.strokeStyle = `rgba(255, 214, 64, ${0.5 + 0.5 * pulse})`;
    ctx.lineWidth = 3;
    rrect(ctx, x + 2, soilY + 2, GARDEN.cell - 4, soilH - 4, 8);
    ctx.stroke();
    ctx.fillStyle = '#7a5b00';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY!', cx, y + 22);
    ctx.textAlign = 'left';
  } else if (plot.wilted) {
    ctx.fillStyle = '#5a4632';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WILTED — clear it', cx, y + 22);
    ctx.textAlign = 'left';
  } else {
    ctx.fillStyle = '#4a6b2f';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${CROPS[plot.crop].name} · stage ${growthStage(plot) + 1}/${CROPS[plot.crop].stages}`, cx, y + 22);
    ctx.textAlign = 'left';
  }
}

/** A crop plant at its growth stage, drawn from the soil line upward. */
function drawCrop(ctx, plot, cx, baseY, time) {
  const crop = CROPS[plot.crop];
  const stage = growthStage(plot);
  const sway = Math.sin(time * 1.5 + cx) * 2;
  if (plot.wilted) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx - 12, baseY - 20, cx - 22, baseY - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + 10, baseY - 18, cx + 18, baseY - 22);
    ctx.stroke();
    return;
  }
  if (stage === 0) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.sprout;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 16);
    ctx.stroke();
    ctx.fillStyle = crop.sprout;
    ctx.beginPath();
    ctx.ellipse(cx - 7, baseY - 18, 8, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 7, baseY - 18, 8, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Stem, taller with each stage.
  const height = 22 + stage * 14;
  ctx.strokeStyle = crop.sprout;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx + sway, baseY - height / 2, cx + sway, baseY - height);
  ctx.stroke();
  // Leaves along the stem.
  ctx.fillStyle = crop.sprout;
  for (let l = 0; l <= stage; l += 1) {
    const ly = baseY - 10 - l * 12;
    ctx.beginPath();
    ctx.ellipse(cx - 10 + sway * 0.5, ly, 10, 5, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 10 + sway * 0.5, ly - 6, 10, 5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  const topY = baseY - height;
  if (plot.crop === 'carrot') {
    // Orange root shoulders poking out of the soil, leafy top.
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.moveTo(cx - 12, baseY - 2);
    ctx.lineTo(cx + 12, baseY - 2);
    ctx.lineTo(cx, baseY + 16);
    ctx.closePath();
    ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = '#ffb066';
      ctx.beginPath();
      ctx.arc(cx - 4, baseY + 4, 3, 0, Math.PI * 2);
      ctx.arc(cx + 5, baseY + 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.crop === 'tomato') {
    const fruits = stage >= 3 ? 4 : stage === 2 ? 2 : 1;
    for (let f = 0; f < fruits; f += 1) {
      const fx = cx + (f % 2 === 0 ? -14 : 14) + sway * 0.5;
      const fy = topY + 12 + Math.floor(f / 2) * 16;
      ctx.fillStyle = stage >= 3 ? crop.ripe : '#7ec850';
      ctx.beginPath();
      ctx.arc(fx, fy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3f9e2e';
      ctx.beginPath();
      ctx.arc(fx, fy - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.crop === 'pumpkin') {
    const r = 12 + stage * 5;
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.arc(cx + sway * 0.5, baseY - r * 0.6, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d97a10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + sway * 0.5, baseY - r * 0.6, r * 0.55, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#5da83c';
    ctx.beginPath();
    ctx.moveTo(cx + sway * 0.5, baseY - r * 1.5);
    ctx.quadraticCurveTo(cx + 6, baseY - r * 1.9, cx + 12, baseY - r * 1.8);
    ctx.stroke();
  } else if (plot.crop === 'sunflower') {
    // Big yellow head that follows the sun.
    ctx.fillStyle = crop.ripe;
    for (let p = 0; p < 8; p += 1) {
      const a = (p / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + sway + Math.cos(a) * 16, topY + Math.sin(a) * 16, 9, 5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a1a';
    ctx.beginPath();
    ctx.arc(cx + sway, topY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5a3410';
    ctx.beginPath();
    ctx.arc(cx + sway - 4, topY - 3, 2, 0, Math.PI * 2);
    ctx.arc(cx + sway + 4, topY + 2, 2, 0, Math.PI * 2);
    ctx.arc(cx + sway, topY + 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The gardener, standing at the garden's edge, watering can in hand. */
function drawGardener(ctx, world, time) {
  const gx = 40;
  const gy = 640;
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(gx, gy - 52, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(gx, gy - 54, 12, Math.PI, 0);
  ctx.fill();
  // Head and smile.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath();
  ctx.arc(gx, gy - 40, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(gx - 5, gy - 42, 1.8, 0, Math.PI * 2);
  ctx.arc(gx + 5, gy - 42, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(gx, gy - 36, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Apron body.
  ctx.fillStyle = '#4a7ec2';
  rrect(ctx, gx - 14, gy - 26, 28, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#f5f0dc';
  rrect(ctx, gx - 9, gy - 20, 18, 24, 5);
  ctx.fill();
  // Arm holding the watering can.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(gx + 12, gy - 18);
  ctx.lineTo(gx + 30, gy - 6);
  ctx.stroke();
  drawCan(ctx, gx + 38, gy - 14, 1);
  if (world.tool === 'can') {
    // Droplets from the can she holds.
    ctx.fillStyle = 'rgba(120, 190, 255, 0.9)';
    for (let d = 0; d < 3; d += 1) {
      const fall = (time * 60 + d * 22) % 46;
      ctx.beginPath();
      ctx.arc(gx + 52 + d * 4, gy - 2 + fall, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** A watering can, drawn at (x, y) facing right, scaled by `s`. */
function drawCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = '#3f8f4f';
  rrect(ctx, -14, -10, 26, 20, 5);
  ctx.fill();
  ctx.fillStyle = '#2f6f3f';
  rrect(ctx, -14, -14, 26, 6, 3);
  ctx.fill();
  ctx.strokeStyle = '#2f6f3f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(12, -4);
  ctx.lineTo(26, 2);
  ctx.stroke();
  ctx.fillStyle = '#6fbf7f';
  ctx.beginPath();
  ctx.arc(28, 4, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2f6f3f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.quadraticCurveTo(-26, -14, -22, 2);
  ctx.stroke();
  ctx.restore();
}

/** Right panel: seed inventory, harvest basket, shop. Fixed layout so the
 *  toolbar and the click targets in input.js always line up with the paint. */
function drawPanel(ctx, world) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  rrect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 14);
  ctx.fill();
  ctx.fillStyle = '#2f5d23';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('🎒 Seed inventory', PANEL.x + 16, PANEL.y + 22);
  let y = PANEL.y + 46;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.arc(PANEL.x + 30, y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText(`${crop.name} seeds`, PANEL.x + 48, y);
    ctx.textAlign = 'right';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`× ${world.seeds[id]}`, PANEL.x + 200, y);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#7a6a45';
    ctx.fillText(`${crop.growDays} days · ${crop.value} coins`, PANEL.x + 330, y);
    ctx.textAlign = 'left';
    y += 27;
  }
  y += 6;
  ctx.strokeStyle = '#d8cba8';
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 16, y);
  ctx.lineTo(PANEL.x + PANEL.w - 16, y);
  ctx.stroke();
  y += 22;
  ctx.fillStyle = '#2f5d23';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('🧺 Harvest basket', PANEL.x + 16, y);
  y += 24;
  const held = CROP_ORDER.filter((id) => world.harvest[id] > 0);
  if (held.length === 0) {
    ctx.fillStyle = '#7a6a45';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText('Empty — harvest a ripe crop to fill it.', PANEL.x + 16, y);
  } else {
    // Two harvest kinds per row, so four kinds never push the shop off-panel.
    for (let r = 0; r < Math.ceil(held.length / 2); r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const id = held[r * 2 + c];
        if (!id) continue;
        const crop = CROPS[id];
        const hx = PANEL.x + 16 + c * 215;
        ctx.fillStyle = crop.ripe;
        ctx.beginPath();
        ctx.arc(hx + 12, y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3a2a1a';
        ctx.font = '14px system-ui, sans-serif';
        ctx.fillText(`${crop.name} ×${world.harvest[id]} → ${world.harvest[id] * crop.value}c`, hx + 28, y);
      }
      y += 26;
    }
    y -= 26; // the last row's step belongs to the sell button gap
  }
  // Sell button: fixed at panel y + 276 so clicks always land on it.
  const sellY = PANEL.y + 276;
  ctx.fillStyle = held.length > 0 ? '#e8a91c' : '#c8bfa8';
  rrect(ctx, PANEL.x + 16, sellY, 200, 38, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell harvest  (S)', PANEL.x + 116, sellY + 20);
  ctx.textAlign = 'left';
  const divY = PANEL.y + 328;
  ctx.strokeStyle = '#d8cba8';
  ctx.beginPath();
  ctx.moveTo(PANEL.x + 16, divY);
  ctx.lineTo(PANEL.x + PANEL.w - 16, divY);
  ctx.stroke();
  ctx.fillStyle = '#2f5d23';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('🛒 Seed shop', PANEL.x + 16, divY + 22);
  let sy = divY + 46;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    ctx.fillStyle = '#f5f0dc';
    rrect(ctx, PANEL.x + 16, sy - 11, PANEL.w - 32, 22, 8);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`${crop.name} seed — ${crop.seedCost} coins`, PANEL.x + 28, sy);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#4a7ec2';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText('[click to buy]', PANEL.x + PANEL.w - 28, sy);
    ctx.textAlign = 'left';
    sy += 26;
  }
  ctx.fillStyle = '#7a6a45';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText(`Total harvested: ${world.totalHarvested}  •  total earned: ${world.totalEarned} coins`, PANEL.x + 16, PANEL.y + PANEL.h - 12);
}

/** Bottom toolbar: tools, and the End Day button. */
function drawToolbar(ctx, world, mouse) {
  const bw = 118;
  const bh = 56;
  const gap = 12;
  const totalW = TOOL_ORDER.length * bw + (TOOL_ORDER.length - 1) * gap;
  let x = (VIEW.width - totalW) / 2 - 120;
  const y = TOOLBAR.y;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
  rrect(ctx, 16, y - 8, 1248, TOOLBAR.h + 16, 14);
  ctx.fill();
  for (const id of TOOL_ORDER) {
    const tool = TOOLS[id];
    const active = world.tool === id;
    const hover = mouse.x >= x && mouse.x <= x + bw && mouse.y >= y && mouse.y <= y + bh;
    ctx.fillStyle = active ? '#7ec850' : hover ? '#eef5dc' : '#ffffff';
    ctx.strokeStyle = active ? '#3f7a1e' : '#c8bfa8';
    ctx.lineWidth = active ? 3 : 1.5;
    rrect(ctx, x, y, bw, bh, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = active ? '#ffffff' : '#2f5d23';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    let label = tool.label;
    if (tool.kind === 'seed') label = `${CROPS[tool.crop].name} ×${world.seeds[tool.crop]}`;
    ctx.fillText(label, x + bw / 2, y + 22);
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = active ? '#eef5dc' : '#7a6a45';
    ctx.fillText(`key ${tool.key.toUpperCase()}`, x + bw / 2, y + 42);
    ctx.textAlign = 'left';
    x += bw + gap;
  }
  // End Day button.
  const ex = x + 20;
  ctx.fillStyle = '#4a7ec2';
  rrect(ctx, ex, y, 150, bh, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 End day', ex + 75, y + 24);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Space', ex + 75, y + 44);
  ctx.textAlign = 'left';
}

/** The message line at the very bottom. */
function drawMessage(ctx, world) {
  ctx.fillStyle = 'rgba(47, 93, 35, 0.9)';
  rrect(ctx, 16, 758, 1248, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(world.message, 640, 774);
  ctx.textAlign = 'left';
}

/** Floating +1 texts above beds. */
function drawFloats(ctx, world) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 16px system-ui, sans-serif';
  for (const f of world.floats) {
    ctx.globalAlpha = Math.max(0, 1 - f.age / 1.2);
    ctx.fillStyle = f.color;
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 3;
    ctx.strokeText(f.text, f.x, f.y - f.age * 40);
    ctx.fillText(f.text, f.x, f.y - f.age * 40);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** The watering can that follows the mouse when the can is the active tool. */
function drawCursorCan(ctx, world, mouse) {
  if (world.tool !== 'can' || mouse.x < 0) return;
  drawCan(ctx, mouse.x + 10, mouse.y - 6, 1.4);
  ctx.fillStyle = 'rgba(120, 190, 255, 0.8)';
  for (let d = 0; d < 3; d += 1) {
    ctx.beginPath();
    ctx.arc(mouse.x + 44 + d * 5, mouse.y + 12 + d * 8, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Paint one frame of the game. */
export function render(ctx, world, mouse, time) {
  drawSky(ctx, world, time);
  drawHeader(ctx, world);
  drawCalendar(ctx, world);
  for (let i = 0; i < world.plots.length; i += 1) drawPlot(ctx, world, i, time);
  drawGardener(ctx, world, time);
  drawPanel(ctx, world);
  drawToolbar(ctx, world, mouse);
  drawMessage(ctx, world);
  drawFloats(ctx, world);
  drawCursorCan(ctx, world, mouse);
  if (world.dayFlash > 0) {
    ctx.fillStyle = `rgba(255, 255, 220, ${world.dayFlash * 0.25})`;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}

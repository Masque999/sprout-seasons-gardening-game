// Sprout Seasons — all drawing. One canvas, everything painted in code:
// soil, plants at four growth stages, the watering can, the season calendar,
// the seed pouch and the harvest basket. No image files anywhere.
import { CROPS, SEASONS, cropById } from './crops.js';
import { COLS, ROWS, seasonOf, seasonDay, harvestValue, YEAR_GOAL } from './state.js';

export const W = 1280;
export const H = 720;

// Garden grid geometry.
export const BED_W = 148;
export const BED_H = 108;
export const BED_GAP = 8;
export const GRID_X = 32;
export const GRID_Y = 92;

// Right-hand panel.
export const PANEL_X = 984;
export const PANEL_W = 272;

// Bottom shop strip.
export const SHOP_Y = 560;
export const SHOP_H = 100;
export const CARD_W = 150;
export const CARD_H = 84;
export const CARD_GAP = 8;

export function bedRect(col, row) {
  return {
    x: GRID_X + col * (BED_W + BED_GAP),
    y: GRID_Y + row * (BED_H + BED_GAP),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAtPoint(x, y) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const r = bedRect(col, row);
      if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return { col, row };
    }
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stageOf(progress) {
  if (progress <= 0) return 0;
  if (progress < 0.35) return 1;
  if (progress < 0.8) return 2;
  if (progress < 1) return 3;
  return 4; // ripe
}

function stageName(progress) {
  return ['Seed', 'Sprout', 'Growing', 'Almost ripe', 'Ripe!'][stageOf(progress)];
}

function soilColor(moisture) {
  // Dry soil is pale tan; wet soil turns dark brown.
  const t = Math.max(0, Math.min(1, moisture));
  const r = Math.round(150 - 70 * t);
  const g = Math.round(110 - 50 * t);
  const b = Math.round(70 - 28 * t);
  return `rgb(${r},${g},${b})`;
}

function drawPlant(ctx, crop, progress, wilted, cx, cy, scale, time) {
  const stage = stageOf(progress);
  const bob = stage === 4 ? Math.sin(time / 300 + cx) * 2 : 0;
  ctx.save();
  ctx.translate(cx, cy + bob);
  ctx.scale(scale, scale);
  if (wilted) ctx.globalAlpha = 0.85;
  const leaf = wilted ? '#8a7a4a' : crop.leaf;
  const fruit = wilted ? '#a08a5a' : crop.fruit;
  if (stage === 0) {
    // Three seeds tucked in the soil.
    ctx.fillStyle = '#e8d8a8';
    for (const [dx, dy] of [[-14, 2], [0, -3], [14, 3]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 4, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Two baby leaves.
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -4);
    ctx.stroke();
    ctx.fillStyle = leaf;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 9, -6, 9, 4.5, s * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Stem with leaves, taller with the stage.
    const h = stage === 2 ? 26 : 40;
    const droop = wilted ? 0.5 : 0;
    ctx.strokeStyle = wilted ? '#7a6a3a' : '#3f7d33';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.quadraticCurveTo(droop * 14, -h / 2, droop * 10, -h);
    ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [sx, sy, rot] of [[-1, -h * 0.45, -0.6], [1, -h * 0.65, 0.6], [-1, -h * 0.85, -0.9]]) {
      ctx.beginPath();
      ctx.ellipse(sx * 11, sy, 12, 5, rot, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) drawFruit(ctx, crop, fruit, h, stage, time);
  }
  ctx.restore();
}

function drawFruit(ctx, crop, fruit, h, stage, time) {
  const big = stage === 4;
  ctx.fillStyle = fruit;
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  if (crop.fruitShape === 'berry') {
    for (const [dx, dy, r] of [[-12, -h - 2, 6], [10, -h - 8, 7], [0, -h - 16, 6]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, big ? r + 2 : r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (crop.fruitShape === 'pod') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 13, -h + 4, 5, big ? 13 : 10, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (crop.fruitShape === 'pepper') {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 10, -h + 2);
      ctx.quadraticCurveTo(s * 16, -h - 12, s * 8, -h - (big ? 24 : 19));
      ctx.quadraticCurveTo(s * 4, -h - 10, s * 10, -h + 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (crop.fruitShape === 'root') {
    // The root's shoulders poke out of the soil.
    ctx.beginPath();
    ctx.ellipse(0, 4, big ? 15 : 11, big ? 10 : 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-4, 1, 4, 2.5, -0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // pumpkin: a big ribbed round fruit.
    ctx.beginPath();
    ctx.ellipse(0, -6, big ? 24 : 18, big ? 19 : 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, -6, big ? 12 : 9, big ? 19 : 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -6, big ? 20 : 15, big ? 15 : 11, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#3f7d33';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(4, -30, 8, -30);
    ctx.stroke();
  }
  if (big) {
    // Ripe sparkle.
    const tw = 0.5 + 0.5 * Math.sin(time / 180);
    ctx.fillStyle = `rgba(255,255,180,${0.5 + 0.5 * tw})`;
    ctx.beginPath();
    ctx.arc(16, -h - 18, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // Spout.
  ctx.strokeStyle = '#7a7f8a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-30, -22);
  ctx.stroke();
  // Rose (sprinkler head).
  ctx.fillStyle = '#9aa0ab';
  ctx.beginPath();
  ctx.arc(-32, -24, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d636e';
  for (const [dx, dy] of [[-3, -2], [2, -3], [0, 2]]) {
    ctx.beginPath();
    ctx.arc(-32 + dx, -24 + dy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body.
  const g = ctx.createLinearGradient(0, -16, 0, 18);
  g.addColorStop(0, '#8ecae6');
  g.addColorStop(1, '#4a90b8');
  ctx.fillStyle = g;
  rr(ctx, -18, -16, 40, 34, 7);
  ctx.fill();
  ctx.strokeStyle = '#2f6b8a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Handle.
  ctx.strokeStyle = '#7a7f8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(24, 2, 12, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

// ---- the frame ----

export function render(ctx, g, time) {
  const state = g.state;
  const season = SEASONS[seasonOf(state.day)];
  drawSky(ctx, season, state.weather, time);
  drawTopBar(ctx, state, season, time);
  drawGarden(ctx, g, season, time);
  drawPanel(ctx, state, season);
  drawShop(ctx, g, time);
  drawParticles(ctx, g, time);
  drawTooltip(ctx, g);
  if (state.yearOver) drawYearOver(ctx, state);
  // The watering can rides on the cursor when it is the active tool.
  if (state.tool === 'can' && g.mouse.inside && !state.yearOver) {
    drawWateringCan(ctx, g.mouse.x, g.mouse.y - 6, -0.25);
  }
}

function drawSky(ctx, season, weather, time) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, season.sky);
  g.addColorStop(1, '#f7f3e2');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // Sun or cloud are shown in the top bar's weather text; the sky here stays
  // clean so the garden is the hero. Rain, snow and autumn leaves animate
  // over the garden itself.
  if (weather === 'rain') {
    ctx.strokeStyle = 'rgba(90,140,200,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 97 + time / 12) % (W + 40) - 20;
      const y = (i * 53 + time / 6) % (H + 40) - 20;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 5, y + 14);
      ctx.stroke();
    }
  }
  if (season.name === 'Winter') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 36; i++) {
      const x = (i * 113 + time / 30) % W;
      const y = (i * 71 + time / 22) % H;
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (season.name === 'Autumn') {
    ctx.fillStyle = 'rgba(224,123,57,0.55)';
    for (let i = 0; i < 12; i++) {
      const x = (i * 173 + time / 26) % W;
      const y = (i * 97 + time / 40) % 220;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(time / 900 + i);
      ctx.fillRect(-4, -2, 8, 4);
      ctx.restore();
    }
  }
  // Grass strip behind the beds.
  ctx.fillStyle = season.name === 'Winter' ? '#cfe0d8' : '#79b264';
  rr(ctx, 16, 76, 944, 484, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let i = 0; i < 24; i++) {
    const x = 30 + ((i * 211) % 900);
    const y = 84 + ((i * 137) % 460);
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTopBar(ctx, state, season, time) {
  ctx.fillStyle = 'rgba(44,36,23,0.92)';
  rr(ctx, 16, 12, 1248, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Sprout Seasons', 32, 40);
  // Coins.
  ctx.fillStyle = '#ffd94a';
  ctx.beginPath();
  ctx.arc(330, 38, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6d1f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('¢', 330, 39);
  ctx.fillStyle = '#fff6d8';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 350, 39);
  // Day / season / weather.
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6d8';
  ctx.font = '20px Georgia, serif';
  const weatherIcon = state.weather === 'rain' ? '🌧' : state.weather === 'cloudy' ? '⛅' : '☀️';
  ctx.fillText(
    `Year ${state.year} · Day ${state.day} of 28 · ${season.name} (day ${seasonDay(state.day)} of 7) ${weatherIcon} ${state.weather}`,
    760, 39,
  );
  // End Day button.
  ctx.fillStyle = '#5da83c';
  rr(ctx, 1050, 20, 130, 36, 9);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('End Day ⏎', 1115, 39);
  // Mute button.
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  rr(ctx, 1192, 20, 56, 36, 9);
  ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.font = '17px Georgia, serif';
  ctx.fillText(state.muted ? '🔇' : '♪', 1220, 39);
}

function drawGarden(ctx, g, season, time) {
  const state = g.state;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const bed = state.beds[row * COLS + col];
      const r = bedRect(col, row);
      const hovered = g.hover && g.hover.col === col && g.hover.row === row;
      ctx.fillStyle = soilColor(bed.moisture);
      rr(ctx, r.x, r.y, r.w, r.h, 12);
      ctx.fill();
      // Furrows.
      ctx.strokeStyle = 'rgba(0,0,0,0.16)';
      ctx.lineWidth = 3;
      for (let i = 1; i <= 3; i++) {
        const y = r.y + (r.h / 4) * i;
        ctx.beginPath();
        ctx.moveTo(r.x + 10, y);
        ctx.lineTo(r.x + r.w - 10, y);
        ctx.stroke();
      }
      // Moisture sheen on wet beds.
      if (bed.moisture > 0.6) {
        ctx.fillStyle = 'rgba(120,180,255,0.16)';
        rr(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 9);
        ctx.fill();
      }
      if (bed.crop) {
        const crop = cropById(bed.crop);
        drawPlant(ctx, crop, bed.progress, bed.wilted, r.x + r.w / 2, r.y + r.h - 22, 1, time);
        if (bed.progress >= 1) {
          ctx.fillStyle = 'rgba(255,217,74,0.9)';
          ctx.font = 'bold 13px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('RIPE — click to harvest', r.x + r.w / 2, r.y + 16);
        } else if (bed.wilted) {
          ctx.fillStyle = '#fff3c4';
          ctx.font = 'bold 12px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('WILTED — water me!', r.x + r.w / 2, r.y + 16);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.font = '13px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 + 4);
      }
      if (hovered) {
        ctx.strokeStyle = state.tool === 'can' ? '#4aa8e0' : '#ffd94a';
        ctx.lineWidth = 3;
        rr(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 13);
        ctx.stroke();
      }
    }
  }
}

function drawPanel(ctx, state, season) {
  ctx.fillStyle = 'rgba(255,251,238,0.96)';
  rr(ctx, PANEL_X, 76, PANEL_W, 484, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(44,36,23,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  let y = 100;
  ctx.fillStyle = '#2c2417';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🗓 Season Calendar', PANEL_X + 14, y);
  y += 12;
  // 28-day calendar: 4 season rows of 7 days.
  const cw = 34;
  const ch = 26;
  const gap = 2;
  for (let d = 1; d <= 28; d++) {
    const s = SEASONS[seasonOf(d)];
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = PANEL_X + 14 + col * (cw + gap);
    const yy = y + row * (ch + gap);
    ctx.fillStyle = d === state.day ? '#ffd94a' : s.color;
    rr(ctx, x, yy, cw, ch, 5);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#2c2417';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = d === state.day ? '#2c2417' : 'rgba(255,255,255,0.95)';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${d}`, x + cw / 2, yy + ch / 2 + 1);
  }
  y += 4 * (ch + gap) + 10;
  ctx.fillStyle = '#2c2417';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.name} · day ${seasonDay(state.day)} of 7`, PANEL_X + 14, y);
  y += 18;
  ctx.fillText(`Year goal: earn ${YEAR_GOAL} coins — ${state.earned} so far`, PANEL_X + 14, y);
  // Goal progress bar.
  y += 8;
  ctx.fillStyle = '#e5dcc0';
  rr(ctx, PANEL_X + 14, y, PANEL_W - 28, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#5da83c';
  rr(ctx, PANEL_X + 14, y, (PANEL_W - 28) * Math.min(1, state.earned / YEAR_GOAL), 10, 5);
  ctx.fill();
  y += 30;
  // Seed pouch.
  ctx.fillStyle = '#2c2417';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('🌰 Seed Pouch', PANEL_X + 14, y);
  y += 8;
  ctx.font = '13px Georgia, serif';
  for (const c of CROPS) {
    y += 18;
    const sel = state.selectedSeed === c.id;
    if (sel) {
      ctx.fillStyle = 'rgba(93,168,60,0.18)';
      rr(ctx, PANEL_X + 10, y - 13, PANEL_W - 20, 17, 4);
      ctx.fill();
    }
    ctx.fillStyle = c.leaf;
    ctx.beginPath();
    ctx.arc(PANEL_X + 20, y - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c2417';
    ctx.textAlign = 'left';
    ctx.fillText(`${c.name}`, PANEL_X + 30, y);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${state.seeds[c.id]}`, PANEL_X + PANEL_W - 16, y);
  }
  y += 16;
  // Harvest basket.
  ctx.fillStyle = '#2c2417';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🧺 Harvest Basket', PANEL_X + 14, y);
  y += 8;
  ctx.font = '13px Georgia, serif';
  let any = false;
  for (const c of CROPS) {
    if (state.harvest[c.id] > 0) {
      any = true;
      y += 18;
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.arc(PANEL_X + 20, y - 4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2c2417';
      ctx.textAlign = 'left';
      ctx.fillText(`${c.name}`, PANEL_X + 30, y);
      ctx.textAlign = 'right';
      ctx.fillText(`× ${state.harvest[c.id]}  (${c.sell * state.harvest[c.id]}¢)`, PANEL_X + PANEL_W - 16, y);
    }
  }
  if (!any) {
    y += 18;
    ctx.fillStyle = '#8a7a5a';
    ctx.textAlign = 'left';
    ctx.fillText('Nothing harvested yet.', PANEL_X + 14, y);
  }
  y += 26;
  const value = harvestValue(state);
  ctx.fillStyle = value > 0 ? '#2f7d1e' : '#b0a488';
  rr(ctx, PANEL_X + 14, y, PANEL_W - 28, 34, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(value > 0 ? `Sell harvest — ${value} coins` : 'Sell harvest', PANEL_X + PANEL_W / 2, y + 18);
  state._sellRect = { x: PANEL_X + 14, y, w: PANEL_W - 28, h: 34 };
}

function drawShop(ctx, g, time) {
  const state = g.state;
  ctx.fillStyle = 'rgba(44,36,23,0.92)';
  rr(ctx, 16, SHOP_Y, 1248, SHOP_H + 40, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Seed Shop — click a card to pick it, click its price to buy one  ·  Keys 1–6 pick · W watering can · H hand · Space end day · M mute', 32, SHOP_Y + 20);
  for (let i = 0; i < CROPS.length; i++) {
    const c = CROPS[i];
    const x = 32 + i * (CARD_W + CARD_GAP);
    const y = SHOP_Y + 30;
    const sel = state.selectedSeed === c.id;
    ctx.fillStyle = sel ? '#fff6d8' : '#f3ead2';
    rr(ctx, x, y, CARD_W, CARD_H, 10);
    ctx.fill();
    if (sel) {
      ctx.strokeStyle = '#ffd94a';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.fillStyle = c.leaf;
    ctx.beginPath();
    ctx.arc(x + 20, y + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2c2417';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1} · ${c.short}`, x + 34, y + 20);
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = '#6a5a3a';
    ctx.fillText(`${c.days}d · ${c.seasons.map((s) => SEASONS[s].name.slice(0, 3)).join('/')}`, x + 12, y + 42);
    ctx.fillText(`yields ${c.yield} · sells ${c.sell}¢`, x + 12, y + 58);
    ctx.fillStyle = '#2f7d1e';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(`Buy ${c.seedCost}¢  (have ${state.seeds[c.id]})`, x + 12, y + 76);
    state._shopRects = state._shopRects || {};
    state._shopRects[c.id] = { x, y, w: CARD_W, h: CARD_H };
  }
  // Message line, clear of the cards.
  ctx.fillStyle = '#fff6d8';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.message, 32, SHOP_Y + SHOP_H + 30);
  // Tool indicator.
  ctx.textAlign = 'right';
  const toolName = state.tool === 'can' ? '💧 Watering can in hand' : state.tool === 'hand' ? '✋ Hand — click ripe crops to harvest' : `🌰 Holding ${cropById(state.tool).name} seeds`;
  ctx.fillText(toolName, 1248, SHOP_Y + SHOP_H + 30);
}

function drawParticles(ctx, g, time) {
  for (const p of g.particles) {
    const t = p.life / p.maxLife;
    ctx.globalAlpha = Math.max(0, t);
    if (p.kind === 'drop') {
      ctx.fillStyle = '#5db4e6';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, 2.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = '#ffd94a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'float') {
      ctx.fillStyle = '#fff6d8';
      ctx.font = 'bold 16px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
    }
  }
  ctx.globalAlpha = 1;
}

function drawTooltip(ctx, g) {
  if (!g.hover || !g.mouse.inside || g.state.yearOver) return;
  const bed = g.state.beds[g.hover.row * COLS + g.hover.col];
  if (!bed.crop) return;
  const crop = cropById(bed.crop);
  const lines = [
    `${crop.name} — ${stageName(bed.progress)}`,
    `Growth ${Math.round(bed.progress * 100)}% · Soil ${Math.round(bed.moisture * 100)}% wet`,
    bed.wilted ? 'Wilted! Water it to revive.' : bed.progress >= 1 ? 'Ripe! Click to harvest.' : 'Needs water to grow.',
  ];
  const w = 250;
  const h = 62;
  let x = Math.min(g.mouse.x + 18, W - w - 8);
  let y = Math.min(g.mouse.y + 14, H - h - 8);
  ctx.fillStyle = 'rgba(44,36,23,0.94)';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(lines[0], x + 10, y + 18);
  ctx.font = '13px Georgia, serif';
  ctx.fillText(lines[1], x + 10, y + 36);
  ctx.fillText(lines[2], x + 10, y + 53);
}

function drawYearOver(ctx, state) {
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff8e0';
  rr(ctx, 340, 200, 600, 300, 16);
  ctx.fill();
  ctx.strokeStyle = '#5da83c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#2c2417';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.yearWon ? '🎉 A Bountiful Year!' : `Year ${state.year - 1} Complete`, 640, 260);
  ctx.font = '18px Georgia, serif';
  ctx.fillText(
    state.yearWon
      ? `You earned ${YEAR_GOAL}+ coins from your garden. The village feasts!`
      : `You earned ${state.earnedTotal} coins in total. The garden keeps growing…`,
    640, 310,
  );
  ctx.fillText(`Planted ${state.stats.planted} · Watered ${state.stats.watered} · Harvested ${state.stats.harvested}`, 640, 345);
  ctx.fillStyle = '#5da83c';
  rr(ctx, 540, 390, 200, 48, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Keep Gardening →', 640, 415);
  ctx.fillStyle = '#6a5a3a';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Year ' + state.year + ' begins in spring, with your coins and seeds kept.', 640, 465);
}

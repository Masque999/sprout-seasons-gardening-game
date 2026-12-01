// Sprout Seasons — mouse and keyboard. Hit-tests the canvas UI (beds, shop
// cards, buttons) and turns clicks into the state rules.
import { CROPS, cropById } from './crops.js';
import {
  plantSeed, waterBed, harvestBed, sellHarvest, buySeed, endDay, say,
} from './state.js';
import { bedAtPoint, bedRect, PANEL_X, PANEL_W, SHOP_Y, CARD_W, CARD_H, CARD_GAP } from './render.js';
import { sfx } from './audio.js';

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32((Math.random() * 1e9) | 0);

export function createInput(game, canvas) {
  const state = game.state;

  function burst(x, y, kind, n, text) {
    for (let i = 0; i < n; i++) {
      game.particles.push({
        kind,
        x: x + (rng() - 0.5) * 24,
        y: y + (rng() - 0.5) * 14,
        vx: (rng() - 0.5) * 30,
        vy: kind === 'drop' ? 60 + rng() * 60 : -20 - rng() * 40,
        life: 0.7,
        maxLife: 0.7,
        text: text || '',
      });
    }
  }

  function pos(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (canvas.width / r.width),
      y: (e.clientY - r.top) * (canvas.height / r.height),
    };
  }

  function inRect(p, r) {
    return r && p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
  }

  function clickBed(col, row) {
    const bed = state.beds[row * 6 + col];
    const r = bedRect(col, row);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    if (bed.crop && bed.progress >= 1) {
      const n = harvestBed(state, col, row);
      if (n > 0) {
        burst(cx, cy - 20, 'spark', 10);
        game.particles.push({
          kind: 'float', x: cx, y: cy - 30, vx: 0, vy: -30,
          life: 1, maxLife: 1, text: `+${n} 🌾`,
        });
        sfx.harvest(state.muted);
      }
      return;
    }
    if (state.tool === 'can') {
      if (waterBed(state, col, row)) {
        burst(cx, cy, 'drop', 12);
        sfx.water(state.muted);
      }
      return;
    }
    // Holding seeds: plant on an empty bed.
    if (!bed.crop) {
      if (plantSeed(state, col, row)) {
        burst(cx, cy, 'spark', 6);
        sfx.plant(state.muted);
      } else {
        sfx.error(state.muted);
      }
      return;
    }
    // Holding seeds over a planted bed: nothing to do, say why.
    say(state, `${cropById(bed.crop).name} is already growing here — water it with the can (W).`);
  }

  function clickShop(p) {
    for (const c of CROPS) {
      const r = state._shopRects?.[c.id];
      if (!inRect(p, r)) continue;
      // The price line at the card's bottom buys a seed; the rest selects.
      const buyZone = { x: r.x, y: r.y + CARD_H - 22, w: r.w, h: 22 };
      if (inRect(p, buyZone)) {
        if (buySeed(state, c.id)) sfx.coin(state.muted);
        else sfx.error(state.muted);
      } else {
        state.selectedSeed = c.id;
        state.tool = c.id;
        say(state, `${c.name} selected — click an empty bed to plant. ${c.blurb}`);
        sfx.click(state.muted);
      }
      return true;
    }
    return false;
  }

  function handleClick(p) {
    if (state.yearOver) {
      // The "Keep Gardening" button.
      if (p.x >= 540 && p.x <= 740 && p.y >= 390 && p.y <= 438) {
        state.yearOver = false;
        say(state, `Year ${state.year} begins — fresh spring beds, same coins and seeds.`);
        sfx.day(state.muted);
      }
      return;
    }
    // End Day button.
    if (p.x >= 1050 && p.x <= 1180 && p.y >= 20 && p.y <= 56) {
      endDay(state, rng);
      sfx.day(state.muted);
      return;
    }
    // Mute button.
    if (p.x >= 1192 && p.x <= 1248 && p.y >= 20 && p.y <= 56) {
      state.muted = !state.muted;
      say(state, state.muted ? 'Sound off.' : 'Sound on.');
      return;
    }
    // Sell harvest button.
    if (inRect(p, state._sellRect)) {
      if (sellHarvest(state) > 0) sfx.coin(state.muted);
      else sfx.error(state.muted);
      return;
    }
    if (clickShop(p)) return;
    const bed = bedAtPoint(p.x, p.y);
    if (bed) clickBed(bed.col, bed.row);
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = pos(e);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inside = true;
    game.hover = bedAtPoint(p.x, p.y);
    if (e.buttons & 1 && state.tool === 'can' && !state.yearOver) {
      const bed = game.hover;
      if (bed) {
        const b = state.beds[bed.row * 6 + bed.col];
        if (b.moisture < 0.99) {
          waterBed(state, bed.col, bed.row);
          const r = bedRect(bed.col, bed.row);
          burst(r.x + r.w / 2, r.y + r.h / 2, 'drop', 4);
        }
      }
    }
  });
  canvas.addEventListener('pointerleave', () => {
    game.mouse.inside = false;
    game.hover = null;
  });
  canvas.addEventListener('pointerdown', (e) => {
    const p = pos(e);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.mouse.inside = true;
    handleClick(p);
  });

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '6') {
      const c = CROPS[Number(k) - 1];
      state.selectedSeed = c.id;
      state.tool = c.id;
      say(state, `${c.name} selected — click an empty bed to plant. ${c.blurb}`);
      sfx.click(state.muted);
    } else if (k === 'w') {
      state.tool = 'can';
      say(state, 'Watering can in hand — click or drag over beds to water.');
      sfx.click(state.muted);
    } else if (k === 'h') {
      state.tool = 'hand';
      say(state, 'Hand tool — click ripe crops to harvest them.');
      sfx.click(state.muted);
    } else if (k === 'b') {
      if (buySeed(state, state.selectedSeed)) sfx.coin(state.muted);
      else sfx.error(state.muted);
    } else if (k === ' ' || k === 'enter') {
      e.preventDefault();
      if (state.yearOver) {
        state.yearOver = false;
        say(state, `Year ${state.year} begins — fresh spring beds, same coins and seeds.`);
      } else {
        endDay(state, rng);
      }
      sfx.day(state.muted);
    } else if (k === 'm') {
      state.muted = !state.muted;
      say(state, state.muted ? 'Sound off.' : 'Sound on.');
    }
  });
}

// Sprout Seasons — bootstrap and game loop.
// A tiny gardening game: plant seeds, water the beds with the can, harvest
// ripe crops, sell them, and chase the year's coin goal through four seasons.
// Keyboard and mouse, desktop Chrome, no network requests, no libraries.
import { newGame } from './state.js';
import { render, W, H } from './render.js';
import { createInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const game = {
  state: newGame(),
  mouse: { x: W / 2, y: H / 2, inside: false },
  hover: null,
  particles: [],
};

// A screenshot preset (?shot=cover etc.) loads a fixed garden before the
// first frame; ordinary play starts on day 1 with an empty garden.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  const ok = applyShot(game.state, shot);
  if (ok) {
    // Put the mouse where a player would hold the can, so the cover shows
    // the watering can in hand over the beds.
    game.mouse.x = 620;
    game.mouse.y = 300;
    game.mouse.inside = true;
    game.hover = { col: 3, row: 1 };
  }
}

createInput(game, canvas);

let last = performance.now();
let lastStatus = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  // Particles age and drift.
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) game.particles.splice(i, 1);
  }
  game.state.messageAge += dt;
  ctx.clearRect(0, 0, W, H);
  render(ctx, game, now);
  // Screen-reader status, updated only when it changes.
  const s = game.state;
  const text = `${s.message} Day ${s.day}, ${s.coins} coins.`;
  if (text !== lastStatus) {
    statusEl.textContent = text;
    lastStatus = text;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: the play-test driver reads state and pokes the game through
// this handle. It changes nothing about how the game plays.
window.__garden = game;
window.__gardenReady = true;

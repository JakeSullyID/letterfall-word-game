// LETTERFALL — drawing the board.
//
// The look is a letterpress game played under a dusk sky: a deep
// plum-violet sky with stars and a crescent moon, a warm amber horizon,
// rooftop silhouettes with lit windows, embossed cream letter tiles, and
// a woven wooden basket for the catcher. The HUD and the screens live in
// hud.js; this file only paints the scene and the moving pieces. The sky
// is drawn from fixed numbers and a seeded star field, so every run
// paints the same board — the screenshots stay reproducible.

import { BOARD_HEIGHT, BOARD_WIDTH, CATCHER_Y, FLOOR_Y, TILE_SIZE } from './config.js';
import { makeRandom } from './random.js';

/** The paper and ink of the letterpress look, kept for the tiles. */
export const PAPER = '#f7f0dd';
export const INK = '#2b2620';
export const RED = '#c0392b';
export const WOOD = '#8a5a2b';
export const WOOD_DARK = '#6e451f';
export const GREEN = '#2e7d32';
export const CREAM_TILE = '#fff8e6';

/** The dusk palette: cream text and gold on a plum-violet night. */
export const CREAM = '#fff3d6';
export const GOLD = '#e8a83c';
export const GOLD_LIGHT = '#f5c04a';
export const PLUM = '#1e1436';
export const PLUM_PANEL = 'rgba(30, 20, 52, 0.96)';
export const AMBER = '#e8722a';

/** The star field, fixed once from a seed so it never moves between runs. */
const STARS = (() => {
  const random = makeRandom(20261204);
  const stars = [];
  for (let i = 0; i < 80; i++) {
    stars.push({
      x: random() * BOARD_WIDTH,
      y: random() * 420,
      r: 0.6 + random() * 1.1,
      a: 0.3 + random() * 0.6,
    });
  }
  for (let i = 0; i < 6; i++) {
    stars.push({
      x: 60 + random() * (BOARD_WIDTH - 120),
      y: 20 + random() * 300,
      r: 2.0 + random() * 0.6,
      a: 0.9,
      bright: true,
    });
  }
  return stars;
})();

/** The height of a rooftop ridge at `x`: two sines, fixed for all runs. */
function ridgeY(base, a1, f1, p1, a2, f2, p2, x) {
  return base - a1 * Math.sin(x * f1 + p1) - a2 * Math.sin(x * f2 + p2);
}

/** The lit windows on the near rooftops, fixed positions. */
const WINDOWS = [
  [120, 6], [260, 10], [430, 5], [560, 12],
  [700, 7], [860, 10], [1010, 6], [1150, 11],
];

/** Paint the dusk sky: gradient, stars, moon, rooftops, lit windows. */
export function drawPaper(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, BOARD_HEIGHT);
  sky.addColorStop(0, '#1b1233');
  sky.addColorStop(0.45, '#3a2156');
  sky.addColorStop(0.72, '#7a3f4e');
  sky.addColorStop(1, '#d98a3d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);

  for (const star of STARS) {
    ctx.globalAlpha = star.a;
    ctx.fillStyle = CREAM;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
    if (star.bright) {
      ctx.strokeStyle = CREAM;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(star.x - 6, star.y);
      ctx.lineTo(star.x + 6, star.y);
      ctx.moveTo(star.x, star.y - 6);
      ctx.lineTo(star.x, star.y + 6);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;

  // A full gold moon with a halo, top right, clear of score and hearts.
  // A full disc, not a crescent: a cut-out crescent would need the exact
  // sky colour at this height, and the gradient never matches it cleanly.
  ctx.save();
  const halo = ctx.createRadialGradient(1160, 108, 8, 1160, 108, 58);
  halo.addColorStop(0, 'rgba(245, 192, 74, 0.35)');
  halo.addColorStop(1, 'rgba(245, 192, 74, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(1160, 108, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = GOLD_LIGHT;
  ctx.beginPath();
  ctx.arc(1160, 108, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(232, 168, 60, 0.5)';
  ctx.beginPath();
  ctx.arc(1152, 100, 5, 0, Math.PI * 2);
  ctx.arc(1168, 116, 4, 0, Math.PI * 2);
  ctx.arc(1166, 98, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The far rooftops, then the near ones with their lit windows.
  drawRidge(ctx, 610, 45, 0.006, 1.2, 18, 0.013, 0.4, '#2c1c48');
  drawRidge(ctx, 655, 35, 0.005, 2.6, 14, 0.011, 1.0, '#221638');
  ctx.fillStyle = GOLD_LIGHT;
  for (const [x, dy] of WINDOWS) {
    const y = ridgeY(655, 35, 0.005, 2.6, 14, 0.011, 1.0, x) + dy;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(x, y, 4, 5);
  }
  ctx.globalAlpha = 1;
}

/** One rooftop ridge, a filled sine curve down to the floor. */
function drawRidge(ctx, base, a1, f1, p1, a2, f2, p2, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, BOARD_HEIGHT);
  ctx.lineTo(0, ridgeY(base, a1, f1, p1, a2, f2, p2, 0));
  for (let x = 16; x <= BOARD_WIDTH; x += 16) {
    ctx.lineTo(x, ridgeY(base, a1, f1, p1, a2, f2, p2, x));
  }
  ctx.lineTo(BOARD_WIDTH, BOARD_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

/** Paint the floor: a dark ledge under a glowing red line. */
export function drawFloor(ctx) {
  ctx.fillStyle = '#150e26';
  ctx.fillRect(0, FLOOR_Y, BOARD_WIDTH, BOARD_HEIGHT - FLOOR_Y);
  ctx.save();
  ctx.strokeStyle = RED;
  ctx.lineWidth = 3;
  ctx.shadowColor = RED;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(BOARD_WIDTH, FLOOR_Y);
  ctx.stroke();
  ctx.restore();
}

/** Paint one falling letter tile, embossed like a letterpress block. */
export function drawLetterTile(ctx, letter, glow) {
  const x = letter.x;
  const y = letter.y;
  ctx.save();
  ctx.shadowColor = glow ? GREEN : 'rgba(10, 6, 24, 0.45)';
  ctx.shadowBlur = glow ? 18 : 6;
  ctx.shadowOffsetY = glow ? 0 : 3;
  const face = ctx.createLinearGradient(x, y, x, y + TILE_SIZE);
  face.addColorStop(0, '#fffdf4');
  face.addColorStop(1, '#f0e2bd');
  ctx.fillStyle = face;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, TILE_SIZE, TILE_SIZE, 8);
  ctx.fill();
  ctx.stroke();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  // A top highlight, so the block reads as raised type.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.fillRect(x + 5, y + 2, TILE_SIZE - 10, 3);
  ctx.fillStyle = INK;
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter.letter, x + TILE_SIZE / 2, y + TILE_SIZE / 2 + 2);
  ctx.restore();
}

/** Paint every live falling letter. */
export function drawLetters(ctx, letters) {
  for (const letter of letters) drawLetterTile(ctx, letter, false);
}

/** Paint the catcher as a woven basket with a rim and a warm glow. */
export function drawCatcher(ctx, catcher) {
  const x = catcher.x;
  const y = catcher.y;
  const halfTop = 70;
  const halfBottom = 57;
  const halfHeight = 15;

  // A soft amber glow under the basket, so it reads as an object.
  ctx.save();
  ctx.translate(x, y + 24);
  ctx.scale(1, 0.32);
  const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 72);
  glow.addColorStop(0, 'rgba(232, 168, 60, 0.30)');
  glow.addColorStop(1, 'rgba(232, 168, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // The basket body: a trapezoid, wider at the top.
  const body = ctx.createLinearGradient(x, y - halfHeight, x, y + halfHeight);
  body.addColorStop(0, '#a9713a');
  body.addColorStop(1, '#7a4a20');
  ctx.fillStyle = body;
  ctx.strokeStyle = 'rgba(43, 26, 12, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - halfTop, y - halfHeight);
  ctx.lineTo(x + halfTop, y - halfHeight);
  ctx.lineTo(x + halfBottom, y + halfHeight);
  ctx.lineTo(x - halfBottom, y + halfHeight);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // The weave: two horizontal strands and four vertical ones.
  ctx.strokeStyle = 'rgba(60, 32, 10, 0.5)';
  ctx.lineWidth = 2;
  for (const dy of [-4, 6]) {
    ctx.beginPath();
    ctx.moveTo(x - halfTop + 6, y + dy);
    ctx.lineTo(x + halfTop - 6, y + dy);
    ctx.stroke();
  }
  for (const fx of [-0.6, -0.2, 0.2, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(x + fx * halfTop, y - halfHeight + 3);
    ctx.lineTo(x + fx * halfBottom, y + halfHeight - 3);
    ctx.stroke();
  }

  // The rim, with a light top edge.
  ctx.fillStyle = '#c98f4e';
  roundRect(ctx, x - halfTop - 2, y - halfHeight - 4, halfTop * 2 + 4, 10, 5);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 240, 200, 0.6)';
  ctx.fillRect(x - halfTop + 4, y - halfHeight - 3, halfTop * 2 - 8, 2);

  ctx.fillStyle = CREAM;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('CATCH', x, y + halfHeight + 18);
}

/** One spark from a catch, a shatter, or a celebration. */
export function makeParticle(x, y, colour, speed) {
  const angle = Math.random() * Math.PI * 2;
  return {
    x, y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 60,
    life: 0.7,
    maxLife: 0.7,
    colour,
    size: 3 + Math.random() * 4,
  };
}

/** Advance the particles by `dt` seconds and drop the dead ones. */
export function updateParticles(particles, dt) {
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 320 * dt;
    p.life -= dt;
  }
  return particles.filter((p) => p.life > 0);
}

/** Paint the live particles. */
export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.colour;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** A burst of particles at a point, in one colour. */
export function burst(particles, x, y, colour, count, speed) {
  for (let i = 0; i < count; i++) {
    particles.push(makeParticle(x, y, colour, speed));
  }
  return particles;
}

/** A rounded rectangle path, for tiles and panels. */
export function roundRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

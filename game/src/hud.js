// LETTERFALL — the HUD and the screens.
//
// Everything the player reads: the target word and its clue, the hearts,
// the score, the combo flame, the round timer and the progress — plus the
// three screens (how-to-play poster, word complete, game over with a
// rank and a medal). The board sits under a dusk sky now, so the HUD is
// cream and gold on dark plum, with the word tiles still cream so they
// pop. All text is drawn large and plain so it stays readable when a
// screenshot is shrunk to a contact sheet.

import { BOARD_HEIGHT, BOARD_WIDTH, TOTAL_ROUNDS } from './config.js';
import {
  AMBER,
  CREAM,
  GOLD,
  GOLD_LIGHT,
  GREEN,
  INK,
  PLUM_PANEL,
  RED,
  roundRect,
} from './render.js';

/** The whole top bar: round, score, hearts, timer, word and clue. */
export function drawHud(ctx, game) {
  drawTopBar(ctx, game);
  drawTargetWord(ctx, game.slots, game.nextLetter, BOARD_WIDTH / 2, 52, game.slotGlow);
  drawClue(ctx, game.clue, BOARD_WIDTH / 2, 128);
  drawTimerBar(ctx, game.timeLeft, game.timeTotal, 340, 146, 600);
  drawCombo(ctx, game.combo, 24, BOARD_HEIGHT - 24);
  drawHint(ctx, BOARD_WIDTH - 24, BOARD_HEIGHT - 24);
}

/** Round, score and hearts along the top edge, in cream on the night. */
function drawTopBar(ctx, game) {
  ctx.fillStyle = CREAM;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`ROUND ${game.round} / ${TOTAL_ROUNDS}`, 24, 34);
  ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${game.score}`, BOARD_WIDTH - 24, 34);
  drawHearts(ctx, game.hearts, BOARD_WIDTH - 24, 58);
}

/** Three hearts, filled for the ones left, hollow for the ones lost. */
function drawHearts(ctx, hearts, rightX, y) {
  ctx.font = '26px Georgia, serif';
  ctx.textAlign = 'right';
  let line = '';
  for (let i = 0; i < 3; i++) line += i < hearts ? '♥' : '♡';
  ctx.fillStyle = RED;
  ctx.fillText(line, rightX, y);
}

/**
 * The target word as letter tiles; the next slot is ringed in red, and
 * the slot whose letter just landed glows gold for a beat (`glowIndex`).
 */
function drawTargetWord(ctx, slots, nextLetter, centreX, y, glowIndex) {
  const size = 56;
  const gap = 10;
  const total = slots.length * size + (slots.length - 1) * gap;
  let x = centreX - total / 2;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  slots.forEach((slot, index) => {
    ctx.save();
    if (index === glowIndex) {
      ctx.shadowColor = GOLD;
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = slot.filled ? GREEN : '#fff8e6';
    ctx.strokeStyle = slot.filled ? GREEN : INK;
    ctx.lineWidth = 2;
    if (index === glowIndex) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 3;
    } else if (slot.letter === nextLetter && !slot.filled) {
      ctx.strokeStyle = RED;
      ctx.lineWidth = 4;
    }
    roundRect(ctx, x, y, size, size, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (slot.filled) {
      ctx.fillStyle = '#fff8e6';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(slot.letter, x + size / 2, y + size / 2 + 2);
    } else {
      ctx.fillStyle = 'rgba(43, 38, 32, 0.35)';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText('·', x + size / 2, y + size / 2 + 2);
    }
    x += size + gap;
  });
}

/** The clue under the word, in cream italic serif. */
function drawClue(ctx, clue, centreX, y) {
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 21px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(`“${clue}”`, centreX, y);
}

/**
 * The round timer: a pill track that drains green → gold → red, with a
 * glowing tip at the waterline and the seconds left in cream beside it.
 */
function drawTimerBar(ctx, secondsLeft, total, x, y, width) {
  const fraction = Math.max(0, Math.min(1, secondsLeft / total));
  ctx.fillStyle = 'rgba(255, 243, 214, 0.22)';
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.5)';
  ctx.lineWidth = 1;
  roundRect(ctx, x, y, width, 10, 5);
  ctx.fill();
  ctx.stroke();
  if (fraction > 0) {
    // The gradient runs red (left) → gold → green (right), so the fill
    // that is left when the clock is low is the red end, and a full
    // clock is green to its tip. (The first version had it backwards:
    // a full clock showed a red tip.)
    const fill = ctx.createLinearGradient(x, y, x + width, y);
    fill.addColorStop(0, RED);
    fill.addColorStop(0.45, GOLD);
    fill.addColorStop(1, '#4caf50');
    ctx.fillStyle = fill;
    roundRect(ctx, x, y, Math.max(10, width * fraction), 10, 5);
    ctx.fill();
    const tipX = x + width * fraction;
    const tipColour = fraction < 0.25 ? RED : fraction < 0.55 ? GOLD_LIGHT : '#4caf50';
    ctx.save();
    ctx.shadowColor = tipColour;
    ctx.shadowBlur = 10;
    ctx.fillStyle = tipColour;
    ctx.beginPath();
    ctx.arc(tipX, y + 5, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${Math.ceil(secondsLeft)}s`, x + width + 10, y + 10);
}

/** A little flame, the combo's emblem: it grows as the combo grows. */
function drawFlame(ctx, cx, cy, size, lit) {
  ctx.save();
  ctx.translate(cx, cy);
  if (lit) {
    ctx.shadowColor = GOLD;
    ctx.shadowBlur = 12;
  }
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.bezierCurveTo(size * 0.7, -size * 0.2, size * 0.55, size * 0.6, 0, size * 0.7);
  ctx.bezierCurveTo(-size * 0.55, size * 0.6, -size * 0.7, -size * 0.2, 0, -size);
  ctx.fillStyle = lit ? AMBER : 'rgba(255, 243, 214, 0.35)';
  ctx.fill();
  ctx.shadowBlur = 0;
  if (lit) {
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.35, -size * 0.1, size * 0.3, size * 0.35, 0, size * 0.4);
    ctx.bezierCurveTo(-size * 0.3, size * 0.35, -size * 0.35, -size * 0.1, 0, -size * 0.45);
    ctx.fillStyle = GOLD_LIGHT;
    ctx.fill();
  }
  ctx.restore();
}

/** The combo meter at the bottom left: a flame and the count in gold. */
function drawCombo(ctx, combo, x, y) {
  const lit = combo >= 2;
  const size = lit ? 11 + Math.min(combo, 8) * 1.5 : 10;
  drawFlame(ctx, x + 14, y - 6, size, lit);
  ctx.fillStyle = lit ? GOLD_LIGHT : 'rgba(255, 243, 214, 0.6)';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(lit ? `COMBO ×${combo}` : 'COMBO —', x + 36, y);
}

/** The controls hint at the bottom right. */
function drawHint(ctx, rightX, y) {
  ctx.fillStyle = 'rgba(255, 243, 214, 0.65)';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('← → or mouse to move · P pause · M mute', rightX, y);
}

/** A centred night card with a gold border, for the screens. */
function panel(ctx, x, y, width, height) {
  ctx.fillStyle = PLUM_PANEL;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.save();
  ctx.shadowColor = 'rgba(10, 6, 24, 0.6)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 8;
  roundRect(ctx, x, y, width, height, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255, 243, 214, 0.25)';
  ctx.lineWidth = 1;
  roundRect(ctx, x + 7, y + 7, width - 14, height - 14, 11);
  ctx.stroke();
}

/** A gold pill button, the one clear thing to press on a screen. */
function goldButton(ctx, cx, y, width, height, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(232, 168, 60, 0.5)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = GOLD;
  roundRect(ctx, cx - width / 2, y, width, height, height / 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2b1a10';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, y + height / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

/**
 * The how-to-play screen (also the cover), laid out like a poster: a
 * big red title, a gold rule, numbered steps in red rings, and a gold
 * button to start. The board keeps falling behind the panel, so the
 * cover shows the rules AND the game at once.
 */
export function drawTitleScreen(ctx, game) {
  // The panel sits low on purpose: the target word, its clue and the
  // timer stay visible above it, so the cover shows the rules AND the
  // game board at once.
  const w = 760;
  const h = 420;
  const x = (BOARD_WIDTH - w) / 2;
  const y = 170;
  panel(ctx, x, y, w, h);
  ctx.fillStyle = RED;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LETTERFALL', BOARD_WIDTH / 2, y + 68);
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText('Spell it before it falls.', BOARD_WIDTH / 2, y + 104);
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(BOARD_WIDTH / 2 - 100, y + 124);
  ctx.lineTo(BOARD_WIDTH / 2 + 100, y + 124);
  ctx.stroke();
  const steps = [
    'Read the clue at the top and work out the word.',
    'Slide the tray with ← → or the mouse.',
    'Catch the letters IN ORDER. A wrong letter costs a heart.',
    'A needed letter that hits the floor falls again.',
  ];
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'left';
  let lineY = y + 168;
  steps.forEach((step, i) => {
    ctx.fillStyle = RED;
    ctx.beginPath();
    ctx.arc(x + 62, lineY - 7, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), x + 62, lineY - 1);
    ctx.fillStyle = CREAM;
    ctx.font = '20px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(step, x + 86, lineY);
    lineY += 36;
  });
  goldButton(ctx, BOARD_WIDTH / 2, y + 306, 460, 46, 'PRESS SPACE OR CLICK TO START');
  ctx.fillStyle = 'rgba(255, 243, 214, 0.7)';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('5 rounds · words grow 4 → 8 letters · 3 hearts · P pause · M mute', BOARD_WIDTH / 2, y + 384);
}

/** The "WORD COMPLETE!" fanfare between rounds. */
export function drawRoundEnd(ctx, game) {
  ctx.save();
  ctx.globalAlpha = 0.62;
  ctx.fillStyle = '#140e26';
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
  ctx.restore();
  ctx.save();
  ctx.shadowColor = GOLD;
  ctx.shadowBlur = 24;
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = 'bold 58px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WORD COMPLETE!', BOARD_WIDTH / 2, 250);
  ctx.restore();
  // The finished word as a row of glowing green tiles.
  const size = 46;
  const gap = 8;
  const total = game.word.length * size + (game.word.length - 1) * gap;
  let x = BOARD_WIDTH / 2 - total / 2;
  ctx.save();
  ctx.shadowColor = GREEN;
  ctx.shadowBlur = 12;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const letter of game.word) {
    ctx.fillStyle = GREEN;
    roundRect(ctx, x, 292, size, size, 8);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(letter, x + size / 2, 292 + size / 2 + 1);
    x += size + gap;
  }
  ctx.restore();
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = CREAM;
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText(`“${game.clue}”`, BOARD_WIDTH / 2, 378);
  ctx.fillStyle = GOLD_LIGHT;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(`+${game.lastWordPoints} points`, BOARD_WIDTH / 2, 428);
  ctx.fillStyle = CREAM;
  ctx.font = '22px Georgia, serif';
  if (game.round < TOTAL_ROUNDS) {
    ctx.fillText(`Next: ROUND ${game.round + 1} — ${game.nextWordLength} letters, faster rain`, BOARD_WIDTH / 2, 478);
  }
}

/**
 * The rank a game earns: a gold WORD MASTER for a clean win, silver and
 * bronze below it, and a plain "keep practicing" for a loss.
 */
function rankOf(game) {
  const caught = game.correctCatches + game.wrongCatches;
  const accuracy = caught === 0 ? 1 : game.correctCatches / caught;
  if (!game.won) {
    return { name: 'KEEP PRACTICING', colour: 'rgba(255, 243, 214, 0.75)', medal: null };
  }
  if (accuracy >= 0.9) return { name: 'WORD MASTER', colour: GOLD_LIGHT, medal: 'gold' };
  if (accuracy >= 0.8) return { name: 'LEXICON ACE', colour: '#dfe3ea', medal: 'silver' };
  return { name: 'LETTER SMITH', colour: '#e0a370', medal: 'bronze' };
}

/** A medal medallion: a metallic disc with a star, or a dim heart. */
function drawMedal(ctx, cx, cy, medal) {
  const stops = {
    gold: ['#fbe08a', '#c9962e'],
    silver: ['#f2f3f7', '#9a9aa5'],
    bronze: ['#f0b184', '#9c5f2e'],
  };
  ctx.save();
  if (medal) {
    const [hi, lo] = stops[medal];
    const disc = ctx.createRadialGradient(cx - 8, cy - 8, 2, cx, cy, 24);
    disc.addColorStop(0, hi);
    disc.addColorStop(1, lo);
    ctx.shadowColor = hi;
    ctx.shadowBlur = 14;
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 243, 214, 0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#2b2620';
    ctx.font = '26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★', cx, cy + 1);
  } else {
    ctx.strokeStyle = 'rgba(255, 243, 214, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 23, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(192, 57, 43, 0.7)';
    ctx.font = '24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♥', cx, cy + 1);
  }
  ctx.restore();
  ctx.textBaseline = 'alphabetic';
}

/** The end screen: win or lose, with the final numbers and the rank. */
export function drawGameOver(ctx, game) {
  const w = 780;
  const h = 480;
  const x = (BOARD_WIDTH - w) / 2;
  const y = 110;
  panel(ctx, x, y, w, h);
  const rank = rankOf(game);
  ctx.textAlign = 'center';
  ctx.fillStyle = game.won ? GOLD_LIGHT : RED;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(game.won ? 'YOU SPELLED THEM ALL!' : 'OUT OF HEARTS', BOARD_WIDTH / 2, y + 66);
  drawMedal(ctx, BOARD_WIDTH / 2, y + 118, rank.medal);
  ctx.fillStyle = rank.colour;
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(rank.name, BOARD_WIDTH / 2, y + 172);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText(`FINAL SCORE  ${game.score}`, BOARD_WIDTH / 2, y + 220);
  const caught = game.correctCatches + game.wrongCatches;
  const accuracy = caught === 0 ? 100 : Math.round((game.correctCatches / caught) * 100);
  const rows = [
    `Words solved  ${game.wordsSolved} / ${TOTAL_ROUNDS}`,
    `Accuracy  ${accuracy}%  (${game.correctCatches} right, ${game.wrongCatches} wrong)`,
    `Best word  ${game.bestWord}`,
    `Longest combo  ×${game.bestCombo}`,
  ];
  ctx.font = '22px Georgia, serif';
  let rowY = y + 264;
  for (const row of rows) {
    ctx.fillText(row, BOARD_WIDTH / 2, rowY);
    rowY += 38;
  }
  goldButton(ctx, BOARD_WIDTH / 2, y + 404, 400, 46, 'PRESS SPACE TO PLAY AGAIN');
}

/** A dim overlay that says the game is paused. */
export function drawPaused(ctx) {
  ctx.save();
  ctx.globalAlpha = 0.78;
  ctx.fillStyle = '#140e26';
  ctx.fillRect(0, 0, BOARD_WIDTH, BOARD_HEIGHT);
  ctx.restore();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 56px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 - 10);
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Press P to keep playing', BOARD_WIDTH / 2, BOARD_HEIGHT / 2 + 34);
}

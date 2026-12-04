// LETTERFALL — the game loop and the state machine.
//
// States: title (how-to-play) → playing → roundEnd (word complete) →
// playing … → gameOver (won or out of hearts). One frame is: read the
// input, advance the rain and the timer, judge the catches, then paint
// the board, the HUD and the screen for the state. Shot mode
// (?shot=1..4) builds one frozen state per screenshot so the renders
// are real and reproducible.

import {
  BOARD_HEIGHT,
  BOARD_WIDTH,
  FANFARE_SECONDS,
  FLOOR_Y,
  POINTS_PER_COMBO,
  POINTS_PER_HEART_LEFT,
  POINTS_PER_LETTER,
  POINTS_PER_ROUND,
  POINTS_PER_SECOND_LEFT,
  POINTS_PER_WORD,
  ACCURACY_BONUS_HIGH,
  ACCURACY_BONUS_MID,
  ACCURACY_HIGH,
  ACCURACY_MID,
  ROUND_TIME,
  START_HEARTS,
  TOTAL_ROUNDS,
} from './config.js';
import { makeRandom, randomSeed } from './random.js';
import { ROUND_LENGTHS, pickWord } from './words.js';
import { LetterRain } from './letters.js';
import {
  Catcher,
  fillNextSlot,
  judgeCatch,
  makeSlots,
  nextNeededLetter,
  wordComplete,
} from './catcher.js';
import { SoundBank } from './audio.js';
import {
  burst,
  drawCatcher,
  drawFloor,
  drawLetters,
  drawPaper,
  drawParticles,
  updateParticles,
} from './render.js';
import {
  drawGameOver,
  drawHud,
  drawPaused,
  drawRoundEnd,
  drawTitleScreen,
} from './hud.js';
import { GREEN, RED } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = BOARD_WIDTH;
canvas.height = BOARD_HEIGHT;

/** The whole game in one object, so a shot can build it by hand. */
function freshGame(seed) {
  return {
    phase: 'title',
    round: 1,
    word: '',
    clue: '',
    slots: [],
    rain: null,
    catcher: new Catcher(),
    particles: [],
    score: 0,
    hearts: START_HEARTS,
    combo: 0,
    bestCombo: 0,
    correctCatches: 0,
    wrongCatches: 0,
    timeLeft: ROUND_TIME[0],
    timeTotal: ROUND_TIME[0],
    wordsSolved: 0,
    bestWord: '',
    lastWordPoints: 0,
    nextWordLength: ROUND_LENGTHS[1],
    slotGlow: -1,
    glowTimer: 0,
    won: false,
    paused: false,
    frozen: false,
    fanfareTimer: 0,
    random: makeRandom(seed),
    sounds: new SoundBank(),
  };
}

let game = freshGame(randomSeed());

/** The letter the word still needs, for the rain to spawn. */
function nextLetter() {
  return nextNeededLetter(game.slots);
}

/** Begin a round: pick its word, lay out its slots, start its rain. */
function startRound(round) {
  game.round = round;
  const picked = pickWord(round, game.random);
  game.word = picked.word;
  game.clue = picked.clue;
  game.slots = makeSlots(game.word);
  game.rain = new LetterRain(round, game.random, nextLetter);
  game.timeTotal = ROUND_TIME[round - 1];
  game.timeLeft = game.timeTotal;
  game.nextWordLength = ROUND_LENGTHS[round] ?? 0;
  game.phase = 'playing';
}

/** Begin a whole game from the title screen. */
function startGame() {
  const seed = randomSeed();
  const sounds = game.sounds;
  game = freshGame(seed);
  game.sounds = sounds;
  startRound(1);
}

/** The share of a game's catches that were correct, 0..1. */
function accuracyOf(g) {
  const total = g.correctCatches + g.wrongCatches;
  return total === 0 ? 1 : g.correctCatches / total;
}

/** Add the end-of-game bonuses once, when the game ends. */
function finishGame(won) {
  game.won = won;
  game.phase = 'gameOver';
  game.score += game.hearts * POINTS_PER_HEART_LEFT;
  const accuracy = accuracyOf(game);
  if (accuracy >= ACCURACY_HIGH) game.score += ACCURACY_BONUS_HIGH;
  else if (accuracy >= ACCURACY_MID) game.score += ACCURACY_BONUS_MID;
  if (won) game.sounds.victory();
  else game.sounds.defeat();
}

/** One correct catch: fill the slot, pay the points, grow the combo. */
function onCorrectCatch(letter) {
  const fillIndex = game.slots.findIndex((slot) => !slot.filled);
  fillNextSlot(game.slots, letter);
  game.slotGlow = fillIndex;
  game.glowTimer = 0.6;
  game.combo += 1;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  game.correctCatches += 1;
  game.score += POINTS_PER_LETTER + game.combo * POINTS_PER_COMBO;
  game.sounds.pop();
  burst(game.particles, game.catcher.x, game.catcher.y - 20, GREEN, 14, 260);
  if (wordComplete(game.slots)) {
    const wordPoints = POINTS_PER_WORD + game.round * POINTS_PER_ROUND
      + Math.ceil(game.timeLeft) * POINTS_PER_SECOND_LEFT;
    game.score += wordPoints;
    game.lastWordPoints = wordPoints;
    game.wordsSolved += 1;
    if (game.bestWord.length < game.word.length) game.bestWord = game.word;
    game.sounds.fanfare();
    burst(game.particles, BOARD_WIDTH / 2, 300, GREEN, 60, 420);
    burst(game.particles, BOARD_WIDTH / 2, 300, RED, 40, 340);
    game.phase = 'roundEnd';
    game.fanfareTimer = FANFARE_SECONDS;
  }
}

/** One wrong catch: lose a heart, break the combo, shatter the letter. */
function onWrongCatch(letter) {
  game.hearts -= 1;
  game.combo = 0;
  game.wrongCatches += 1;
  game.sounds.buzz();
  burst(game.particles, game.catcher.x, game.catcher.y - 20, RED, 16, 300);
  if (game.hearts <= 0) finishGame(false);
}

/** The round's clock ran out: lose a heart, the clock resets, word stays. */
function onTimeout() {
  game.hearts -= 1;
  game.combo = 0;
  game.sounds.buzz();
  if (game.hearts <= 0) {
    finishGame(false);
    return;
  }
  game.timeLeft = game.timeTotal;
}

/** Advance the playing state by `dt` seconds. */
function updatePlaying(dt) {
  const keys = input.keys;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) game.catcher.move(-1, dt);
  if (keys.has('ArrowRight') || keys.has('KeyD')) game.catcher.move(1, dt);
  if (input.mouseX !== null) game.catcher.moveTo(input.mouseX);

  game.timeLeft -= dt;
  if (game.timeLeft <= 0) onTimeout();
  if (game.phase !== 'playing') return;

  const landed = game.rain.update(dt, FLOOR_Y);
  for (const letter of landed) {
    if (letter.needed) {
      game.rain.queueRespawn();
      game.sounds.thud();
    }
  }
  for (const letter of [...game.rain.letters]) {
    if (!game.catcher.catches(letter)) continue;
    const verdict = judgeCatch(letter.letter, nextLetter());
    game.rain.remove(letter);
    if (verdict === 'correct') onCorrectCatch(letter.letter);
    else onWrongCatch(letter.letter);
    if (game.phase !== 'playing') break;
  }
  if (game.glowTimer > 0) {
    game.glowTimer -= dt;
    if (game.glowTimer <= 0) game.slotGlow = -1;
  }
  game.particles = updateParticles(game.particles, dt);
}

/** Advance the round-end fanfare, then start the next round or finish. */
function updateRoundEnd(dt) {
  game.particles = updateParticles(game.particles, dt);
  game.fanfareTimer -= dt;
  if (game.fanfareTimer > 0) return;
  if (game.round >= TOTAL_ROUNDS) finishGame(true);
  else startRound(game.round + 1);
}

/** Paint the board, the HUD and the screen for the state. */
function render() {
  drawPaper(ctx);
  if (game.phase === 'title') {
    drawLetters(ctx, game.rain ? game.rain.letters : []);
    drawFloor(ctx);
    drawCatcher(ctx, game.catcher);
    drawParticles(ctx, game.particles);
    drawHud(ctx, game);
    drawTitleScreen(ctx, game);
    return;
  }
  drawLetters(ctx, game.rain ? game.rain.letters : []);
  drawFloor(ctx);
  drawCatcher(ctx, game.catcher);
  drawParticles(ctx, game.particles);
  drawHud(ctx, game);
  if (game.phase === 'roundEnd') drawRoundEnd(ctx, game);
  if (game.phase === 'gameOver') drawGameOver(ctx, game);
  if (game.paused) drawPaused(ctx);
}

/** One animation frame: advance, then paint. Frozen shots only paint. */
let lastTime = 0;
function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
  lastTime = time;
  if (!game.frozen && !game.paused) {
    if (game.phase === 'playing') updatePlaying(dt);
    else if (game.phase === 'roundEnd') updateRoundEnd(dt);
  }
  render();
  requestAnimationFrame(frame);
}

// ---- input ----

const input = { keys: new Set(), mouseX: null };

function canvasX(clientX) {
  const rect = canvas.getBoundingClientRect();
  return ((clientX - rect.left) / rect.width) * BOARD_WIDTH;
}

window.addEventListener('keydown', (event) => {
  game.sounds.unlock();
  if (event.code === 'KeyM') {
    game.sounds.muted = !game.sounds.muted;
    return;
  }
  if (event.code === 'KeyP' && game.phase === 'playing') {
    game.paused = !game.paused;
    return;
  }
  if (event.code === 'Space') {
    event.preventDefault();
    if (game.phase === 'title' || game.phase === 'gameOver') startGame();
    return;
  }
  if (event.code === 'ArrowLeft' || event.code === 'ArrowRight'
    || event.code === 'KeyA' || event.code === 'KeyD') {
    event.preventDefault();
    input.keys.add(event.code);
  }
});
window.addEventListener('keyup', (event) => input.keys.delete(event.code));
window.addEventListener('mousemove', (event) => {
  input.mouseX = canvasX(event.clientX);
});
canvas.addEventListener('mousedown', (event) => {
  game.sounds.unlock();
  input.mouseX = canvasX(event.clientX);
  if (game.phase === 'title' || game.phase === 'gameOver') startGame();
});

// ---- screenshot states (?shot=1..4) ----

/**
 * Build one frozen state per screenshot, by hand, so the renders are
 * real and reproducible: the game's own render code draws a real state.
 */
function applyShot(shot) {
  const seed = 7;
  if (shot === '1') {
    game = freshGame(seed);
    game.word = 'WIND';
    game.clue = 'Air moving across the land';
    game.slots = makeSlots('WIND');
    game.rain = new LetterRain(4, makeRandom(seed), nextLetter);
    // The letters flank the title panel (x 260..1020) so none is clipped
    // by its edge: two on the left strip, two on the right.
    game.rain.letters = [
      { letter: 'W', x: 150, y: 300, speed: 0, needed: true, dead: false },
      { letter: 'S', x: 180, y: 470, speed: 0, needed: false, dead: false },
      { letter: 'K', x: 1090, y: 250, speed: 0, needed: false, dead: false },
      { letter: 'P', x: 1060, y: 430, speed: 0, needed: false, dead: false },
    ];
    game.timeLeft = 55;
    game.timeTotal = 55;
    game.phase = 'title';
  } else if (shot === '2') {
    game = freshGame(seed);
    game.round = 2;
    game.word = 'OCEAN';
    game.clue = 'A vast body of salty water';
    game.slots = makeSlots('OCEAN');
    game.slots[0].filled = true;
    game.slots[1].filled = true;
    game.rain = new LetterRain(2, makeRandom(seed), nextLetter);
    game.rain.letters = [
      { letter: 'A', x: 613, y: 560, speed: 0, needed: true, dead: false },
      { letter: 'R', x: 300, y: 200, speed: 0, needed: false, dead: false },
      { letter: 'T', x: 900, y: 320, speed: 0, needed: false, dead: false },
      { letter: 'E', x: 150, y: 420, speed: 0, needed: false, dead: false },
    ];
    game.catcher.x = 640;
    game.score = 350;
    game.hearts = 3;
    game.combo = 2;
    game.bestCombo = 2;
    game.correctCatches = 4;
    game.slotGlow = 1;
    game.timeLeft = 52;
    game.timeTotal = 65;
    game.phase = 'playing';
  } else if (shot === '3') {
    game = freshGame(seed);
    game.round = 2;
    game.word = 'OCEAN';
    game.clue = 'A vast body of salty water';
    game.slots = makeSlots('OCEAN');
    for (const slot of game.slots) slot.filled = true;
    game.score = 800;
    game.hearts = 3;
    game.combo = 5;
    game.bestCombo = 5;
    game.correctCatches = 9;
    game.lastWordPoints = 450;
    game.nextWordLength = 6;
    game.timeLeft = 40;
    game.timeTotal = 65;
    game.phase = 'roundEnd';
    burst(game.particles, BOARD_WIDTH / 2, 300, GREEN, 40, 0);
    burst(game.particles, BOARD_WIDTH / 2, 300, RED, 30, 0);
    for (const p of game.particles) {
      p.x = BOARD_WIDTH / 2 + (p.vx * 0.3);
      p.y = 300 + (p.vy * 0.3);
      p.life = 0.5;
    }
  } else if (shot === '4') {
    game = freshGame(seed);
    game.round = 5;
    game.word = 'STARDUST';
    game.clue = 'Tiny sparks left behind by stars';
    game.slots = makeSlots('STARDUST');
    for (const slot of game.slots) slot.filled = true;
    game.score = 2450;
    game.hearts = 2;
    game.combo = 0;
    game.bestCombo = 7;
    game.correctCatches = 23;
    game.wrongCatches = 2;
    game.wordsSolved = 5;
    game.bestWord = 'GRAVITY';
    game.won = true;
    game.timeLeft = 0;
    game.timeTotal = 50;
    game.phase = 'gameOver';
  }
  if (shot === '1' || shot === '2' || shot === '3' || shot === '4') {
    game.frozen = true;
  }
}

// A fresh game starts on the title screen with a demo board behind it.
startRound(1);
game.phase = 'title';
game.rain = new LetterRain(1, game.random, nextLetter);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) applyShot(shot);

requestAnimationFrame(frame);

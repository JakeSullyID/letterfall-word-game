// LETTERFALL — the catcher and what a catch means.
//
// The catcher is the wooden tray at the bottom of the board. The player
// slides it left and right with the arrow keys or the mouse, and a letter
// that lands in it is caught. A catch is judged at once: the right letter,
// in order, fills the next slot of the target word; any other letter is a
// misfire and costs a heart.

import {
  BOARD_WIDTH,
  CATCHER_HEIGHT,
  CATCHER_SPEED,
  CATCHER_WIDTH,
  CATCHER_Y,
  TILE_SIZE,
} from './config.js';

/** The tray the player moves. `x` is its centre. */
export class Catcher {
  constructor() {
    this.x = BOARD_WIDTH / 2;
    this.y = CATCHER_Y;
    this.width = CATCHER_WIDTH;
    this.height = CATCHER_HEIGHT;
    this.moving = 0;
  }

  /** Slide toward `direction` (-1 left, 1 right) for `dt` seconds. */
  move(direction, dt) {
    this.moving = direction;
    this.x += direction * CATCHER_SPEED * dt;
    const half = this.width / 2;
    if (this.x < half) this.x = half;
    if (this.x > BOARD_WIDTH - half) this.x = BOARD_WIDTH - half;
  }

  /** Jump straight to a mouse position. */
  moveTo(x) {
    const half = this.width / 2;
    this.x = Math.max(half, Math.min(BOARD_WIDTH - half, x));
  }

  /** The letter's tile overlaps the tray's mouth. */
  catches(letter) {
    const top = this.y - this.height / 2;
    const bottom = this.y + this.height / 2;
    const letterBottom = letter.y + TILE_SIZE;
    const letterCentre = letter.x + TILE_SIZE / 2;
    const inBand = letterBottom >= top && letter.y <= bottom;
    const inTray = Math.abs(letterCentre - this.x) <= this.width / 2;
    return inBand && inTray;
  }
}

/**
 * Judge one caught letter against the word. Returns 'correct' when it is
 * the next letter the word needs, 'wrong' otherwise. The caller updates
 * the score, the hearts and the combo from the answer.
 */
export function judgeCatch(letter, nextLetter) {
  return letter === nextLetter ? 'correct' : 'wrong';
}

/** The slots of the target word: which letters are filled in so far. */
export function makeSlots(word) {
  return word.split('').map((letter) => ({ letter, filled: false }));
}

/** The next letter the word still needs, or null when it is complete. */
export function nextNeededLetter(slots) {
  const open = slots.find((slot) => !slot.filled);
  return open ? open.letter : null;
}

/** Fill the next slot when its letter is caught. Returns true if it filled. */
export function fillNextSlot(slots, letter) {
  const open = slots.find((slot) => !slot.filled);
  if (open && open.letter === letter) {
    open.filled = true;
    return true;
  }
  return false;
}

/** True when every slot of the word is filled. */
export function wordComplete(slots) {
  return slots.every((slot) => slot.filled);
}

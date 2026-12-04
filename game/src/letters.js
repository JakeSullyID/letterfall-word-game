// LETTERFALL — the falling letters.
//
// Letters rain from the top of the board. Each spawn is either the next
// letter the target word needs (so the player can finish the word) or a
// decoy (so the player must read, not just catch everything). A needed
// letter that reaches the floor is lost and falls again after a short
// delay, so a miss costs time, never the round.

import {
  BOARD_WIDTH,
  FALL_SPEED,
  NEEDED_CHANCE,
  RESPAWN_DELAY,
  SPAWN_INTERVAL,
  TILE_SIZE,
} from './config.js';
import { decoyLetter } from './words.js';

/** One letter falling down the board. */
export function makeLetter(letter, x, speed, needed) {
  return { letter, x, y: -TILE_SIZE, speed, needed, dead: false, respawn: false };
}

/**
 * The letter rain for one round. It owns the spawn timer, the live
 * letters, and the respawn of a needed letter that hit the floor.
 */
export class LetterRain {
  constructor(round, random, nextNeededLetter) {
    this.round = round;
    this.random = random;
    this.nextNeededLetter = nextNeededLetter;
    this.letters = [];
    this.spawnTimer = 0.4;
    this.respawnTimer = 0;
    this.pendingRespawn = false;
  }

  /** The fall speed of this round's letters, in pixels per second. */
  fallSpeed() {
    return FALL_SPEED[this.round - 1] ?? FALL_SPEED[0];
  }

  /** Seconds between spawns in this round. */
  spawnInterval() {
    return SPAWN_INTERVAL[this.round - 1] ?? SPAWN_INTERVAL[0];
  }

  /** Drop one new letter at the top, needed or decoy. */
  spawn() {
    const needed = this.random() < NEEDED_CHANCE;
    const letter = needed ? this.nextNeededLetter() : decoyLetter(this.random, this.nextNeededLetter());
    const margin = TILE_SIZE;
    const x = margin + this.random() * (BOARD_WIDTH - margin * 2 - TILE_SIZE);
    this.letters.push(makeLetter(letter, x, this.fallSpeed(), needed));
  }

  /** A needed letter that was lost falls again after the delay. */
  queueRespawn() {
    this.pendingRespawn = true;
    this.respawnTimer = RESPAWN_DELAY;
  }

  /** Advance the rain by `dt` seconds; returns letters that hit the floor. */
  update(dt, floorY) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawn();
      this.spawnTimer = this.spawnInterval();
    }
    if (this.pendingRespawn) {
      this.respawnTimer -= dt;
      if (this.respawnTimer <= 0) {
        this.pendingRespawn = false;
        const x = TILE_SIZE + this.random() * (BOARD_WIDTH - TILE_SIZE * 2 - TILE_SIZE);
        this.letters.push(makeLetter(this.nextNeededLetter(), x, this.fallSpeed(), true));
      }
    }
    const landed = [];
    for (const letter of this.letters) {
      letter.y += letter.speed * dt;
      if (letter.y > floorY) {
        letter.dead = true;
        landed.push(letter);
      }
    }
    this.letters = this.letters.filter((letter) => !letter.dead);
    return landed;
  }

  /** Remove one letter from the rain (it was caught or shattered). */
  remove(letter) {
    letter.dead = true;
    this.letters = this.letters.filter((item) => item !== letter);
  }
}

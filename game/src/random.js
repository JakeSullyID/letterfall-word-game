// LETTERFALL — a seeded random number generator.
//
// One small deterministic generator (mulberry32) so a game can be replayed
// from a seed, and so the screenshot states always fall the same way.
// Every random choice in the game goes through a function made here, never
// through Math.random, so a seed fully decides a run.

/** Make a random function from an integer seed. */
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function random() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from the clock, for a fresh game a person starts. */
export function randomSeed() {
  return (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
}

/** Pick one item from an array with a random function. */
export function pickOne(random, items) {
  return items[Math.floor(random() * items.length)];
}

// LETTERFALL — the word list and its clues.
//
// Every word and clue here is written by hand for this game. The clue is a
// short definition in the builder's own words: the player reads it, works
// out the word, then catches its letters in order. Words are grouped by
// length so the rounds grow: round 1 uses 4-letter words, round 5 uses
// 8-letter words. Seven words per group keeps a game fresh across replays.

/** One round's word: the answer and the clue the player sees. */
export const WORDS_BY_LENGTH = {
  4: [
    { word: 'STAR', clue: 'A distant sun that shines at night' },
    { word: 'MOON', clue: "Earth's pale companion in the night sky" },
    { word: 'RAIN', clue: 'Water that falls from the clouds' },
    { word: 'WIND', clue: 'Air moving across the land' },
    { word: 'BOOK', clue: 'Pages bound together to tell a story' },
    { word: 'FIRE', clue: 'Flames that burn and give off heat' },
    { word: 'FISH', clue: 'A creature that lives and swims in water' },
  ],
  5: [
    { word: 'OCEAN', clue: 'A vast body of salty water' },
    { word: 'APPLE', clue: 'A round fruit, red or green' },
    { word: 'MUSIC', clue: 'Sounds arranged into a song' },
    { word: 'BRAVE', clue: 'Not afraid when danger comes' },
    { word: 'CLOUD', clue: 'A white shape drifting in the sky' },
    { word: 'LIGHT', clue: 'What lets your eyes see' },
    { word: 'DANCE', clue: 'Moving your body to music' },
  ],
  6: [
    { word: 'PLANET', clue: 'A world that circles a star' },
    { word: 'GARDEN', clue: 'A place where flowers grow' },
    { word: 'WINTER', clue: 'The coldest season of the year' },
    { word: 'BRIDGE', clue: 'A path that crosses a river' },
    { word: 'CASTLE', clue: 'A stone home of kings and queens' },
    { word: 'PUZZLE', clue: 'A game that makes you think' },
    { word: 'MARKET', clue: 'A place where people buy and sell' },
  ],
  7: [
    { word: 'RAINBOW', clue: 'Colours arched across the sky' },
    { word: 'LIBRARY', clue: 'A quiet house full of books' },
    { word: 'JOURNEY', clue: 'A long trip from one place to another' },
    { word: 'LANTERN', clue: 'A small lamp you can carry' },
    { word: 'WHISPER', clue: 'Speaking very, very softly' },
    { word: 'HARVEST', clue: 'Gathering crops when they are ripe' },
    { word: 'MYSTERY', clue: 'Something nobody can explain yet' },
    { word: 'GRAVITY', clue: 'A force that pulls objects down' },
  ],
  8: [
    { word: 'MOUNTAIN', clue: 'A great rock peak that touches the clouds' },
    { word: 'SUNSHINE', clue: 'Warm light falling from the sun' },
    { word: 'TREASURE', clue: 'Gold and gems hidden away' },
    { word: 'ELEPHANT', clue: 'The largest land animal, with a trunk' },
    { word: 'RAINFALL', clue: 'Rain coming down from the sky' },
    { word: 'BACKPACK', clue: 'A bag you carry on your back' },
    { word: 'STARDUST', clue: 'Tiny sparks left behind by stars' },
  ],
};

/** The word lengths a game walks through, one per round. */
export const ROUND_LENGTHS = [4, 5, 6, 7, 8];

/** Pick a word for `round` (1-based) from the matching length group. */
export function pickWord(round, random) {
  const length = ROUND_LENGTHS[round - 1] ?? 4;
  const group = WORDS_BY_LENGTH[length];
  return group[Math.floor(random() * group.length)];
}

/** The alphabet a decoy letter may be drawn from. */
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** A random decoy letter that is never `avoid`. */
export function decoyLetter(random, avoid) {
  let letter = ALPHABET[Math.floor(random() * ALPHABET.length)];
  while (letter === avoid) {
    letter = ALPHABET[Math.floor(random() * ALPHABET.length)];
  }
  return letter;
}

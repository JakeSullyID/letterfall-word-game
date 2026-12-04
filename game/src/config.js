// LETTERFALL — tuning constants.
//
// One place for every number the game balances on, so a round's feel can
// be changed without hunting through the logic. Speeds are pixels per
// second on the game's 1280x720 board; times are seconds.

/** The board the game draws on, in pixels. */
export const BOARD_WIDTH = 1280;
export const BOARD_HEIGHT = 720;

/** The band where falling letters are caught, and where they are lost. */
export const CATCHER_Y = 648;
export const FLOOR_Y = 700;

/** The catcher: a wooden tray the player slides left and right. */
export const CATCHER_WIDTH = 130;
export const CATCHER_HEIGHT = 26;
export const CATCHER_SPEED = 560;

/** A falling letter tile, in pixels. */
export const TILE_SIZE = 54;

/** How many hearts a game starts with. Wrong catches cost one. */
export const START_HEARTS = 3;

/** How many rounds a full game has. */
export const TOTAL_ROUNDS = 5;

/** Fall speed of a letter in each round, slowest first. */
export const FALL_SPEED = [95, 117, 139, 161, 183];

/** Seconds between letter spawns in each round, fastest last. */
export const SPAWN_INTERVAL = [1.15, 1.05, 0.95, 0.85, 0.75];

/** Seconds a round gives the player before it costs a heart. */
export const ROUND_TIME = [70, 65, 60, 55, 50];

/** Seconds to wait before a lost needed letter falls again. */
export const RESPAWN_DELAY = 1.4;

/** Chance a spawned letter is the next one the word needs (0..1). */
export const NEEDED_CHANCE = 0.5;

/** Points for one correct catch, and the combo bonus per catch. */
export const POINTS_PER_LETTER = 100;
export const POINTS_PER_COMBO = 10;

/** Points for finishing a word, plus a per-round kicker. */
export const POINTS_PER_WORD = 250;
export const POINTS_PER_ROUND = 50;

/** Points for each second left on the clock when a word is finished. */
export const POINTS_PER_SECOND_LEFT = 5;

/** End-of-game bonuses: per heart left, and for high accuracy. */
export const POINTS_PER_HEART_LEFT = 150;
export const ACCURACY_BONUS_HIGH = 300;
export const ACCURACY_BONUS_MID = 150;
export const ACCURACY_HIGH = 0.9;
export const ACCURACY_MID = 0.8;

/** Seconds the "WORD COMPLETE!" fanfare holds before the next round. */
export const FANFARE_SECONDS = 1.6;

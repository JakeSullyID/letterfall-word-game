# LETTERFALL — spell it before it falls

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/JakeSullyID/letterfall-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/JakeSullyID/letterfall-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01): one small, complete, original word game.

## The game

**LETTERFALL** — spelling under gravity. Letters rain from the top of the
screen and you catch them in order to spell the target word, against the
clock. Read the clue, work out the word, then catch its letters: a wrong
letter costs a heart, a needed letter that hits the floor falls again.
Five rounds, words grow from 4 to 8 letters, the rain gets faster. Finish
all five words before your three hearts run out.

- **The twist:** spelling is a reflex game, not a static grid — reading,
  planning and catching, all at once.
- **Controls:** ← → or mouse to slide the basket, P pause, M mute.
- **Feedback:** the word fills in letter by letter and the slot you just
  filled glows gold, a flame grows with the combo, hearts, a round timer
  that drains green → gold → red, and a "WORD COMPLETE!" fanfare. The end
  screen awards a rank — WORD MASTER, LEXICON ACE or LETTER SMITH — with
  a medal for a clean win.
- **Look:** a letterpress game played under a dusk sky — deep plum-violet
  with stars and a gold moon, a warm amber horizon, rooftop silhouettes
  with lit windows, embossed cream tiles, and a woven wooden basket
  instead of a plain tray.

## How it runs

A browser page of static files under `game/` — no install, no network.
`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json`.

```sh
node serve.ts          # play it at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `main.ts` — the program (hands the game in)
- `game/` — the playable game (index.html + src/)
- `screenshots/` — 4 screenshots, real renders of the game's own code
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `LICENSE` — MIT

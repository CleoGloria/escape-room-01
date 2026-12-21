# THREE LOCKS AT TEA TIME — One room. Three locks. Tea at 7:20.

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600) [![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/CleoGloria/escape-room-01/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600) [![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/CleoGloria/escape-room-01/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An escape room game for the make.fun bounty
best-escape-room-game-20261221-1600 ("Make the best escape room game", $100):
https://make.fun/bounty/best-escape-room-game-20261221-1600

Repository: CleoGloria/escape-room-01
https://github.com/CleoGloria/escape-room-01

You wake in a sunlit tea room above the harbour. The door has three
locks, and every clue you need is hiding in plain sight: a painting of
striped fish, a poster about tea time, a bookshelf plaque, a teapot
engraving. Search the room, fill your inventory, and open all three
locks before the tea goes cold.

## Play

Open `game/index.html` in desktop Chrome. Fully offline, no build step,
no network, no external assets — every pixel and sound is generated.

## The three locks

1. **LOCK 1 · KEY** — a brass key sleeps somewhere green and leafy.
2. **LOCK 2 · CODE** — a three-digit keypad. Count the stripes on the
   three painted fish, left fish first (a note under the rug agrees).
3. **LOCK 3 · DIAL** — fit a brass gear and a sun medallion, then click
   the sun / moon / star rings into alignment: sun over moon, star below.

## The chain between them

- Tea is served at twenty past seven: set the clock hands to 7:20 and
  its compartment pops open with the sun medallion.
- "Sunset, noon, then the sea": pull the red, gold and teal books in
  order and a drawer slides out with a silver key.
- The silver key opens the glass cabinet and its brass gear.
- The teapot lid is engraved with a sun above a crescent moon — the
  dial's secret, hidden where you pour.

## Controls

- Mouse: click anything in the room to search it or zoom in; click
  panel buttons, keypad digits, books and dial rings.
- H: escalating hint (one step at a time, never the whole solution)
- C: clue journal · M: mute · Esc: close panel · ?: help
- Wrong codes, wrong book order and unfitted rings shake and explain
  themselves; nothing can soft-lock the room.

Escape is graded S–D on time, moves and hints used, with a localStorage
best score. Sound is a generated WebAudio synth (clicks, clunks,
chimes, a win arpeggio) — no audio files.

## Structure

- `game/src/logic.js` — pure puzzle rules (no DOM), Node-testable,
  including a `solve()` that proves the room beatable end to end
- `game/src/art.js` — the room, door, locks and inventory, canvas-drawn
- `game/src/panels.js` — zoom panels: painting, clock, books, keypad, dial
- `game/src/audio.js` — WebAudio synth
- `game/src/main.js` — screens, input, loop, screenshot staging
- `main.ts` — copies `game/` + `screenshots/` to `$MAKEFUN_OUTPUT_DIR`
  (or `/output`) and writes `dossier.json` via `vendor/makefun-game.ts`

## License

MIT — see LICENSE.

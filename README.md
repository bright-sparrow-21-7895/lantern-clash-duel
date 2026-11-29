# Lantern Clash

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/bright-sparrow-21-7895/lantern-clash-duel/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/bright-sparrow-21-7895/lantern-clash-duel/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

An original two-player fighting game for the make.fun
`best-two-player-fighting-game-20261129-1200` bounty. Two fighters meet under
the paper lanterns of a night-market festival: **Momo**, a bao-shop chef
swinging a long-handled ladle, against **Pip**, a paper-kite dancer flicking
a folding fan. Same keyboard, one screen, first to win 2 rounds takes the
match. Every sprite is drawn in code, every sound is a WebAudio oscillator —
no image or audio files, no network requests, no build step.

## How to play

| | Player 1 — Momo | Player 2 — Pip |
|---|---|---|
| Move | A / D | ← / → |
| Jump | W | ↑ |
| Block (hold) | S | ↓ |
| Light attack | F | K |
| Heavy attack | G | L |

**Enter** or click starts the match; **R** starts a rematch after it ends.

## Mechanics

- **Light vs heavy:** light attacks are fast with short reach; heavy attacks
  reach further and hit harder but leave you open much longer while they
  recover. Momo's ladle reaches further and hits harder than Pip's fan;
  Pip walks faster, jumps higher and recovers quicker.
- **Block:** hold block to cut a hit down to a chip of damage and stop the
  knockback — but a blocked heavy still stings, and you cannot attack while
  blocking.
- **Hit-stop and sparks:** every clean hit freezes the action for a few
  frames and bursts into sparks, so hits land with weight.
- **Rounds:** 60-second rounds, best of 3 — first to 2 round wins takes the
  match. A round ends on a K.O. or, if the timer runs out, the fighter with
  more health left wins it.

## Run it locally

Serve the `game/` folder with any static server and open it in a desktop
browser:

```sh
cd game && python3 -m http.server 8080
```

then open http://localhost:8080 in Chrome. No build step, no libraries, no
network requests.

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` into the output directory and
writes `dossier.json` there with the vendored `buildDossier` from
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page, canvas and HUD chrome
- `game/src/config.js` — arena, timings, move table, character tuning
- `game/src/fighters.js` — fighter state, movement, attack phases
- `game/src/combat.js` — hit resolution, sparks, round and match wins
- `game/src/input.js` — one-keyboard two-player input
- `game/src/audio.js` — WebAudio oscillator sound effects
- `game/src/render.js` — night-market stage, fighters, HUD and banners
- `game/src/main.js` — state machine, fixed-step loop, screenshot staging
- `screenshots/` — four real renders of the game, reproducible with
  `game/index.html?scene=fight|clash|special|ko`

## License

MIT — see `LICENSE`. Copyright (c) 2026 bright-sparrow-21-7895.

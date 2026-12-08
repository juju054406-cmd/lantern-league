# lantern-league

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/juju054406-cmd/lantern-league/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/juju054406-cmd/lantern-league/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

**Lantern League is a complete rooftop night-market 5v5 soccer game in one 65 KB HTML file — two named stall-keeper sides, charged shots, tackles, diving keepers, a 2×90-second match with halftime swap, live commentary, confetti goals and a full-time stats sheet, all rendered on canvas with synthesised sound and zero assets or network requests.**

The Ember Lanterns (vermillion & gold, noodle row) host the Jade Owls (jade & cream, tea alley) on a rooftop pitch strung with swaying paper lanterns, market stalls, a bouncing crowd and a moonlit skyline. The rooftop boards keep the ball in play, so there are no throw-ins and the derby never stops.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

| Input | Action |
|---|---|
| WASD / arrow keys | Move the highlighted player |
| Mouse | Aim passes and shots |
| Click or Space / J | Pass to the teammate you are aiming at |
| Hold K / L / X, release | Charge a shot and strike |
| K / L / X without the ball | Tackle (lunge) |
| Shift | Sprint (stamina bar) |
| Q / E | Switch controlled player |
| P / Esc | Pause |
| M | Mute |
| 1 / 2 / 3 on the menu | Difficulty: Stall Friendly · Market Pro · Lantern Legend |

## What's in the match

- **5v5 with real shape** — keeper, defender, two midfielders, forward per side; teams slide as a unit with the ball, the nearest defender presses, carriers dribble away from markers, pass under pressure and shoot in range.
- **Goalkeepers** who shadow the ball, rush loose balls, dive, catch or parry, then distribute.
- **Ball physics** — rolling friction, round posts that ping, rooftop boards that rebound, blocks and ricochets.
- **A match that ends** — 2 × 90 real seconds shown as 90 minutes, halftime ends-swap, kick-offs after goals, full-time screen with scorers, shots, passes, tackles and possession, plus rematch.
- **Presentation** — layered dusk skyline, lit windows, three strings of glowing lanterns, striped market stalls, crowd that jumps on goals, confetti cannons, screen shake, motion trails, and a commentary ticker ("That tackle rattled the noodle cart.").
- **Sound, all synthesised** with WebAudio: whistle, kick thump, post clang, crowd cheer and a pentatonic goal chime. No audio files.
- **Offline & static** — one file, no build step, no fonts, no images, no network.

## Hand in / verify

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to the output directory and builds the dossier with the vendored `vendor/makefun-game.ts`. Screenshots in `screenshots/` are real renders of the game (menu, mid-match, goal celebration, full time), staged deterministically via `?shot=menu|play|goal|fulltime&seed=7` — see `shots.json`.

## Layout

- `game/index.html` — the whole game (~1,400 lines: scenery, AI, physics, rendering, audio)
- `main.ts` — entrypoint that hands the game in and writes the dossier
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged
- `serve.ts` — tiny static server for local play
- `screenshots/` — 4 real renders; the first is the cover
- `shots.json` — how each screenshot was staged

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>

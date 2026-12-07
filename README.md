# Harbor Lights vs Monsoon Rovers — a complete soccer game

![Bounty](https://make.fun/badge/best-soccer-game-20261207-1600.svg)
![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/rsronihasan5/best-soccer-game-20261207-1600/rank.svg)
![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/rsronihasan5/best-soccer-game-20261207-1600/reward.svg)

An original 11-v-11 soccer game built for the
[Make the best soccer game](https://make.fun/competitions/best-soccer-game-20261207-1600)
bounty on make.fun. **Harbor Lights FC** (teal) host **Monsoon Rovers** (orange)
in a full 90-minute match: kick-off, passing, pressing, charged shooting,
stamina, a living crowd, half-time, full-time and a result screen.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any
static server). No network, no build step, no files beyond `game/`.

| Control | Action |
|---|---|
| WASD / Arrow keys | Move the controlled player (ringed) |
| Shift (hold) | Sprint — drains stamina, recovers when you jog |
| X or left-click | Pass — directed to the best teammate in that direction |
| Space (hold, release) | Charged shot — longer hold, harder and higher shot |
| C | Switch controlled player |
| Q | Switch formation: 4-4-2 ↔ 4-3-3 |
| P | Pause |
| M | Mute / unmute sound |
| R | Restart the match |
| Enter | Kick off / restart after full-time |

## Depth systems

- **Pitch zones + formations.** The pitch is split into defensive, middle
  and attacking thirds; each player holds a formation home that shifts with
  the ball. Switch 4-4-2 and 4-3-3 live with Q.
- **Telegraphed rival AI.** Monsoon Rovers show their intent before they
  act: a dashed orange line marks the rival's next pass target, a red arrow
  marks who is pressing your carrier, and a "NEXT MOVE" preview line names
  the plan — so you can cut the lane or drop off.
- **Stamina.** Every player has stamina: sprinting drains it, jogging
  recovers it, and a tired player runs slower. Shape the move instead of
  chasing the ball.
- **Crowd excitement.** A crowd meter rises with pass chains, shots and
  near-misses and erupts on goals — the stands bounce, confetti falls and
  the cheer swells. A flat match quiets the stands.
- **Match flow.** 90 minutes at one minute per second, half-time with ends
  swapped, goal celebrations, goal kicks and throw-ins, a live event log,
  and a full-time result screen with a restart.

## Scoring

A goal is worth the match — there is no points shopping here. The crowd
meter (0–100) is the match's excitement score: +6 per completed pass in a
chain, +12 per shot on target, +25 per goal, decaying slowly when play is
flat.

## Sound

All sound is synthesized with WebAudio (kick thump, pass tick, whistle,
crowd-cheer noise). No audio files. Press M to mute.

## Files

- `game/index.html` — page shell and HUD mount
- `game/style.css` — page styling
- `game/src/config.js` — pitch, teams, formations, names
- `game/src/rng.js` — seeded random numbers
- `game/src/state.js` — match state and kick-off reset
- `game/src/players.js` — team building and formation homes
- `game/src/pitch.js` — pitch geometry and zones
- `game/src/ball.js` — ball physics, height, goals, pickups
- `game/src/actions.js` — passing, charged shooting, switching
- `game/src/ai.js` — teammate shape and telegraphed rival AI
- `game/src/stamina.js` — per-player stamina
- `game/src/crowd.js` — crowd excitement and reactions
- `game/src/match.js` — clock, phases, goals, restarts, event log
- `game/src/render.js` — all canvas drawing
- `game/src/audio.js` — WebAudio sound effects
- `game/src/input.js` — keyboard and mouse input
- `game/src/main.js` — game loop and wiring

## License

MIT — see `LICENSE`.

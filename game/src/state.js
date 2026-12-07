// state.js — the whole match state and the kick-off reset.
import { MATCH_MINUTES } from "./config.js";
import { buildSquads, placeOnFormation } from "./players.js";
import { pitchCenter } from "./pitch.js";
import { mulberry32 } from "./rng.js";

export function createState() {
  const rand = mulberry32(20261207);
  const state = {
    rand,
    phase: "title",          // title | play | goal | half | full
    phaseT: 0,               // seconds spent in this phase
    paused: false,
    muted: false,
    minute: 0,               // match clock, 0..90
    clockAcc: 0,
    score: { har: 0, mon: 0 },
    dir: 1,                  // +1 Harbor attack right, -1 after half-time
    formation: "4-4-2",
    players: buildSquads("4-4-2"),
    ball: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, owner: null, lastTouch: "har" },
    controlled: null,        // the Harbor player the user drives
    passChain: 0,
    shotCharge: 0,
    charging: false,
    telegraph: null,         // rival intent preview {type, from, to, t, label}
    pressers: [],            // rival players currently pressing
    crowd: 32,               // excitement 0..100
    crowdBurst: 0,           // celebration bounce energy
    confetti: [],
    log: [],
    logLine: "Welcome to Harbor Lights vs Monsoon Rovers — press Enter to kick off.",
    lastScorer: null,
    goalFlash: 0,
    shots: { har: 0, mon: 0 },
    passes: { har: 0, mon: 0 },
    halfShown: false,
  };
  const c = pitchCenter();
  state.ball.x = c.x; state.ball.y = c.y;
  placeOnFormation(state.players, "4-4-2", 1);
  state.controlled = state.players.find((p) => p.team === "har" && p.role === "ST");
  return state;
}

export function resetKickoff(state, kickoffTeam) {
  placeOnFormation(state.players, state.formation, state.dir);
  const c = pitchCenter();
  state.ball.x = c.x; state.ball.y = c.y;
  state.ball.z = 0; state.ball.vx = 0; state.ball.vy = 0; state.ball.vz = 0;
  state.ball.owner = null;
  state.ball.lastTouch = kickoffTeam;
  const kicker = state.players.find((p) => p.team === kickoffTeam && p.role === "ST");
  if (kicker) {
    state.ball.owner = kicker;
    kicker.hasBall = true;
    kicker.x = c.x - (kickoffTeam === "har" ? 14 : -14);
    kicker.y = c.y;
  }
  state.passChain = 0;
  state.telegraph = null;
  state.pressers = [];
  state.shotCharge = 0;
  state.charging = false;
  state.controlled = nearestHarborToBall(state);
}

export function nearestHarborToBall(state) {
  let best = null; let bd = 1e9;
  for (const p of state.players) {
    if (p.team !== "har" || p.role === "GK") continue;
    const d = Math.hypot(p.x - state.ball.x, p.y - state.ball.y);
    if (d < bd) { bd = d; best = p; }
  }
  return best || state.players[0];
}

export function addLog(state, line) {
  state.logLine = line;
  state.log.push(line);
  if (state.log.length > 40) state.log.shift();
}

export function matchClockText(state) {
  const m = Math.floor(state.minute);
  return `${String(m).padStart(2, "0")}'`;
}

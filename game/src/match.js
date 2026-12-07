// match.js — the clock, match phases, goals, half-time, full-time
// and the live event log.
import { HALF_MINUTES, MATCH_MINUTES, SECONDS_PER_MINUTE } from "./config.js";
import { crowdErupt } from "./crowd.js";
import { addLog, resetKickoff } from "./state.js";

export function startMatch(state, sounds) {
  state.phase = "play";
  state.phaseT = 0;
  resetKickoff(state, "har");
  addLog(state, "Kick-off! Harbor Lights get us under way.");
  if (sounds) sounds.whistle(1);
}

export function goalScored(state, team, sounds) {
  const name = team === "har" ? "Harbor Lights" : "Monsoon Rovers";
  state.score[team]++;
  state.lastScorer = team;
  state.phase = "goal";
  state.phaseT = 0;
  state.goalFlash = 1;
  state.passChain = 0;
  crowdErupt(state);
  addLog(state, `GOAL! ${name} score — ${state.score.har}–${state.score.mon}. The crowd erupts!`);
  if (sounds) sounds.cheer();
}

export function tickClock(state, dt) {
  if (state.phase !== "play") return;
  state.clockAcc += dt;
  while (state.clockAcc >= SECONDS_PER_MINUTE) {
    state.clockAcc -= SECONDS_PER_MINUTE;
    state.minute += 1;
  }
  if (state.minute >= HALF_MINUTES && !state.halfShown) {
    state.halfShown = true;
    state.phase = "half";
    state.phaseT = 0;
    state.dir = -state.dir; // swap ends
    addLog(state, "Half-time. The teams swap ends.");
  } else if (state.minute >= MATCH_MINUTES) {
    state.minute = MATCH_MINUTES;
    state.phase = "full";
    state.phaseT = 0;
    addLog(state, `Full-time! Harbor Lights ${state.score.har}–${state.score.mon} Monsoon Rovers.`);
  }
}

export function updatePhases(state, dt, sounds) {
  state.phaseT += dt;
  if (state.phase === "goal" && state.phaseT > 3.2) {
    const conceding = state.lastScorer === "har" ? "mon" : "har";
    state.phase = "play";
    state.phaseT = 0;
    resetKickoff(state, conceding);
    addLog(state, "Play resumes from the centre spot.");
    if (sounds) sounds.whistle(1);
  }
  if (state.phase === "half" && state.phaseT > 3.5) {
    state.phase = "play";
    state.phaseT = 0;
    resetKickoff(state, "mon");
    addLog(state, "Second half under way — Monsoon Rovers kick off.");
    if (sounds) sounds.whistle(1);
  }
  if (state.goalFlash > 0) state.goalFlash = Math.max(0, state.goalFlash - dt * 0.4);
}

export function matchResult(state) {
  if (state.score.har > state.score.mon) return "Harbor Lights win it!";
  if (state.score.mon > state.score.har) return "Monsoon Rovers take the points.";
  return "Honours even — a draw at the Harbor Ground.";
}

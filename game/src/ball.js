// ball.js — ball physics: rolling, rising shots, bounces, pickups,
// goal-line crossings and restarts after the ball leaves play.
import { BALL_FRICTION, GOAL_HEIGHT, PITCH } from "./config.js";
import { inGoalMouth, pitchCenter } from "./pitch.js";
import { addLog, resetKickoff } from "./state.js";

export function updateBall(state, dt) {
  const b = state.ball;
  if (b.owner) {
    // The ball rides at the carrier's feet, slightly ahead of them.
    b.x = b.owner.x + (b.owner.vx * 0.06 || 0);
    b.y = b.owner.y + 14;
    b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0;
    return;
  }
  b.x += b.vx * dt;
  b.y += b.vy * dt;
  b.z += b.vz * dt;
  if (b.z > 0) b.vz -= 520 * dt;          // gravity on a rising ball
  if (b.z <= 0) { b.z = 0; if (b.vz < 0) b.vz = -b.vz * 0.35; }
  const fr = Math.max(0, 1 - BALL_FRICTION * dt);
  b.vx *= fr; b.vy *= fr;
  if (Math.hypot(b.vx, b.vy) < 8) { b.vx = 0; b.vy = 0; }

  // Goal-line crossings.
  const left = PITCH.x, right = PITCH.x + PITCH.w;
  if (b.x <= left || b.x >= right) {
    if (inGoalMouth(b.y) && b.z < GOAL_HEIGHT) {
      const scorer = b.x >= right ? (state.dir > 0 ? "har" : "mon") : (state.dir > 0 ? "mon" : "har");
      return { goal: scorer };
    }
    return { out: b.x <= left ? "left" : "right" };
  }
  // Touchlines: throw-in to the team that did not touch it last.
  if (b.y <= PITCH.y || b.y >= PITCH.y + PITCH.h) {
    return { out: b.y <= PITCH.y ? "top" : "bottom" };
  }
  return null;
}

// A loose ball is picked up by the nearest player who reaches it.
export function tryPickup(state) {
  const b = state.ball;
  if (b.owner) return;
  if (Math.hypot(b.vx, b.vy) > 420) return; // too hot to control
  let best = null; let bd = 1e9;
  for (const p of state.players) {
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    if (d < bd) { bd = d; best = p; }
  }
  if (best && bd < 20 && b.z < 26) {
    if (state.ball.owner) state.ball.owner.hasBall = false;
    b.owner = best; best.hasBall = true;
    b.lastTouch = best.team;
    b.vx = 0; b.vy = 0; b.vz = 0;
    if (best.team === "har" && state.phase === "play") state.controlled = best;
  }
}

export function handleOutOfPlay(state, side) {
  const b = state.ball;
  const c = pitchCenter();
  const takerTeam = b.lastTouch === "har" ? "mon" : "har";
  // Goal kick: ball to the defending keeper. Throw-in: nearest outfield
  // player of the team that did not touch it last takes it.
  if (side === "left" || side === "right") {
    const defendingLeft = side === "left";
    const gk = state.players.find((p) => p.role === "GK" &&
      ((p.team === "har") === (defendingLeft === (state.dir > 0))));
    const gx = defendingLeft ? PITCH.x + 40 : PITCH.x + PITCH.w - 40;
    b.x = gx; b.y = c.y; b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0;
    if (gk) { gk.x = gx; gk.y = c.y; b.owner = gk; gk.hasBall = true; }
    addLog(state, `Goal kick — ${takerTeam === "har" ? "Harbor Lights" : "Monsoon Rovers"} restart play.`);
  } else {
    b.y = side === "top" ? PITCH.y + 16 : PITCH.y + PITCH.h - 16;
    b.x = Math.max(PITCH.x + 40, Math.min(PITCH.x + PITCH.w - 40, b.x));
    b.z = 0; b.vx = 0; b.vy = 0; b.vz = 0;
    let best = null; let bd = 1e9;
    for (const p of state.players) {
      if (p.team !== takerTeam || p.role === "GK") continue;
      const d = Math.hypot(p.x - b.x, p.y - b.y);
      if (d < bd) { bd = d; best = p; }
    }
    if (best) { best.x = b.x; best.y = b.y; b.owner = best; best.hasBall = true; }
    addLog(state, `Throw-in — ${takerTeam === "har" ? "Harbor Lights" : "Monsoon Rovers"}.`);
  }
  state.passChain = 0;
  state.telegraph = null;
}

export function looseBall(state, x, y) {
  if (state.ball.owner) state.ball.owner.hasBall = false;
  state.ball.owner = null;
  state.ball.x = x; state.ball.y = y;
}

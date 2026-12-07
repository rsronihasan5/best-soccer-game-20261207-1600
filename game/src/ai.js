// ai.js — teammate shape-keeping and the telegraphed rival AI.
// The Rovers announce their plan before they act: a dashed line to the
// next pass target, a red arrow over each presser, and a NEXT MOVE line.
import { PITCH, PLAYER_SPEED } from "./config.js";
import { formationHome } from "./players.js";
import { attackGoalX, dist, ownGoalX } from "./pitch.js";
import { bestPassTarget } from "./actions.js";
import { looseBall } from "./ball.js";
import { crowdCheer } from "./crowd.js";
import { addLog } from "./state.js";

function moveToward(p, tx, ty, dt, speedMul = 1) {
  const dx = tx - p.x, dy = ty - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) { p.vx = 0; p.vy = 0; return; }
  const sp = PLAYER_SPEED * p.speed * speedMul * Math.min(1, d / 40);
  p.vx = (dx / d) * sp; p.vy = (dy / d) * sp;
  p.x += p.vx * dt; p.y += p.vy * dt;
}

function dirOf(state, team) {
  return team === "har" ? state.dir : -state.dir;
}

function teamHasBall(state, team) {
  return state.ball.owner && state.ball.owner.team === team;
}

// Harbor teammates without the ball hold their formation home, pulled
// toward the ball so the shape breathes with play.
export function updateTeammates(state, dt) {
  const b = state.ball;
  for (const p of state.players) {
    if (p.team !== "har" || p === state.controlled || p.hasBall) continue;
    if (p.role === "GK") { updateKeeper(state, p, dt); continue; }
    const home = formationHome(p, state.dir);
    const pull = 0.32;
    const tx = home.x + (b.x - home.x) * pull * 0.55;
    const ty = home.y + (b.y - home.y) * pull * 0.55;
    moveToward(p, tx, ty, dt, 0.85);
  }
}

function updateKeeper(state, gk, dt) {
  const b = state.ball;
  const gx = ownGoalX(dirOf(state, gk.team)) + (dirOf(state, gk.team) > 0 ? 26 : -26);
  const cy = PITCH.y + PITCH.h / 2;
  const ty = cy + (b.y - cy) * 0.22;
  moveToward(gk, gx, ty, dt, 0.9);
  // Dive at a fast incoming shot.
  if (!b.owner && Math.hypot(b.vx, b.vy) > 500) {
    const goalX = ownGoalX(dirOf(state, gk.team));
    const closing = (goalX - b.x) * Math.sign(b.vx);
    if (closing > -160 && closing < 220 && Math.abs(b.y - gk.y) < 130) {
      moveToward(gk, gk.x, b.y, dt, 2.2);
    }
  }
}

// The rival AI: press the carrier, hold shape otherwise, and when the
// Rovers have the ball, dribble upfield and pass or shoot — always
// telegraphing the pass a beat before it happens.
export function updateRivals(state, dt) {
  const b = state.ball;
  const carrier = b.owner;
  state.pressers = [];
  state.telegraph = state.telegraph && state.telegraph.t > 0 ? state.telegraph : null;
  if (state.telegraph) state.telegraph.t -= dt;

  for (const p of state.players) {
    if (p.team !== "mon") continue;
    if (p.role === "GK") { updateKeeper(state, p, dt); continue; }
    if (carrier && carrier.team === "har") {
      // Press: the two nearest Rovers close on the carrier.
      const d = dist(p.x, p.y, carrier.x, carrier.y);
      const rank = state.players.filter((q) => q.team === "mon" && q.role !== "GK")
        .map((q) => dist(q.x, q.y, carrier.x, carrier.y)).sort((a, c) => a - c);
      if (d <= (rank[1] ?? 1e9) + 1) {
        state.pressers.push(p);
        p.pressMark = true;
        moveToward(p, carrier.x, carrier.y, dt, 1.0);
        // Tackle: win the ball when close and fresh — not in the first
        // second after a kick-off, so the carrier can play out.
        if (d < 15 && p.stamina > 25 && state.phaseT > 1.2) {
          carrier.hasBall = false;
          b.owner = p; p.hasBall = true; b.lastTouch = "mon";
          state.passChain = 0;
          addLog(state, `${p.name} wins it back for the Rovers!`);
        }
        continue;
      }
      p.pressMark = false;
      const home = formationHome(p, state.dir);
      moveToward(p, home.x + (b.x - home.x) * 0.2, home.y + (b.y - home.y) * 0.2, dt, 0.85);
    } else if (carrier && carrier.team === "mon") {
      if (p === carrier) { updateRivalCarrier(state, p, dt); continue; }
      const home = formationHome(p, state.dir);
      const tx = home.x + (b.x - home.x) * 0.45;
      const ty = home.y + (b.y - home.y) * 0.45;
      moveToward(p, tx, ty, dt, 0.9);
    } else {
      // Loose ball: nearest Rover chases it.
      const d = dist(p.x, p.y, b.x, b.y);
      const nearest = state.players.filter((q) => q.team === "mon" && q.role !== "GK")
        .reduce((m, q) => Math.min(m, dist(q.x, q.y, b.x, b.y)), 1e9);
      if (d <= nearest + 1) { moveToward(p, b.x, b.y, dt, 1.1); continue; }
      const home = formationHome(p, state.dir);
      moveToward(p, home.x, home.y, dt, 0.8);
    }
  }
}

function updateRivalCarrier(state, p, dt) {
  const b = state.ball;
  const dir = dirOf(state, "mon");
  const goalX = attackGoalX(dir);
  const goalDist = Math.abs(goalX - p.x);
  // Telegraph: pick the pass early, show it, then play it.
  if (!state.telegraph && state.rand() < dt * 0.9) {
    const aimX = dir * 1, aimY = (state.rand() - 0.5) * 1.4;
    const target = bestPassTarget(state, p, aimX, aimY);
    if (target && goalDist > 260) {
      state.telegraph = { type: "pass", from: p, to: target, t: 0.85, label: `NEXT MOVE: ${p.name} passes to ${target.name}` };
      return;
    }
  }
  if (state.telegraph && state.telegraph.from === p && state.telegraph.t <= 0) {
    const t = state.telegraph.to;
    const dx = t.x - p.x, dy = t.y - p.y;
    const d = Math.hypot(dx, dy);
    p.hasBall = false;
    b.owner = null;
    b.x = p.x; b.y = p.y + 14;
    b.vx = (dx / d) * 500; b.vy = (dy / d) * 500; b.vz = 0;
    b.lastTouch = "mon";
    state.passes.mon++;
    addLog(state, `${p.name} passes to ${t.name}.`);
    state.telegraph = null;
    return;
  }
  if (goalDist < 300 && state.rand() < dt * 0.5) {
    // Rival shot.
    const gy = PITCH.y + PITCH.h / 2 + (state.rand() - 0.5) * 80;
    const dx = goalX - p.x, dy = gy - p.y;
    const d = Math.hypot(dx, dy);
    p.hasBall = false;
    b.owner = null;
    b.x = p.x; b.y = p.y + 14;
    b.vx = (dx / d) * 700; b.vy = (dy / d) * 700; b.vz = 120;
    b.lastTouch = "mon";
    state.shots.mon++;
    crowdCheer(state, 8);
    addLog(state, `${p.name} shoots at the Harbor goal!`);
    return;
  }
  // Dribble upfield, veering away from the nearest Harbor player.
  let tx = p.x + dir * 60;
  let ty = p.y;
  let nearest = null; let nd = 1e9;
  for (const q of state.players) {
    if (q.team !== "har") continue;
    const d = dist(p.x, p.y, q.x, q.y);
    if (d < nd) { nd = d; nearest = q; }
  }
  if (nearest && nd < 70) ty += (p.y < nearest.y ? -50 : 50);
  ty = Math.max(PITCH.y + 30, Math.min(PITCH.y + PITCH.h - 30, ty));
  moveToward(p, tx, ty, dt, 0.95);
  p.sprinting = nd < 60;
}

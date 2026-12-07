// actions.js — what the player does with the ball: directed passing,
// charged shooting, and switching the controlled player.
import { PASS_SPEED, PITCH, SHOT_SPEED, GOAL_HEIGHT } from "./config.js";
import { attackGoalX } from "./pitch.js";
import { crowdCheer } from "./crowd.js";
import { addLog, nearestHarborToBall } from "./state.js";
import { looseBall } from "./ball.js";

function teamDir(state, team) {
  return team === "har" ? state.dir : -state.dir;
}

// Pick the best pass target: the teammate most aligned with the aim
// direction, weighted toward forward passes.
export function bestPassTarget(state, from, aimX, aimY) {
  let best = null; let bestScore = -1e9;
  const mag = Math.hypot(aimX, aimY) || 1;
  const ax = aimX / mag, ay = aimY / mag;
  for (const p of state.players) {
    if (p.team !== from.team || p === from) continue;
    const dx = p.x - from.x, dy = p.y - from.y;
    const d = Math.hypot(dx, dy);
    if (d < 30 || d > 560) continue;
    const align = (dx * ax + dy * ay) / d;
    if (align < -0.25) continue;
    const dir = teamDir(state, from.team);
    const forward = (dx * dir) / d;
    const score = align * 2 + forward * 1.2 - d / 700 + (p.role === "ST" ? 0.25 : 0);
    if (score > bestScore) { bestScore = score; best = p; }
  }
  return best;
}

export function doPass(state, aimX, aimY, sounds) {
  const carrier = state.ball.owner;
  if (!carrier || carrier.team !== "har" || state.phase !== "play") return false;
  const target = bestPassTarget(state, carrier, aimX, aimY);
  if (!target) return false;
  const dx = target.x - carrier.x, dy = target.y - carrier.y;
  const d = Math.hypot(dx, dy);
  carrier.hasBall = false;
  state.ball.owner = null;
  state.ball.x = carrier.x; state.ball.y = carrier.y + 14;
  state.ball.vx = (dx / d) * PASS_SPEED;
  state.ball.vy = (dy / d) * PASS_SPEED;
  state.ball.vz = 0;
  state.ball.lastTouch = "har";
  state.passes.har++;
  state.passChain++;
  state.controlled = target; // control follows the pass to the receiver
  if (state.passChain >= 3) crowdCheer(state, 4);
  addLog(state, `Pass ${carrier.name} → ${target.name} (chain ${state.passChain}).`);
  if (sounds) sounds.pass();
  state._passTarget = target;
  return true;
}

export function startShotCharge(state) {
  if (state.phase === "play" && state.ball.owner && state.ball.owner.team === "har") {
    state.charging = true;
    state.shotCharge = 0;
  }
}

export function releaseShot(state, sounds) {
  const carrier = state.ball.owner;
  if (!state.charging || !carrier || carrier.team !== "har" || state.phase !== "play") {
    state.charging = false; state.shotCharge = 0; return false;
  }
  const power = 0.45 + 0.55 * Math.min(1, state.shotCharge);
  const dir = teamDir(state, "har");
  const goalX = attackGoalX(dir);
  const gy = PITCH.y + PITCH.h / 2 + (state.rand() - 0.5) * 70;
  const dx = goalX - carrier.x, dy = gy - carrier.y;
  const d = Math.hypot(dx, dy);
  carrier.hasBall = false;
  state.ball.owner = null;
  state.ball.x = carrier.x; state.ball.y = carrier.y + 14;
  state.ball.vx = (dx / d) * SHOT_SPEED * power;
  state.ball.vy = (dy / d) * SHOT_SPEED * power;
  state.ball.vz = 50 + 120 * power; // a charged shot rises, but stays under the bar
  state.ball.lastTouch = "har";
  state.shots.har++;
  state.passChain = 0;
  crowdCheer(state, 10);
  addLog(state, `${carrier.name} shoots! Power ${Math.round(power * 100)}%.`);
  if (sounds) sounds.shoot();
  state.charging = false; state.shotCharge = 0;
  return true;
}

export function switchControlled(state) {
  const next = nearestHarborToBall(state);
  if (next && next !== state.controlled) {
    state.controlled = next;
    addLog(state, `You control ${next.name} (#${next.num}, ${next.role}).`);
  }
}

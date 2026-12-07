// pitch.js — pitch geometry: lines, zones, goal mouths and bounds.
import { PITCH } from "./config.js";

export function pitchCenter() {
  return { x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2 };
}

export function goalMouthY() {
  const c = pitchCenter();
  return { top: c.y - PITCH.goalHalf, bottom: c.y + PITCH.goalHalf, cy: c.y };
}

// Which third of the pitch is this x in, from the perspective of the
// team attacking to the right? 0 = defensive, 1 = middle, 2 = attacking.
export function pitchZone(x) {
  const t = (x - PITCH.x) / PITCH.w;
  if (t < 1 / 3) return 0;
  if (t < 2 / 3) return 1;
  return 2;
}

export function clampToPitch(p, margin = 12) {
  p.x = Math.max(PITCH.x + margin, Math.min(PITCH.x + PITCH.w - margin, p.x));
  p.y = Math.max(PITCH.y + margin, Math.min(PITCH.y + PITCH.h - margin, p.y));
}

export function inGoalMouth(y) {
  const g = goalMouthY();
  return y > g.top && y < g.bottom;
}

export function dist(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

// Attack direction: +1 means the team attacks the right-hand goal.
export function attackGoalX(teamDir) {
  return teamDir > 0 ? PITCH.x + PITCH.w : PITCH.x;
}

export function ownGoalX(teamDir) {
  return teamDir > 0 ? PITCH.x : PITCH.x + PITCH.w;
}

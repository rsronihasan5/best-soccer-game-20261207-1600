// crowd.js — the crowd-excitement meter: good play lifts it, flat
// play lets it fall, and a goal makes the stands erupt.
import { range } from "./rng.js";

export function crowdCheer(state, amount) {
  state.crowd = Math.min(100, state.crowd + amount);
}

export function crowdCalm(state, dt) {
  state.crowd = Math.max(12, state.crowd - 2.5 * dt);
  if (state.crowdBurst > 0) state.crowdBurst = Math.max(0, state.crowdBurst - dt * 0.5);
}

export function crowdErupt(state) {
  state.crowd = 100;
  state.crowdBurst = 1;
  state.confetti = [];
  for (let i = 0; i < 160; i++) {
    state.confetti.push({
      x: range(state.rand, 60, 1220),
      y: range(state.rand, 60, 300),
      vy: range(state.rand, 40, 140),
      vx: range(state.rand, -30, 30),
      c: ["#f5f0dc", "#0e9aa7", "#e86a1c", "#ffd23f", "#ffffff"][i % 5],
      s: range(state.rand, 3, 7),
      life: range(state.rand, 1.5, 3),
    });
  }
}

export function updateConfetti(state, dt) {
  for (const c of state.confetti) {
    c.x += c.vx * dt; c.y += c.vy * dt; c.life -= dt;
  }
  state.confetti = state.confetti.filter((c) => c.life > 0 && c.y < 720);
}

// How high the crowd dots bounce, from excitement and celebration.
export function crowdBounce(state) {
  return 1 + state.crowd / 28 + state.crowdBurst * 5;
}

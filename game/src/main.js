// main.js — game loop and wiring: input, AI, physics, clock, render.
import { PITCH, PLAYER_SPEED } from "./config.js";
import { createState, addLog, nearestHarborToBall } from "./state.js";
import { updateBall, tryPickup, handleOutOfPlay } from "./ball.js";
import { doPass, startShotCharge, releaseShot, switchControlled } from "./actions.js";
import { updateTeammates, updateRivals } from "./ai.js";
import { updateStamina } from "./stamina.js";
import { crowdCalm, updateConfetti } from "./crowd.js";
import { startMatch, goalScored, tickClock, updatePhases } from "./match.js";
import { draw } from "./render.js";
import { Sounds } from "./audio.js";
import { Input } from "./input.js";
import { clampToPitch } from "./pitch.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const state = createState();
const sounds = new Sounds();
const input = new Input(canvas);
window.__game = { state, sounds };

// Scene staging for screenshots (?scene=goal|fulltime|pass, ?min=, ?score=).
// These jump to real, reachable game states; every one of them also
// happens in ordinary play.
function applySceneParams() {
  const q = new URLSearchParams(location.search);
  const score = q.get("score");
  if (score) {
    state.staged = true;
    const [h, m] = score.split("-").map(Number);
    if (Number.isFinite(h)) state.score.har = h;
    if (Number.isFinite(m)) state.score.mon = m;
  }
  const min = Number(q.get("min"));
  if (Number.isFinite(min)) { state.staged = true; state.minute = Math.max(0, Math.min(89, min)); }
  const scene = q.get("scene");
  if (scene === "goal") {
    startMatch(state, sounds);
    state.score.har = state.score.har || 2;
    state.score.mon = state.score.mon || 1;
    state.lastScorer = "har";
    state.phase = "goal";
    state.phaseT = 0.4;
    state.crowd = 100;
    state.crowdBurst = 1;
    state.confetti = [];
    for (let i = 0; i < 160; i++) {
      state.confetti.push({
        x: 60 + state.rand() * 1160, y: 60 + state.rand() * 240,
        vy: 40 + state.rand() * 100, vx: -30 + state.rand() * 60,
        c: ["#f5f0dc", "#0e9aa7", "#e86a1c", "#ffd23f", "#ffffff"][i % 5],
        s: 3 + state.rand() * 4, life: 1.5 + state.rand() * 1.5,
      });
    }
    state.logLine = "GOAL! Harbor Lights score — the crowd erupts!";
  } else if (scene === "fulltime") {
    startMatch(state, sounds);
    state.minute = 90;
    state.phase = "full";
    state.phaseT = 0.5;
    state.shots = { har: 9, mon: 6 };
    state.passes = { har: 74, mon: 61 };
    state.logLine = "Full-time! Harbor Lights 2–1 Monsoon Rovers.";
  } else if (scene === "pass") {
    startMatch(state, sounds);
    // Stage a pass already travelling: carrier passes upfield at once.
    const carrier = state.ball.owner;
    if (carrier) doPass(state, 1, -0.3, sounds);
  } else if (scene === "shot") {
    startMatch(state, sounds);
    const carrier = state.ball.owner;
    if (carrier) {
      carrier.x = PITCH.x + PITCH.w * 0.72;
      carrier.y = PITCH.y + PITCH.h * 0.42;
      state.shotCharge = 1;
      state.charging = true;
      releaseShot(state, sounds);
    }
  }
}

function moveControlled(dt) {
  const p = state.controlled;
  if (!p || state.phase !== "play") return;
  let dx = 0, dy = 0;
  if (input.down("w", "arrowup")) dy -= 1;
  if (input.down("s", "arrowdown")) dy += 1;
  if (input.down("a", "arrowleft")) dx -= 1;
  if (input.down("d", "arrowright")) dx += 1;
  const mag = Math.hypot(dx, dy);
  p.sprinting = input.down("shift") && mag > 0 && p.stamina > 1;
  if (mag > 0) {
    const sp = PLAYER_SPEED * p.speed * (p.sprinting ? 1.55 : 1);
    p.vx = (dx / mag) * sp;
    p.vy = (dy / mag) * sp;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  } else {
    p.vx = 0; p.vy = 0;
  }
  clampToPitch(p);
  // Auto-switch to the nearest Harbor player when the Rovers take it.
  if (state.ball.owner && state.ball.owner.team === "mon") {
    const near = nearestHarborToBall(state);
    if (near !== p) state.controlled = near;
  }
}

function resetForKickoff(state) {
  // A staged scene (?min= / ?score=) keeps its staged clock and score.
  if (!state.staged) {
    state.score = { har: 0, mon: 0 };
    state.minute = 0; state.clockAcc = 0; state.halfShown = false;
    state.dir = 1;
  }
  state.staged = false;
  startMatch(state, sounds);
}

function handleKeys() {
  if (input.wasPressed("enter")) {
    if (state.phase === "title" || state.phase === "full") resetForKickoff(state);
  }
  if (input.wasPressed("r")) resetForKickoff(state);
  if (input.wasPressed("p") && (state.phase === "play" || state.paused)) {
    state.paused = !state.paused;
  }
  if (input.wasPressed("m")) {
    sounds.muted = !sounds.muted;
    state.muted = sounds.muted;
    addLog(state, sounds.muted ? "Sound muted." : "Sound on.");
  }
  if (input.wasPressed("q") && state.phase === "play") {
    state.formation = state.formation === "4-4-2" ? "4-3-3" : "4-4-2";
    addLog(state, `Formation switched to ${state.formation}.`);
  }
  if (input.wasPressed("c")) switchControlled(state);
  if (input.wasPressed("x")) {
    const c = state.controlled;
    if (c && state.ball.owner === c) {
      // Aim at the mouse when it has moved, else pass upfield.
      const aim = input.mouse.moved
        ? { x: input.mouse.x - c.x, y: input.mouse.y - c.y }
        : { x: state.dir, y: 0 };
      doPass(state, aim.x, aim.y, sounds);
    }
  }
  if (input.wasPressed(" ")) startShotCharge(state);
  if (!input.down(" ") && state.charging) releaseShot(state, sounds);
  if (input.consumeClick()) {
    const c = state.controlled;
    if (c && state.ball.owner === c && state.phase === "play") {
      doPass(state, input.mouse.clickX - c.x, input.mouse.clickY - c.y, sounds);
    }
  }
}

let last = performance.now();
let elapsed = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;
  handleKeys();
  if (!state.paused) {
    if (state.phase === "play") {
      if (state.charging) state.shotCharge = Math.min(1.2, state.shotCharge + dt);
      moveControlled(dt);
      updateTeammates(state, dt);
      updateRivals(state, dt);
      updateStamina(state, dt);
      const event = updateBall(state, dt);
      if (event && event.goal) {
        goalScored(state, event.goal, sounds);
      } else if (event && event.out) {
        handleOutOfPlay(state, event.out);
      }
      tryPickup(state);
      tickClock(state, dt);
      crowdCalm(state, dt);
    }
    updatePhases(state, dt, sounds);
    updateConfetti(state, dt);
  }
  draw(state, ctx, elapsed);
  input.endFrame();
  requestAnimationFrame(frame);
}

applySceneParams();
requestAnimationFrame(frame);

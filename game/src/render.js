// render.js — every pixel the game draws: stands and crowd, pitch,
// goals, players, ball, telegraphs, HUD scoreboard, banners and screens.
import { PITCH, TEAMS, VIEW } from "./config.js";
import { goalMouthY, pitchCenter, pitchZone } from "./pitch.js";
import { crowdBounce } from "./crowd.js";
import { matchClockText } from "./state.js";
import { matchResult } from "./match.js";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawCrowdStands(ctx, state, t) {
  const bounce = crowdBounce(state);
  // Stands: two bands above and below the pitch, dotted with fans.
  for (const band of [{ y0: 62, y1: 108 }, { y0: 616, y1: 662 }]) {
    ctx.fillStyle = "#2b3a4a";
    ctx.fillRect(40, band.y0, 1200, band.y1 - band.y0);
    const cols = ["#f5f0dc", "#ffd23f", "#e86a1c", "#0e9aa7", "#ffffff", "#c96a8a"];
    for (let i = 0; i < 240; i++) {
      const x = 48 + ((i * 53) % 1184);
      const y = band.y0 + 8 + ((i * 29) % (band.y1 - band.y0 - 16));
      const b = Math.sin(t * 6 + i * 1.7) * bounce * (0.4 + (i % 3) * 0.4);
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.arc(x, y - Math.max(0, b), 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Crowd excitement meter, top-right of the stands.
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  roundRect(ctx, 1000, 14, 240, 34, 8);
  ctx.fill();
  ctx.fillStyle = "#f5f0dc";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("CROWD", 1012, 36);
  ctx.fillStyle = "#22303c";
  roundRect(ctx, 1078, 22, 148, 16, 8);
  ctx.fill();
  const grad = ctx.createLinearGradient(1078, 0, 1226, 0);
  grad.addColorStop(0, "#0e9aa7"); grad.addColorStop(1, "#ffd23f");
  ctx.fillStyle = grad;
  roundRect(ctx, 1078, 22, 148 * (state.crowd / 100), 16, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 12px system-ui, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`${Math.round(state.crowd)}`, 1232, 35);
  ctx.textAlign = "left";
}

export function drawPitch(ctx) {
  const { x, y, w, h } = PITCH;
  // Mow stripes.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? "#2f9e44" : "#2b8f3e";
    ctx.fillRect(x + (w / 12) * i, y, w / 12 + 1, h);
  }
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x, y, w, h);
  const c = pitchCenter();
  // Halfway line and centre circle.
  ctx.beginPath(); ctx.moveTo(c.x, y); ctx.lineTo(c.x, y + h); ctx.stroke();
  ctx.beginPath(); ctx.arc(c.x, c.y, 78, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.beginPath(); ctx.arc(c.x, c.y, 4, 0, Math.PI * 2); ctx.fill();
  // Penalty boxes, six-yard boxes and spots, both ends.
  for (const s of [1, -1]) {
    const gx = s > 0 ? x : x + w;
    const bx = s > 0 ? x : x + w - PITCH.boxDepth;
    ctx.strokeRect(bx, c.y - PITCH.boxHalf, PITCH.boxDepth, PITCH.boxHalf * 2);
    const sx = s > 0 ? x : x + w - PITCH.sixDepth;
    ctx.strokeRect(sx, c.y - PITCH.sixHalf, PITCH.sixDepth, PITCH.sixHalf * 2);
    ctx.beginPath();
    ctx.arc(gx + s * -PITCH.boxDepth * 0.72, c.y, 4, 0, Math.PI * 2);
    ctx.fill();
    // Penalty arc.
    ctx.beginPath();
    ctx.arc(gx + s * -PITCH.boxDepth * 0.72, c.y, 62, s > 0 ? -0.9 : Math.PI - 0.9, s > 0 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
    // Corner arcs.
    for (const cy of [y, y + h]) {
      ctx.beginPath();
      ctx.arc(gx, cy, 14, s > 0 ? (cy === y ? 0 : -Math.PI / 2) : (cy === y ? Math.PI / 2 : Math.PI), s > 0 ? (cy === y ? Math.PI / 2 : 0) : (cy === y ? Math.PI : Math.PI * 1.5));
      ctx.stroke();
    }
  }
  // Goals: white posts and net behind each goal line.
  const g = goalMouthY();
  for (const s of [1, -1]) {
    const gx = s > 0 ? x : x + w;
    const nx = s > 0 ? x - 22 : x + w;
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    ctx.fillRect(Math.min(gx, nx), g.top, 22, g.bottom - g.top);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.strokeRect(Math.min(gx, nx), g.top, 22, g.bottom - g.top);
    ctx.strokeStyle = "rgba(255,255,255,0.35)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(Math.min(gx, nx), g.top + (i * (g.bottom - g.top)) / 5);
      ctx.lineTo(Math.min(gx, nx) + 22, g.top + (i * (g.bottom - g.top)) / 5);
      ctx.stroke();
    }
  }
}

function drawPlayer(ctx, state, p, t) {
  const team = TEAMS[p.team];
  const r = p.role === "GK" ? 13 : 12;
  // Shadow.
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath(); ctx.ellipse(p.x, p.y + r + 3, r, 4, 0, 0, Math.PI * 2); ctx.fill();
  // Kit circle with trim ring and shirt number.
  ctx.fillStyle = team.kit;
  ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${r === 13 ? 11 : 10}px system-ui, sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(String(p.num), p.x, p.y + 0.5);
  // Facing tick toward movement.
  if (Math.hypot(p.vx, p.vy) > 20) {
    const a = Math.atan2(p.vy, p.vx);
    ctx.strokeStyle = team.trim; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
    ctx.lineTo(p.x + Math.cos(a) * (r + 7), p.y + Math.sin(a) * (r + 7));
    ctx.stroke();
  }
  // Controlled-player ring.
  if (p === state.controlled) {
    ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, r + 6 + Math.sin(t * 5) * 1.5, 0, Math.PI * 2); ctx.stroke();
  }
  // Pressing arrow over a rival presser.
  if (p.pressMark) {
    ctx.fillStyle = "#ff3b30";
    const ay = p.y - r - 14 + Math.sin(t * 8) * 2;
    ctx.beginPath();
    ctx.moveTo(p.x, ay + 8); ctx.lineTo(p.x - 6, ay - 2); ctx.lineTo(p.x + 6, ay - 2);
    ctx.closePath(); ctx.fill();
  }
  // Stamina bar under tired players and the controlled player.
  if (p === state.controlled || p.stamina < 45) {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(p.x - 13, p.y + r + 7, 26, 4);
    ctx.fillStyle = p.stamina > 45 ? "#7ee081" : "#ff9f1c";
    ctx.fillRect(p.x - 13, p.y + r + 7, 26 * (p.stamina / 100), 4);
  }
}

function drawBall(ctx, state) {
  const b = state.ball;
  const shadowScale = Math.max(0.4, 1 - b.z / 220);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 5, 8 * shadowScale + 2, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  const by = b.y - b.z * 0.55;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(b.x, by, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#222"; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = "#222";
  ctx.beginPath(); ctx.arc(b.x - 2, by - 1, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + 3, by + 2, 1.8, 0, Math.PI * 2); ctx.fill();
  // Motion trail when the ball flies.
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > 300) {
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(b.x, by);
    ctx.lineTo(b.x - (b.vx / sp) * 34, by - (b.vy / sp) * 34);
    ctx.stroke();
  }
}

function drawTelegraph(ctx, state) {
  const tg = state.telegraph;
  if (!tg || tg.t <= 0) return;
  const alpha = Math.min(1, tg.t * 2);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#ffb020";
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(tg.from.x, tg.from.y);
  ctx.lineTo(tg.to.x, tg.to.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#ffb020";
  ctx.beginPath(); ctx.arc(tg.to.x, tg.to.y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1a1a1a";
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("NEXT MOVE", (tg.from.x + tg.to.x) / 2, (tg.from.y + tg.to.y) / 2 - 12);
  ctx.restore();
}

function drawPassLine(ctx, state) {
  if (!state._passTarget || !state.ball.owner) return;
  // A short-lived tracer from the passer toward the receiver.
  const b = state.ball;
  const t = state._passTarget;
  if (Math.hypot(b.vx, b.vy) < 60) { state._passTarget = null; return; }
  ctx.strokeStyle = "rgba(255,210,63,0.8)";
  ctx.lineWidth = 2;
  ctx.setLineDash([4, 5]);
  ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(t.x, t.y); ctx.stroke();
  ctx.setLineDash([]);
}

export function drawScoreboard(ctx, state) {
  ctx.fillStyle = "rgba(8,20,28,0.92)";
  roundRect(ctx, 400, 10, 480, 54, 10);
  ctx.fill();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#0e9aa7";
  ctx.fillRect(414, 24, 16, 26);
  ctx.fillStyle = "#e86a1c";
  ctx.fillRect(850, 24, 16, 26);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 20px system-ui, sans-serif";
  ctx.fillText("HAR", 464, 37);
  ctx.fillText("MON", 816, 37);
  ctx.font = "bold 24px system-ui, sans-serif";
  ctx.fillText(`${state.score.har} – ${state.score.mon}`, 640, 30);
  ctx.fillStyle = "#ffd23f";
  ctx.font = "bold 14px system-ui, sans-serif";
  const half = state.minute < 45 ? "1st half" : state.minute < 90 ? "2nd half" : "Full-time";
  ctx.fillText(`${matchClockText(state)}  •  ${half}  •  ${state.formation}`, 640, 52);
}

function drawHud(ctx, state) {
  // Formation + controlled player, bottom-left.
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  roundRect(ctx, 40, 668, 420, 40, 8);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "13px system-ui, sans-serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  const c = state.controlled;
  ctx.fillText(c ? `You: ${c.name} #${c.num} (${c.role})  •  Formation ${state.formation} (Q)` : "", 52, 688);
  // Event log line, bottom-right.
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  roundRect(ctx, 480, 668, 760, 40, 8);
  ctx.fill();
  ctx.fillStyle = "#ffd23f";
  ctx.fillText(`▸ ${state.logLine}`, 494, 688);
  // Shot-charge bar.
  if (state.charging) {
    const w = 220;
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    roundRect(ctx, 530, 620, w, 18, 9);
    ctx.fill();
    ctx.fillStyle = state.shotCharge > 0.8 ? "#ff3b30" : "#ffd23f";
    roundRect(ctx, 530, 620, w * Math.min(1, state.shotCharge), 18, 9);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px system-ui, sans-serif";
    ctx.fillText("SHOT POWER", 536, 629);
  }
  // Rival intent preview line.
  if (state.telegraph && state.telegraph.t > 0) {
    ctx.fillStyle = "rgba(255,176,32,0.92)";
    roundRect(ctx, 480, 620, 420, 30, 8);
    ctx.fill();
    ctx.fillStyle = "#1a1a1a";
    ctx.font = "bold 13px system-ui, sans-serif";
    ctx.fillText(state.telegraph.label, 494, 635);
  }
}

function drawBanner(ctx, text, sub, color) {
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 300, VIEW.w, 120);
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.font = "bold 64px system-ui, sans-serif";
  ctx.fillText(text, 640, 345);
  ctx.fillStyle = "#fff";
  ctx.font = "20px system-ui, sans-serif";
  ctx.fillText(sub, 640, 395);
}

export function draw(state, ctx, t) {
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  ctx.fillStyle = "#16242e";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawCrowdStands(ctx, state, t);
  drawPitch(ctx);
  // Zone tint for the attacking third, subtle.
  const zone = pitchZone(state.ball.x);
  if (zone === 2 && state.phase === "play") {
    ctx.fillStyle = "rgba(255,210,63,0.05)";
    ctx.fillRect(PITCH.x + (PITCH.w * 2) / 3, PITCH.y, PITCH.w / 3, PITCH.h);
  }
  drawTelegraph(ctx, state);
  drawPassLine(ctx, state);
  for (const p of state.players) drawPlayer(ctx, state, p, t);
  drawBall(ctx, state);
  // Confetti.
  for (const c of state.confetti) {
    ctx.fillStyle = c.c;
    ctx.fillRect(c.x, c.y, c.s, c.s * 0.6);
  }
  drawScoreboard(ctx, state);
  drawHud(ctx, state);

  if (state.phase === "title") {
    ctx.fillStyle = "rgba(6,16,22,0.72)";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 58px system-ui, sans-serif";
    ctx.fillText("HARBOR LIGHTS", 640, 220);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 30px system-ui, sans-serif";
    ctx.fillText("vs  MONSOON ROVERS", 640, 268);
    ctx.font = "18px system-ui, sans-serif";
    ctx.fillStyle = "#cfe3e8";
    ctx.fillText("A full 90-minute match  •  11 v 11  •  Pass, press, shoot — shape the move", 640, 312);
    ctx.fillText("WASD move  •  Shift sprint  •  X / click pass  •  hold Space to shoot  •  Q formation  •  C switch", 640, 344);
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 24px system-ui, sans-serif";
    ctx.fillText("Press ENTER to kick off", 640, 400);
    ctx.fillStyle = "#9fb6c0";
    ctx.font = "15px system-ui, sans-serif";
    ctx.fillText("Watch the orange dashed line — the Rovers show their next pass before they play it.", 640, 440);
  } else if (state.phase === "goal") {
    const scorer = state.lastScorer === "har" ? "HARBOR LIGHTS" : "MONSOON ROVERS";
    drawBanner(ctx, "GOAL!", `${scorer} score — ${state.score.har}–${state.score.mon}  •  The crowd erupts!`, "#ffd23f");
  } else if (state.phase === "half") {
    drawBanner(ctx, "HALF-TIME", `Harbor Lights ${state.score.har}–${state.score.mon} Monsoon Rovers — ends swapped`, "#fff");
  } else if (state.phase === "full") {
    ctx.fillStyle = "rgba(6,16,22,0.78)";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 56px system-ui, sans-serif";
    ctx.fillText("FULL-TIME", 640, 210);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 34px system-ui, sans-serif";
    ctx.fillText(`Harbor Lights ${state.score.har} – ${state.score.mon} Monsoon Rovers`, 640, 272);
    ctx.font = "22px system-ui, sans-serif";
    ctx.fillText(matchResult(state), 640, 318);
    ctx.font = "17px system-ui, sans-serif";
    ctx.fillStyle = "#cfe3e8";
    ctx.fillText(`Shots ${state.shots.har}–${state.shots.mon}   •   Passes ${state.passes.har}–${state.passes.mon}   •   Crowd excitement ${Math.round(state.crowd)}`, 640, 356);
    ctx.fillStyle = "#ffd23f";
    ctx.font = "bold 22px system-ui, sans-serif";
    ctx.fillText("Press R or ENTER for a rematch", 640, 404);
  }
  if (state.paused) {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.fillStyle = "#fff";
    ctx.font = "bold 44px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("PAUSED — press P to resume", 640, 360);
  }
}

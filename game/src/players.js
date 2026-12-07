// players.js — builds both squads and places them on formation homes.
import { FORMATIONS, PITCH, SQUADS, TEAMS } from "./config.js";
import { pitchCenter } from "./pitch.js";

export function buildPlayer(teamKey, idx, home) {
  const team = TEAMS[teamKey];
  return {
    team: teamKey,
    num: idx + 1,
    name: SQUADS[teamKey][idx],
    role: home.role,
    homeFx: home.fx,
    homeFy: home.fy,
    x: 0, y: 0, vx: 0, vy: 0,
    stamina: 100,
    sprinting: false,
    hasBall: false,
    speed: 1,
    pressMark: false,
  };
}

export function buildSquads(formationName) {
  const formation = FORMATIONS[formationName];
  const players = [];
  for (const key of ["har", "mon"]) {
    for (let i = 0; i < 11; i++) players.push(buildPlayer(key, i, formation[i]));
  }
  return players;
}

// Place every player on their formation home. dir is +1 when Harbor
// attack right, -1 after half-time when the ends swap.
export function placeOnFormation(players, formationName, dir) {
  const formation = FORMATIONS[formationName];
  const c = pitchCenter();
  for (const p of players) {
    const home = formation[p.num - 1];
    p.homeFx = home.fx;
    p.homeFy = home.fy;
    p.role = home.role;
    // A formation home is measured from the team's OWN goal line:
    // a team attacking right puts its defenders on the left.
    const attacksRight = (p.team === "har") === (dir > 0);
    const px = attacksRight ? home.fx : 1 - home.fx;
    p.x = PITCH.x + px * PITCH.w;
    p.y = PITCH.y + home.fy * PITCH.h;
    p.vx = 0; p.vy = 0;
    p.hasBall = false;
  }
  // Kick-off shape: the two centre-forwards stand either side of the spot,
  // the opponent outside the centre circle, as the laws require.
  const harSt = players.find((p) => p.team === "har" && p.role === "ST");
  const monSt = players.find((p) => p.team === "mon" && p.role === "ST");
  if (harSt) { harSt.x = c.x - 14; harSt.y = c.y - 8; }
  if (monSt) { monSt.x = c.x + 100; monSt.y = c.y + 24; }
}

export function formationHome(p, dir) {
  const attacksRight = (p.team === "har") === (dir > 0);
  const px = attacksRight ? p.homeFx : 1 - p.homeFx;
  return {
    x: PITCH.x + px * PITCH.w,
    y: PITCH.y + p.homeFy * PITCH.h,
  };
}

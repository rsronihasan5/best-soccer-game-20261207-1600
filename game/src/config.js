// config.js — pitch dimensions, teams, formations and names.
// Every name here is invented for this game; no real clubs or players.
export const VIEW = { w: 1280, h: 720 };

export const PITCH = {
  x: 70, y: 118, w: 1140, h: 492,
  goalHalf: 62,        // half-height of the goal mouth
  boxDepth: 150,       // penalty-box depth from each goal line
  boxHalf: 190,        // half-height of the penalty box
  sixDepth: 62,
  sixHalf: 110,
};

export const MATCH_MINUTES = 90;
export const HALF_MINUTES = 45;
export const SECONDS_PER_MINUTE = 1; // one real second = one match minute

export const TEAMS = {
  har: {
    key: "har", name: "Harbor Lights", short: "HAR",
    kit: "#0e9aa7", kitDark: "#0a6d78", trim: "#f5f0dc", sock: "#0e9aa7",
  },
  mon: {
    key: "mon", name: "Monsoon Rovers", short: "MON",
    kit: "#e86a1c", kitDark: "#a84a10", trim: "#ffffff", sock: "#e86a1c",
  },
};

// Formation homes as fractions of pitch length (0 = own goal line,
// 1 = opponent goal line) and pitch height (0 = top, 1 = bottom).
// GK first, then outfield players in shirt-number order.
export const FORMATIONS = {
  "4-4-2": [
    { fx: 0.03, fy: 0.50, role: "GK" },
    { fx: 0.20, fy: 0.16, role: "RB" },
    { fx: 0.16, fy: 0.38, role: "CB" },
    { fx: 0.16, fy: 0.62, role: "CB" },
    { fx: 0.20, fy: 0.84, role: "LB" },
    { fx: 0.42, fy: 0.14, role: "RM" },
    { fx: 0.38, fy: 0.38, role: "CM" },
    { fx: 0.38, fy: 0.62, role: "CM" },
    { fx: 0.42, fy: 0.86, role: "LM" },
    { fx: 0.66, fy: 0.38, role: "ST" },
    { fx: 0.66, fy: 0.62, role: "ST" },
  ],
  "4-3-3": [
    { fx: 0.03, fy: 0.50, role: "GK" },
    { fx: 0.20, fy: 0.16, role: "RB" },
    { fx: 0.16, fy: 0.38, role: "CB" },
    { fx: 0.16, fy: 0.62, role: "CB" },
    { fx: 0.20, fy: 0.84, role: "LB" },
    { fx: 0.40, fy: 0.30, role: "CM" },
    { fx: 0.36, fy: 0.50, role: "DM" },
    { fx: 0.40, fy: 0.70, role: "CM" },
    { fx: 0.68, fy: 0.16, role: "RW" },
    { fx: 0.70, fy: 0.50, role: "ST" },
    { fx: 0.68, fy: 0.84, role: "LW" },
  ],
};

export const SQUADS = {
  har: ["T. Anselm", "R. Voss", "K. Marlowe", "D. Okafor", "S. Lindqvist",
        "J. Ferreira", "M. Ibarra", "P. Novak", "E. Duarte", "A. Kessler", "L. Brandt"],
  mon: ["R. Anand", "K. Dutta", "S. Barua", "N. Chowdhury", "F. Rahman",
        "T. Islam", "H. Ali", "B. Sarkar", "W. Karim", "Y. Hossain", "Z. Ahmed"],
};

export const PLAYER_SPEED = 150;      // px per second, fresh legs
export const SPRINT_MULT = 1.55;
export const TIRED_MULT = 0.62;
export const BALL_FRICTION = 0.55;    // per second on the ground
export const PASS_SPEED = 520;
export const SHOT_SPEED = 780;
export const GOAL_HEIGHT = 42;        // crossbar height in ball-z units

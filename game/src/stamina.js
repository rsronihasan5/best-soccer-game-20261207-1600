// stamina.js — per-player stamina: sprinting drains it, jogging
// recovers it, and a tired player runs slower and presses worse.
export function updateStamina(state, dt) {
  for (const p of state.players) {
    if (p.sprinting) {
      p.stamina = Math.max(0, p.stamina - 26 * dt);
    } else {
      p.stamina = Math.min(100, p.stamina + 9 * dt);
    }
    // Speed factor from stamina: fresh legs run full speed, empty
    // legs at the tired floor. Goalkeepers never sprint far.
    const base = p.role === "GK" ? 0.85 : 1;
    p.speed = base * (0.62 + 0.38 * (p.stamina / 100));
    if (p.stamina <= 0) p.sprinting = false;
  }
}

export function staminaBar(p) {
  return p.stamina / 100;
}

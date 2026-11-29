/**
 * config.js — every tunable number for Lantern Clash lives here.
 *
 * The arena is a 1280x720 canvas. Fighters stand on a ground line near the
 * bottom; the night-market stage (lanterns, stalls, string lights) is drawn
 * behind them by render.js. All timings are in frames at 60 frames a second.
 */

/** Canvas size in CSS pixels. */
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

/** Y coordinate of the ground line fighters stand on. */
export const GROUND_Y = 612;

/** Left and right walls of the fighting area. */
export const ARENA_LEFT = 90;
export const ARENA_RIGHT = 1190;

/** Gravity applied to a jumping fighter each frame. */
export const GRAVITY = 0.9;

/** A round lasts this many seconds; the timer counts down from here. */
export const ROUND_SECONDS = 60;

/** Rounds a fighter must win to take the match. */
export const ROUNDS_TO_WIN = 2;

/** Maximum health each fighter starts a round with. */
export const MAX_HEALTH = 100;

/** Frames of frozen action after a hit lands (hit-stop). */
export const HIT_STOP_LIGHT = 4;
export const HIT_STOP_HEAVY = 7;
export const HIT_STOP_BLOCKED = 2;

/** How long the "K.O." banner stays up before the next round begins. */
export const KO_BANNER_FRAMES = 150;

/** How long the round-intro banner ("ROUND 1 — FIGHT!") shows. */
export const INTRO_FRAMES = 90;

/**
 * Move table. Each attack has a reach (pixels from the attacker's front edge),
 * damage, and a startup / active / recovery split in frames. Light attacks are
 * quick with short reach; heavy attacks reach further and hurt more but leave
 * the attacker open much longer. Blocking halves the damage of a light hit to
 * a single chip point and a heavy hit to two, and removes the knockback.
 */
export const MOVES = {
  light: { reach: 78, damage: 6, chip: 1, startup: 6, active: 4, recovery: 12, knockback: 4, hitStop: HIT_STOP_LIGHT },
  heavy: { reach: 108, damage: 13, chip: 2, startup: 13, active: 5, recovery: 24, knockback: 10, hitStop: HIT_STOP_HEAVY },
};

/**
 * Per-character tuning. Momo the bao chef swings a long-handled ladle: his
 * attacks reach further and hit harder, but he walks and recovers more
 * slowly. Pip the kite dancer fights with a folding fan: short reach, fast
 * feet, quick recovery, and a slightly higher jump.
 */
export const CHARACTERS = {
  momo: {
    id: 'momo',
    name: 'MOMO',
    title: 'Bao-Shop Chef',
    walkSpeed: 3.4,
    jumpSpeed: 15.5,
    reachBonus: 26,
    damageBonus: 2,
    recoveryBonus: 4,
    width: 62,
    height: 148,
    body: '#e8632c',
    trim: '#ffd166',
    skin: '#f2c79b',
    accent: '#fff3d6',
  },
  pip: {
    id: 'pip',
    name: 'PIP',
    title: 'Paper-Kite Dancer',
    walkSpeed: 4.6,
    jumpSpeed: 17,
    reachBonus: 0,
    damageBonus: 0,
    recoveryBonus: -3,
    width: 54,
    height: 132,
    body: '#2ec4b6',
    trim: '#ff7bac',
    skin: '#f7d7b0',
    accent: '#ffe3f0',
  },
};

/** Keyboard layout for both players on one keyboard. */
export const CONTROLS = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'KeyK', heavy: 'KeyL' },
};

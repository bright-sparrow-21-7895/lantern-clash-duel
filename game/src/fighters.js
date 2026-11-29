/**
 * fighters.js — the two fighters of Lantern Clash.
 *
 * A fighter is a plain state object: position, velocity, facing, health,
 * current action and the timers that drive it. This module creates fighters
 * and advances their movement and attack state one frame at a time. Hit
 * resolution lives in combat.js; drawing lives in render.js.
 */

import {
  ARENA_LEFT,
  ARENA_RIGHT,
  CHARACTERS,
  GRAVITY,
  GROUND_Y,
  MAX_HEALTH,
  MOVES,
} from './config.js';

/**
 * Build a fresh fighter for a character id ('momo' or 'pip') on a side
 * ('left' starts on the left facing right, 'right' the opposite).
 */
export function createFighter(characterId, side) {
  const def = CHARACTERS[characterId];
  const startX = side === 'left' ? 420 : 860;
  return {
    def,
    side,
    /** X of the fighter's centre, Y of the fighter's feet. */
    x: startX,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    /** 1 faces right, -1 faces left. */
    facing: side === 'left' ? 1 : -1,
    health: MAX_HEALTH,
    roundsWon: 0,
    /** One of: idle, walk, jump, attack, block, hit, ko, win. */
    state: 'idle',
    /** Frames left in the current attack phase, counted down by stepFighter. */
    attackKind: null,
    attackPhase: null,
    attackTimer: 0,
    /** True while this fighter's attack is in its active frames. */
    attackHasHit: false,
    /** Frames of hit stun remaining after being struck. */
    hitStun: 0,
    /** Frames of block stun remaining after blocking a hit. */
    blockStun: 0,
    /** True while the player holds the block key and is grounded. */
    blocking: false,
    /** Small hop used by the victory pose. */
    winBounce: 0,
  };
}

/** Reset a fighter to the start of a round, keeping roundsWon. */
export function resetFighterForRound(fighter) {
  const startX = fighter.side === 'left' ? 420 : 860;
  fighter.x = startX;
  fighter.y = GROUND_Y;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.facing = fighter.side === 'left' ? 1 : -1;
  fighter.health = MAX_HEALTH;
  fighter.state = 'idle';
  fighter.attackKind = null;
  fighter.attackPhase = null;
  fighter.attackTimer = 0;
  fighter.attackHasHit = false;
  fighter.hitStun = 0;
  fighter.blockStun = 0;
  fighter.blocking = false;
}

/**
 * Start an attack. The attack runs through startup, active and recovery
 * phases; stepFighter counts the timers down and combat.js checks the hit
 * only while the phase is 'active'.
 */
export function startAttack(fighter, kind) {
  const move = MOVES[kind];
  const recovery = Math.max(4, move.recovery + fighter.def.recoveryBonus);
  fighter.state = 'attack';
  fighter.attackKind = kind;
  fighter.attackPhase = 'startup';
  fighter.attackTimer = move.startup;
  fighter.attackHasHit = false;
  fighter._recovery = recovery;
  // Plant the feet: an attack does not carry the walk's momentum with it.
  fighter.vx = 0;
}

/** The attack's reach in pixels, including this character's bonus. */
export function attackReach(fighter, kind) {
  return MOVES[kind].reach + fighter.def.reachBonus;
}

/** The attack's damage, including this character's bonus. */
export function attackDamage(fighter, kind) {
  return MOVES[kind].damage + fighter.def.damageBonus;
}

/**
 * Advance one fighter one frame: gravity and jumping, walking, attack
 * phase timers, and stun timers. `input` is the fighter's control state
 * for this frame ({ left, right, jump, block, light, heavy } booleans);
 * pass null to freeze the fighter in place (used for staged screenshots).
 */
export function stepFighter(fighter, input, opponent) {
  if (fighter.state === 'ko' || fighter.state === 'win') return;

  if (fighter.hitStun > 0) {
    fighter.hitStun -= 1;
    fighter.state = 'hit';
    if (fighter.hitStun === 0) fighter.state = 'idle';
  } else if (fighter.blockStun > 0) {
    fighter.blockStun -= 1;
    fighter.state = 'block';
    if (fighter.blockStun === 0) fighter.state = 'idle';
  } else if (fighter.state === 'attack') {
    fighter.attackTimer -= 1;
    if (fighter.attackTimer <= 0) {
      if (fighter.attackPhase === 'startup') {
        fighter.attackPhase = 'active';
        fighter.attackTimer = MOVES[fighter.attackKind].active;
      } else if (fighter.attackPhase === 'active') {
        fighter.attackPhase = 'recovery';
        fighter.attackTimer = fighter._recovery;
      } else {
        fighter.state = 'idle';
        fighter.attackKind = null;
        fighter.attackPhase = null;
      }
    }
  }

  const grounded = fighter.y >= GROUND_Y;
  const busy = fighter.state === 'attack' || fighter.hitStun > 0 || fighter.blockStun > 0;

  if (input && !busy) {
    fighter.blocking = Boolean(input.block) && grounded;
    if (fighter.blocking) {
      fighter.state = 'block';
      fighter.vx = 0;
    } else if (input.light) {
      startAttack(fighter, 'light');
    } else if (input.heavy) {
      startAttack(fighter, 'heavy');
    } else if (input.jump && grounded) {
      fighter.vy = -fighter.def.jumpSpeed;
      fighter.state = 'jump';
    } else if (input.left || input.right) {
      const dir = input.left ? -1 : 1;
      fighter.vx = dir * fighter.def.walkSpeed;
      fighter.state = 'walk';
    } else {
      fighter.vx = 0;
      if (grounded) fighter.state = 'idle';
    }
  }

  // Face the opponent whenever free to do so.
  if (fighter.state !== 'attack') {
    fighter.facing = opponent.x >= fighter.x ? 1 : -1;
  }

  // Integrate movement and keep the fighter inside the arena.
  fighter.x += fighter.vx;
  fighter.y += fighter.vy;
  if (fighter.y < GROUND_Y) {
    fighter.vy += GRAVITY;
  } else {
    fighter.y = GROUND_Y;
    fighter.vy = 0;
    if (fighter.state === 'jump') fighter.state = 'idle';
  }
  const half = fighter.def.width / 2;
  fighter.x = Math.max(ARENA_LEFT + half, Math.min(ARENA_RIGHT - half, fighter.x));

  // Fighters cannot walk through each other: push apart on overlap.
  const gap = (fighter.def.width + opponent.def.width) / 2 - 6;
  const dx = opponent.x - fighter.x;
  if (Math.abs(dx) < gap && Math.abs(fighter.y - opponent.y) < 120) {
    const push = (gap - Math.abs(dx)) / 2;
    const sign = dx >= 0 ? 1 : -1;
    fighter.x -= sign * push;
    opponent.x += sign * push;
  }
}

/**
 * combat.js — hit resolution, sparks, and round bookkeeping.
 *
 * When a fighter's attack is in its active frames, the attack's reach is
 * measured against the opponent's body. A hit that lands applies damage
 * (or a small chip if the opponent is blocking), knockback, hit stun and
 * hit-stop, and spawns a burst of spark particles. Round wins, timer
 * expiry and match wins are decided here too.
 */

import { HIT_STOP_BLOCKED, MAX_HEALTH, MOVES, ROUNDS_TO_WIN } from './config.js';
import { attackDamage, attackReach } from './fighters.js';

/**
 * A spark particle: a short-lived streak of light at the point of impact.
 * `vx`/`vy` drift it, `life` counts down to zero, `size` is its length.
 */
export function spawnSparks(particles, x, y, count, colour) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.6;
    const speed = 2 + Math.random() * 5;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 14 + Math.floor(Math.random() * 10),
      maxLife: 24,
      size: 3 + Math.random() * 5,
      colour,
    });
  }
}

/** Advance all spark particles one frame and drop the dead ones. */
export function stepParticles(particles) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.25;
    p.life -= 1;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

/**
 * Check whether `attacker`'s active attack connects with `defender`.
 * Returns a hit record ({ kind, damage, blocked, hitStop, x, y }) or null.
 * Only one hit per swing: attackHasHit is set the first time it lands.
 */
export function resolveAttack(attacker, defender, particles) {
  if (attacker.state !== 'attack' || attacker.attackPhase !== 'active') return null;
  if (attacker.attackHasHit) return null;

  const reach = attackReach(attacker, attacker.attackKind);
  // The attack sweeps from the attacker's front edge out to its tip.
  const front = attacker.x + attacker.facing * (attacker.def.width / 2);
  const tip = front + attacker.facing * reach;
  // The defender's front edge is the side facing the attacker; the back
  // edge is the far side. A hit lands when the swept segment overlaps the
  // defender's body span.
  const defenderFront = defender.x + defender.facing * (defender.def.width / 2);
  const defenderBack = defender.x - defender.facing * (defender.def.width / 2);
  const inRange =
    attacker.facing === 1
      ? tip >= defenderFront && front <= defenderBack
      : tip <= defenderFront && front >= defenderBack;
  const heightOk = Math.abs(attacker.y - defender.y) < 150;
  if (!inRange || !heightOk) return null;

  attacker.attackHasHit = true;
  const move = MOVES[attacker.attackKind];
  const blocked = defender.blocking && defender.state === 'block';
  const damage = blocked ? move.chip : attackDamage(attacker, attacker.attackKind);
  const impactX = defender.x - defender.facing * (defender.def.width / 2);
  const impactY = defender.y - defender.def.height * 0.62;

  defender.health = Math.max(0, defender.health - damage);
  if (blocked) {
    defender.blockStun = 10;
    defender.state = 'block';
    spawnSparks(particles, impactX, impactY, 8, '#9fd8ff');
  } else {
    defender.hitStun = attacker.attackKind === 'heavy' ? 16 : 10;
    defender.state = 'hit';
    defender.x += attacker.facing * move.knockback;
    spawnSparks(particles, impactX, impactY, attacker.attackKind === 'heavy' ? 18 : 12, '#ffd166');
  }

  return {
    kind: attacker.attackKind,
    damage,
    blocked,
    hitStop: blocked ? HIT_STOP_BLOCKED : move.hitStop,
    x: impactX,
    y: impactY,
  };
}

/**
 * Decide a round's winner from the fighters' health and the timer.
 * Returns 'p1', 'p2', 'draw' or null (the round is still going).
 */
export function roundWinner(p1, p2, timerSeconds) {
  if (p1.health <= 0 && p2.health <= 0) return 'draw';
  if (p1.health <= 0) return 'p2';
  if (p2.health <= 0) return 'p1';
  if (timerSeconds <= 0) {
    if (p1.health === p2.health) return 'draw';
    return p1.health > p2.health ? 'p1' : 'p2';
  }
  return null;
}

/** Award a round win and report whether that fighter has won the match. */
export function awardRound(winner, p1, p2) {
  if (winner === 'draw') return false;
  const fighter = winner === 'p1' ? p1 : p2;
  fighter.roundsWon += 1;
  return fighter.roundsWon >= ROUNDS_TO_WIN;
}

/** Clamp a fighter's health into range after any change. */
export function clampHealth(fighter) {
  fighter.health = Math.max(0, Math.min(MAX_HEALTH, fighter.health));
}

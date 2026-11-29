// Ember Clash — hitboxes, damage, blockstun and hit-stop.
// Pure fight math: given two fighters, work out whether an active attack
// connects, whether it was blocked, and what it costs both sides.

import { ATTACKS, FIGHT } from './config.js';
import { applyStun, attackIsActive, currentAttack } from './fighters.js';

// The attack's hitbox in world space: a rectangle in front of the attacker.
export function attackBox(fighter) {
  const atk = currentAttack(fighter);
  if (!atk) return null;
  const reach = atk.range;
  const left = fighter.facing === 1 ? fighter.x : fighter.x - reach;
  return {
    x: left,
    y: fighter.y + atk.yOffset - atk.height / 2,
    w: reach,
    h: atk.height,
  };
}

// The defender's body box.
export function bodyBox(fighter) {
  const half = fighter.def.width / 2;
  const h = fighter.crouching ? fighter.def.height * 0.72 : fighter.def.height;
  return { x: fighter.x - half, y: fighter.y - h, w: fighter.def.width, h };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Is the defender holding block? Block is the S / Down key, held while
// grounded: the fighter plants their feet and guards. No direction check:
// the block key itself is the guard.
export function isBlocking(defender) {
  return defender.blocking && defender.onGround;
}

// Resolve one frame of combat between attacker and defender.
// Returns an event object the game loop turns into sparks, sound and shake,
// or null when nothing connected.
export function resolveHit(attacker, defender) {
  if (!attackIsActive(attacker) || attacker.attackHasHit) return null;
  if (defender.state === 'ko') return null;
  const hit = attackBox(attacker);
  const body = bodyBox(defender);
  if (!hit || !boxesOverlap(hit, body)) return null;

  const atk = currentAttack(attacker);
  attacker.attackHasHit = true;
  const blocked = isBlocking(defender);
  const kind = attacker.attack;

  if (blocked) {
    // Chip damage only on a special; a blocked jab/heavy costs no health.
    const chip = kind === 'special' ? 3 : 0;
    defender.health = Math.max(0, defender.health - chip);
    attacker.meter = Math.min(FIGHT.maxMeter, attacker.meter + FIGHT.meterOnBlock);
    defender.meter = Math.min(FIGHT.maxMeter, defender.meter + 2);
    applyStun(defender, 'block', FIGHT.blockstun);
    defender.x += attacker.facing * FIGHT.pushback;
    return {
      type: 'block',
      kind,
      x: defender.x - attacker.facing * (defender.def.width / 2),
      y: hit.y + hit.h / 2,
      hitstop: kind === 'heavy' ? 4 : 2,
      shake: kind === 'special' ? 5 : 2,
      chip,
    };
  }

  defender.health = Math.max(0, defender.health - atk.damage);
  attacker.meter = Math.min(FIGHT.maxMeter, attacker.meter + FIGHT.meterOnHit);
  defender.meter = Math.min(FIGHT.maxMeter, defender.meter + FIGHT.meterOnHurt);
  defender.flash = 6;

  const stun = kind === 'jab' ? FIGHT.hitstunJab : kind === 'heavy' ? FIGHT.hitstunHeavy : FIGHT.hitstunSpecial;
  const ko = defender.health <= 0;
  if (ko) {
    applyStun(defender, 'ko', 0);
  } else {
    applyStun(defender, 'hit', stun);
    // Knockback: a heavy or special shoves the defender across the floor.
    const shove = kind === 'jab' ? 4 : kind === 'heavy' ? 14 : 26;
    defender.x += attacker.facing * shove;
  }

  return {
    type: 'hit',
    kind,
    x: defender.x - attacker.facing * (defender.def.width / 2),
    y: hit.y + hit.h / 2,
    hitstop: kind === 'jab' ? FIGHT.hitstopJab : kind === 'heavy' ? FIGHT.hitstopHeavy : FIGHT.hitstopSpecial,
    shake: kind === 'jab' ? 2 : kind === 'heavy' ? 5 : 9,
    damage: atk.damage,
    ko,
  };
}

// Keep both fighters inside the arena and apart (no walking through bodies).
export function separateFighters(a, b) {
  const minGap = (a.def.width + b.def.width) / 2 + 4;
  const gap = b.x - a.x;
  if (Math.abs(gap) < minGap) {
    const push = (minGap - Math.abs(gap)) / 2;
    const dir = gap >= 0 ? 1 : -1;
    a.x -= dir * push;
    b.x += dir * push;
  }
  const clamp = (f) => {
    const half = f.def.width / 2;
    f.x = Math.max(90 + half, Math.min(1190 - half, f.x));
  };
  clamp(a);
  clamp(b);
}

export { ATTACKS };

// Ember Clash — fighter definitions and state machines.
// A fighter is plain data plus a tiny state machine: idle, walk, jump,
// crouch, block, jab, heavy, special, hitstun, blockstun, ko, win.
// Combat rules live in combat.js; this file only moves bodies and counts frames.

import { ATTACKS, FIGHT, FIGHTER_DEFS, GROUND_Y } from './config.js';

export function createFighter(defId, x, facing) {
  const def = FIGHTER_DEFS[defId];
  return {
    def,
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing, // 1 = faces right, -1 = faces left
    state: 'idle',
    stateFrame: 0, // frames spent in the current state
    attack: null, // 'jab' | 'heavy' | 'special' while attacking
    attackHasHit: false,
    health: FIGHT.maxHealth,
    meter: 0,
    roundsWon: 0,
    onGround: true,
    crouching: false,
    blocking: false,
    flash: 0, // white hit-flash frames
  };
}

function setState(fighter, state) {
  fighter.state = state;
  fighter.stateFrame = 0;
  if (state !== 'jab' && state !== 'heavy' && state !== 'special') {
    fighter.attack = null;
    fighter.attackHasHit = false;
  }
}

// The attack the fighter is currently performing, or null.
export function currentAttack(fighter) {
  if (fighter.attack === null) return null;
  const base = ATTACKS[fighter.attack];
  const scale = fighter.attack === 'jab' ? fighter.def.jabScale : fighter.def.heavyScale;
  return { ...base, range: Math.round(base.range * scale) };
}

// True while the fighter is mid-swing and the hitbox is live.
export function attackIsActive(fighter) {
  const atk = currentAttack(fighter);
  if (!atk) return false;
  const f = fighter.stateFrame;
  return f >= atk.startup && f < atk.startup + atk.active;
}

export function attackIsDone(fighter) {
  const atk = currentAttack(fighter);
  if (!atk) return true;
  return fighter.stateFrame >= atk.startup + atk.active + atk.recover;
}

export function canAct(fighter) {
  return ['idle', 'walk', 'jump', 'crouch'].includes(fighter.state);
}

function startAttack(fighter, kind) {
  if (kind === 'special') {
    if (fighter.meter < FIGHT.maxMeter) return false;
    fighter.meter = 0;
  }
  fighter.attack = kind;
  setState(fighter, kind);
  return true;
}

// One frame of fighter logic. `move` is -1/0/1 from the player's keys,
// `held` is the input object (isDown), `pressed` the edge-triggered input
// (wasPressed), `keys` the player's key map. `other` is the opponent
// (for facing + push).
export function updateFighter(fighter, other, move, held, pressed, keys) {
  fighter.stateFrame += 1;
  if (fighter.flash > 0) fighter.flash -= 1;

  // Face the opponent while standing on the ground.
  if (fighter.onGround && fighter.state !== 'ko' && fighter.state !== 'win') {
    fighter.facing = other.x >= fighter.x ? 1 : -1;
  }

  switch (fighter.state) {
    case 'ko':
    case 'win':
      break;
    case 'hitstun':
      if (fighter.stateFrame >= fighter.stunFrames) setState(fighter, 'idle');
      break;
    case 'blockstun':
      if (fighter.stateFrame >= fighter.stunFrames) setState(fighter, 'idle');
      break;
    case 'jab':
    case 'heavy':
    case 'special':
      if (attackIsDone(fighter)) setState(fighter, 'idle');
      break;
    case 'jump':
      if (fighter.onGround) setState(fighter, 'idle');
      break;
    default: {
      // Idle / walk / crouch: read the player's intent.
      const wantBlock = held.isDown(keys.block) && fighter.onGround;
      const wantCrouch = held.isDown(keys.block) && fighter.onGround;
      if (pressed.wasPressed(keys.jab) && fighter.onGround) {
        startAttack(fighter, 'jab');
      } else if (pressed.wasPressed(keys.heavy) && fighter.onGround) {
        startAttack(fighter, 'heavy');
      } else if (pressed.wasPressed(keys.special) && fighter.onGround) {
        startAttack(fighter, 'special');
      } else if (pressed.wasPressed(keys.jump) && fighter.onGround) {
        fighter.vy = fighter.def.jumpVelocity;
        fighter.onGround = false;
        setState(fighter, 'jump');
      } else if (wantBlock) {
        fighter.blocking = true;
        fighter.crouching = wantCrouch;
        setState(fighter, 'crouch');
      } else {
        fighter.blocking = false;
        fighter.crouching = false;
        fighter.vx = move * fighter.def.walkSpeed;
        setState(fighter, move !== 0 ? 'walk' : 'idle');
      }
      break;
    }
  }

  // Blocking only counts while the block key is held and the fighter is grounded.
  if (fighter.state !== 'crouch' || !held.isDown(keys.block)) fighter.blocking = false;

  // Gravity + ground.
  if (!fighter.onGround) {
    fighter.vy += FIGHT.gravity;
    fighter.y += fighter.vy;
    if (fighter.y >= GROUND_Y) {
      fighter.y = GROUND_Y;
      fighter.vy = 0;
      fighter.onGround = true;
    }
  }

  // Horizontal motion: walking, or drifting while airborne.
  if (fighter.state === 'walk' || fighter.state === 'jump') {
    fighter.x += fighter.vx;
    if (fighter.state === 'jump') fighter.x += move * fighter.def.walkSpeed * 0.55;
  }
}

// Put a fighter into hitstun / blockstun / KO after a landed hit.
export function applyStun(fighter, kind, frames) {
  if (kind === 'ko') {
    setState(fighter, 'ko');
    fighter.vx = 0;
    return;
  }
  fighter.stunFrames = frames;
  setState(fighter, kind === 'block' ? 'blockstun' : 'hitstun');
}

export function declareWinner(fighter) {
  setState(fighter, 'win');
}

// Ember Clash — deterministic screenshot poses.
// `?shot=menu|fight|special|ko` puts the game into an exact fixed pose so a
// screenshot is a reproducible render of the game's own code: no randomness,
// no timers running, the same pixels every time. `&hit=1` adds a hit spark
// to the fight pose for the exchange shot.

import { FIGHT, GROUND_Y } from './config.js';

function poseFighter(fighter, x, facing, overrides = {}) {
  fighter.x = x;
  fighter.y = GROUND_Y;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.facing = facing;
  fighter.state = 'idle';
  fighter.stateFrame = 0;
  fighter.attack = null;
  fighter.attackHasHit = false;
  fighter.onGround = true;
  fighter.crouching = false;
  fighter.blocking = false;
  fighter.flash = 0;
  Object.assign(fighter, overrides);
}

export function applyShot(game, pose, query) {
  const { p1, p2 } = game;
  game.frame = 120; // fixed frame: lantern sway + idle bob are frozen here
  game.sparks = [];
  game.hitstop = 0;
  game.shake = 0;

  if (pose === 'menu') {
    game.phase = 'menu';
    poseFighter(p1, 430, 1, { state: 'idle' });
    poseFighter(p2, 850, -1, { state: 'idle' });
    p1.health = 100;
    p2.health = 100;
    p1.meter = 0;
    p2.meter = 0;
    return;
  }

  if (pose === 'fight') {
    game.phase = 'fight';
    game.timer = 87;
    poseFighter(p1, 560, 1, { health: 72, meter: 54, state: 'jab', attack: 'jab', stateFrame: 5 });
    poseFighter(p2, 700, -1, { health: 81, meter: 38, state: 'crouch', blocking: true, crouching: true });
    if (query.get('hit') === '1') {
      game.sparks.push({ x: 668, y: 478, life: 10, maxLife: 14, kind: 'hit', seed: 0.7 });
    }
    return;
  }

  if (pose === 'special') {
    game.phase = 'fight';
    game.timer = 63;
    poseFighter(p1, 520, 1, { health: 58, meter: 0, state: 'special', attack: 'special', stateFrame: 16 });
    poseFighter(p2, 700, -1, { health: 41, meter: 100, state: 'hitstun', stunFrames: 30, stateFrame: 4, flash: 4 });
    game.sparks.push({ x: 690, y: 470, life: 12, maxLife: 16, kind: 'special', seed: 1.3 });
    return;
  }

  if (pose === 'ko') {
    game.phase = 'roundEnd';
    game.timer = 12;
    game.roundWinnerName = 'Kara';
    poseFighter(p1, 600, 1, { health: 44, meter: 30, state: 'win', stateFrame: 30 });
    poseFighter(p2, 780, -1, { health: 0, meter: 62, state: 'ko', stateFrame: 40 });
    p1.roundsWon = 1;
    return;
  }

  // Unknown pose: fall back to the menu.
  game.phase = 'menu';
  poseFighter(p1, 430, 1);
  poseFighter(p2, 850, -1);
}

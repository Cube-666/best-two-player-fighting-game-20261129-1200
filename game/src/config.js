// Ember Clash — tuning constants.
// One place for every number the fight is balanced on, so a tweak here
// retunes the whole game without touching the state machines.

export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 560;
export const ARENA = { left: 90, right: 1190 };

export const FIGHT = {
  roundTime: 99, // seconds on the round clock
  roundsToWin: 2, // best of 3
  maxHealth: 100,
  maxMeter: 100,
  gravity: 0.9, // px per frame^2
  jumpVelocity: -16.5,
  walkSpeed: 4.6,
  pushback: 6, // px shoved on a blocked hit
  hitstopJab: 3, // frames the action freezes on a jab hit
  hitstopHeavy: 6,
  hitstopSpecial: 9,
  blockstun: 14, // frames a blocked fighter is stuck
  hitstunJab: 12,
  hitstunHeavy: 20,
  hitstunSpecial: 30,
  meterOnHit: 12, // meter the attacker gains for landing a hit
  meterOnBlock: 6, // meter the attacker gains for a blocked hit
  meterOnHurt: 5, // meter the defender gains for taking a hit
  koSlowmoFrames: 70, // slow-motion frames after a KO
};

export const ATTACKS = {
  jab: {
    damage: 6,
    range: 74, // reach in px from the fighter's centre
    startup: 4, // frames before the hit lands
    active: 3, // frames the hitbox is live
    recover: 10, // frames before the fighter can act again
    height: 46,
    yOffset: -78,
  },
  heavy: {
    damage: 12,
    range: 104,
    startup: 11,
    active: 4,
    recover: 20,
    height: 54,
    yOffset: -82,
  },
  special: {
    damage: 22,
    range: 128,
    startup: 14,
    active: 6,
    recover: 26,
    height: 96,
    yOffset: -90,
    meterCost: 100,
  },
};

export const FIGHTER_DEFS = {
  kara: {
    id: 'kara',
    name: 'Kara',
    title: 'Ember Brawler',
    color: '#ff7a2f', // ember orange
    dark: '#c33d12',
    accent: '#ffd23f', // flame yellow
    height: 132, // stocky
    width: 62,
    walkSpeed: 5.0,
    jumpVelocity: -16.5,
    jabScale: 1.0,
    heavyScale: 1.0,
    specialName: 'Ember Uppercut',
    specialColor: '#ff9a3d',
  },
  bryn: {
    id: 'bryn',
    name: 'Bryn',
    title: 'Frost Blade',
    color: '#4fb3ff', // frost blue
    dark: '#1d5fa8',
    accent: '#d8f2ff', // ice white
    height: 158, // tall
    width: 54,
    walkSpeed: 4.2,
    jumpVelocity: -15.5,
    jabScale: 1.15, // longer sword reach
    heavyScale: 1.25,
    specialName: 'Glacier Wave',
    specialColor: '#8fd8ff',
  },
};

export const STAGE = {
  skyTop: '#2b1a3d', // dusk purple
  skyMid: '#7a2e4d',
  skyLow: '#e0784a', // ember horizon
  sunX: 1040,
  sunY: 150,
  sunRadius: 54,
  bridgeY: 600, // deck line under the fighters
  lanternCount: 7,
};

// Ember Clash — game loop, rounds, menus and KO flow.
// Phases: menu -> intro ("ROUND 1", "FIGHT!") -> fight -> roundEnd (K.O.)
// -> matchEnd (winner) -> rematch. The loop runs at 60fps; hit-stop freezes
// it for a few frames on every landed hit, and a KO plays in slow motion.

import { ARENA, FIGHT, GROUND_Y, VIEW } from './config.js';
import { BUTTONS, KEYS, MUTE_KEY, REMATCH_KEY, createInput } from './input.js';
import { applyStun, canAct, createFighter, declareWinner, updateFighter } from './fighters.js';
import { resolveHit, separateFighters } from './combat.js';
import { drawFight, drawMenu, drawMute } from './render.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const input = createInput();
input.attach(canvas);
const audio = createAudio();

const game = {
  phase: 'menu', // menu | intro | fight | roundEnd | matchEnd
  frame: 0,
  timer: FIGHT.roundTime,
  timerAcc: 0,
  round: 1,
  introText: 'ROUND 1',
  introSub: '',
  introFrames: 0,
  roundWinnerName: '',
  matchWinnerName: '',
  hitstop: 0,
  shake: 0,
  koFrames: 0,
  sparks: [],
  p1: createFighter('kara', 430, 1),
  p2: createFighter('bryn', 850, -1),
};

function resetFighters() {
  game.p1 = createFighter('kara', 430, 1);
  game.p2 = createFighter('bryn', 850, -1);
  game.p1.roundsWon = game.p2.roundsWon = 0;
  game.round = 1;
}

function startRound() {
  game.p1.x = 430;
  game.p2.x = 850;
  game.p1.y = game.p2.y = GROUND_Y;
  game.p1.health = game.p2.health = FIGHT.maxHealth;
  game.p1.meter = game.p2.meter = 0;
  game.p1.state = game.p2.state = 'idle';
  game.p1.stateFrame = game.p2.stateFrame = 0;
  game.p1.attack = game.p2.attack = null;
  game.p1.onGround = game.p2.onGround = true;
  game.timer = FIGHT.roundTime;
  game.timerAcc = 0;
  game.sparks = [];
  game.hitstop = 0;
  game.shake = 0;
  game.phase = 'intro';
  game.introText = `ROUND ${game.round}`;
  game.introSub = 'First to 2 rounds takes the match';
  game.introFrames = 0;
  audio.round();
}

function startMatch() {
  resetFighters();
  startRound();
}

function endRound(winner, loser) {
  winner.roundsWon += 1;
  game.roundWinnerName = winner.def.name;
  applyStun(loser, 'ko', 0);
  declareWinner(winner);
  game.phase = 'roundEnd';
  game.koFrames = 0;
  audio.ko();
  if (status) status.textContent = `${winner.def.name} takes round ${game.round}.`;
  if (winner.roundsWon >= FIGHT.roundsToWin) {
    game.matchWinnerName = winner.def.name;
    game.phase = 'matchEnd';
    if (status) status.textContent = `${winner.def.name} wins the match.`;
  }
}

function endRoundByTimeout() {
  const winner = game.p1.health >= game.p2.health ? game.p1 : game.p2;
  const loser = winner === game.p1 ? game.p2 : game.p1;
  endRound(winner, loser);
}

function addSpark(event) {
  game.sparks.push({
    x: event.x,
    y: event.y,
    life: event.kind === 'special' ? 18 : 12,
    maxLife: event.kind === 'special' ? 18 : 12,
    kind: event.type === 'block' ? 'block' : event.kind,
    seed: Math.random() * Math.PI * 2,
  });
}

function moveOf(fighter, keys) {
  let move = 0;
  if (input.isDown(keys.left)) move -= 1;
  if (input.isDown(keys.right)) move += 1;
  // Holding back (toward the edge, away from the opponent) blocks instead
  // of walking: the fighter plants their feet and guards.
  return move;
}

function updateFight() {
  // Hit-stop: freeze the world for a few frames after a landed hit.
  if (game.hitstop > 0) {
    game.hitstop -= 1;
    return;
  }

  // Round clock: one second per 60 frames.
  game.timerAcc += 1;
  if (game.timerAcc >= 60) {
    game.timerAcc = 0;
    game.timer -= 1;
    if (game.timer <= 0) {
      game.timer = 0;
      endRoundByTimeout();
      return;
    }
  }

  const p1Move = moveOf(game.p1, KEYS.p1);
  const p2Move = moveOf(game.p2, KEYS.p2);
  updateFighter(game.p1, game.p2, p1Move, input, input, KEYS.p1);
  updateFighter(game.p2, game.p1, p2Move, input, input, KEYS.p2);
  separateFighters(game.p1, game.p2);

  // Resolve hits both ways (a trade is possible when both swing at once).
  for (const [attacker, defender] of [[game.p1, game.p2], [game.p2, game.p1]]) {
    const event = resolveHit(attacker, defender);
    if (!event) continue;
    addSpark(event);
    game.hitstop = event.hitstop;
    game.shake = Math.max(game.shake, event.shake);
    if (event.type === 'block') audio.block();
    else if (event.kind === 'special') audio.special();
    else if (event.kind === 'heavy') audio.heavy();
    else audio.jab();
    if (event.ko) {
      const loser = defender;
      const winner = attacker;
      endRound(winner, loser);
      return;
    }
  }

  // Sparks fade.
  for (const s of game.sparks) s.life -= 1;
  game.sparks = game.sparks.filter((s) => s.life > 0);
  if (game.shake > 0) game.shake -= 1;
}

function handleClicks() {
  for (const click of input.takeClicks()) {
    audio.unlock();
    const button = input.buttonAt(click.x, click.y);
    if (!button) continue;
    if (button.action === 'start' && game.phase === 'menu') startMatch();
    else if (button.action === 'rematch' && game.phase === 'matchEnd') startMatch();
    else if (button.action === 'mute') audio.toggleMute();
  }
  if (input.wasPressed(MUTE_KEY)) audio.toggleMute();
  if (input.wasPressed(REMATCH_KEY) && (game.phase === 'matchEnd' || game.phase === 'roundEnd')) {
    startMatch();
  }
}

function frame() {
  game.frame += 1;
  handleClicks();

  if (game.phase === 'intro') {
    game.introFrames += 1;
    if (game.introFrames === 50) {
      game.introText = 'FIGHT!';
      game.introSub = '';
    }
    if (game.introFrames >= 80) {
      game.phase = 'fight';
      if (status) status.textContent = `Round ${game.round}. Kara versus Bryn.`;
    }
  } else if (game.phase === 'fight') {
    updateFight();
  } else if (game.phase === 'roundEnd') {
    game.koFrames += 1;
    // Slow-motion KO: the loser stays down, then the next round starts.
    if (game.koFrames >= FIGHT.koSlowmoFrames + 40) {
      game.round += 1;
      startRound();
    }
  } else if (game.phase === 'menu') {
    // Menu idle: the fighters breathe on the bridge; any key starts.
    if (input.anyPressed()) {
      audio.unlock();
      startMatch();
    }
  }

  // Draw with screen shake.
  ctx.save();
  if (game.shake > 0) {
    const mag = game.shake * 0.9;
    ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
  }
  if (game.phase === 'menu') drawMenu(ctx, game);
  else drawFight(ctx, game);
  ctx.restore();
  drawMute(ctx, audio.muted);

  input.endFrame();
  requestAnimationFrame(frame);
}

// ---- Screenshot mode -----------------------------------------------------
// ?shot=menu|fight|special|ko renders one frozen frame and stops: the pose
// is deterministic, so the screenshot is reproducible.
const query = new URLSearchParams(window.location.search);
const shot = query.get('shot');
if (shot) {
  applyShot(game, shot, query);
  ctx.save();
  if (game.phase === 'menu') drawMenu(ctx, game);
  else drawFight(ctx, game);
  ctx.restore();
  drawMute(ctx, false);
  if (status) status.textContent = `Ember Clash screenshot pose: ${shot}.`;
} else {
  requestAnimationFrame(frame);
}

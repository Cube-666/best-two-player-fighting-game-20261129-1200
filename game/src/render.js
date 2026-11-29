// Ember Clash — canvas rendering: stage, fighters, sparks and HUD.
// Everything is drawn with canvas shapes; there are no image assets.
// The stage is a dusk bridge: gradient sky, low sun, layered mountains,
// a plank bridge, and paper lanterns swaying in the wind.

import { ARENA, FIGHT, GROUND_Y, STAGE, VIEW } from './config.js';
import { BUTTONS } from './input.js';

// Deterministic lantern sway: a fixed seed, so screenshots never vary.
function lanternSway(i, frame) {
  return Math.sin(frame * 0.012 + i * 1.7) * 4;
}

function drawSky(ctx, frame) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, STAGE.skyTop);
  sky.addColorStop(0.55, STAGE.skyMid);
  sky.addColorStop(0.85, STAGE.skyLow);
  sky.addColorStop(1, '#3a1f2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Low ember sun with a soft halo.
  const halo = ctx.createRadialGradient(STAGE.sunX, STAGE.sunY, 10, STAGE.sunX, STAGE.sunY, 150);
  halo.addColorStop(0, 'rgba(255, 190, 90, 0.85)');
  halo.addColorStop(0.4, 'rgba(255, 120, 60, 0.35)');
  halo.addColorStop(1, 'rgba(255, 120, 60, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(STAGE.sunX - 160, STAGE.sunY - 160, 320, 320);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(STAGE.sunX, STAGE.sunY, STAGE.sunRadius, 0, Math.PI * 2);
  ctx.fill();

  // A few fixed stars in the upper sky.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  const stars = [[120, 90], [300, 60], [520, 110], [760, 70], [1180, 60], [60, 200], [640, 150]];
  for (const [x, y] of stars) {
    ctx.fillRect(x, y, 3, 3);
  }
  void frame;
}

function drawMountains(ctx) {
  // Far ridge (dark purple), near ridge (deeper), both simple polylines.
  ctx.fillStyle = '#4a2340';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.lineTo(180, 300);
  ctx.lineTo(340, 410);
  ctx.lineTo(520, 290);
  ctx.lineTo(700, 420);
  ctx.lineTo(880, 310);
  ctx.lineTo(1060, 415);
  ctx.lineTo(1280, 330);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#33172e';
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.lineTo(240, 380);
  ctx.lineTo(460, 500);
  ctx.lineTo(720, 390);
  ctx.lineTo(980, 505);
  ctx.lineTo(1280, 400);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
}

function drawBridge(ctx, frame) {
  // Walkway the fighters stand on: a plank strip right under their feet.
  ctx.fillStyle = '#7a5133';
  ctx.fillRect(0, GROUND_Y - 4, VIEW.width, 18);
  ctx.fillStyle = '#8a5f3c';
  for (let x = 0; x < VIEW.width; x += 64) {
    ctx.fillRect(x, GROUND_Y - 4, 60, 5);
    ctx.fillStyle = '#5a3a26';
    ctx.fillRect(x + 60, GROUND_Y - 4, 4, 18);
    ctx.fillStyle = '#8a5f3c';
  }
  // Deck planks below the walkway.
  ctx.fillStyle = '#5a3a26';
  ctx.fillRect(0, STAGE.bridgeY, VIEW.width, 120);
  ctx.fillStyle = '#6d472e';
  for (let x = 0; x < VIEW.width; x += 64) {
    ctx.fillRect(x, STAGE.bridgeY, 60, 14);
    ctx.fillStyle = '#54371f';
    ctx.fillRect(x, STAGE.bridgeY + 14, 60, 3);
    ctx.fillStyle = '#6d472e';
  }
  // Rope rails.
  ctx.strokeStyle = '#8a6a45';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, STAGE.bridgeY - 46);
  ctx.lineTo(VIEW.width, STAGE.bridgeY - 46);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, STAGE.bridgeY - 78);
  ctx.lineTo(VIEW.width, STAGE.bridgeY - 78);
  ctx.stroke();
  // Posts.
  ctx.fillStyle = '#4a2e1c';
  for (let x = 40; x < VIEW.width; x += 160) {
    ctx.fillRect(x, STAGE.bridgeY - 92, 10, 92);
  }
  // Paper lanterns hanging from the top rail, swaying gently.
  for (let i = 0; i < STAGE.lanternCount; i++) {
    const x = 110 + i * 180 + lanternSway(i, frame);
    const lit = i % 2 === 0;
    ctx.strokeStyle = '#3a2415';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, STAGE.bridgeY - 78);
    ctx.lineTo(x, STAGE.bridgeY - 52);
    ctx.stroke();
    ctx.fillStyle = lit ? '#ff9a3d' : '#ffd23f';
    ctx.beginPath();
    ctx.ellipse(x, STAGE.bridgeY - 34, 16, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 180, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x, STAGE.bridgeY - 34, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2415';
    ctx.fillRect(x - 10, STAGE.bridgeY - 56, 20, 4);
    ctx.fillRect(x - 10, STAGE.bridgeY - 16, 20, 4);
  }
  // Arena edge markers (the invisible walls, shown as rope ends).
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(ARENA.left - 4, GROUND_Y - 120, 3, 120);
  ctx.fillRect(ARENA.right + 1, GROUND_Y - 120, 3, 120);
}

function drawStage(ctx, frame) {
  drawSky(ctx, frame);
  drawMountains(ctx);
  drawBridge(ctx, frame);
}

// ---- Fighters -----------------------------------------------------------

function drawFighter(ctx, fighter, frame) {
  const def = fighter.def;
  const h = fighter.crouching ? def.height * 0.72 : def.height;
  const top = fighter.y - h;
  const x = fighter.x;
  const dir = fighter.facing;
  const flash = fighter.flash > 0;

  ctx.save();
  ctx.translate(x, fighter.y);

  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 4, def.width * 0.75, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // KO: lying flat on the walkway, nothing else of the body is drawn.
  if (fighter.state === 'ko') {
    ctx.rotate(dir * 0.1);
    ctx.fillStyle = def.color;
    ctx.fillRect(-def.width, -20, def.width * 2, 20);
    ctx.fillStyle = def.dark;
    ctx.fillRect(-def.width, -20, def.width * 2, 5);
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(dir * (def.width + 10), -10, 13, 0, Math.PI * 2);
    ctx.fill();
    // Dazed eyes.
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(dir * (def.width + 4), -14, 4, 4);
    ctx.fillRect(dir * (def.width + 12), -14, 4, 4);
    ctx.restore();
    return;
  }

  const bob = fighter.state === 'idle' ? Math.sin(frame * 0.08 + (dir === 1 ? 0 : 2)) * 2 : 0;
  const lean = fighter.state === 'walk' ? dir * 4 : fighter.state === 'crouch' ? dir * 6 : 0;
  ctx.translate(lean, bob);

  // Legs.
  ctx.fillStyle = def.dark;
  const legSpread = fighter.state === 'walk' ? 10 : 6;
  ctx.fillRect(-14, -34, 11, 34);
  ctx.fillRect(3 + legSpread - 11, -34, 11, 34);

  // Torso: Kara is broad and stocky, Bryn tall and narrow.
  const torsoW = def.width;
  ctx.fillStyle = flash ? '#ffffff' : def.color;
  ctx.beginPath();
  ctx.moveTo(-torsoW / 2, -34);
  ctx.lineTo(-torsoW / 2 + 4, -h + 26);
  ctx.lineTo(torsoW / 2 - 4, -h + 26);
  ctx.lineTo(torsoW / 2, -34);
  ctx.closePath();
  ctx.fill();
  // Belt sash.
  ctx.fillStyle = flash ? '#ffffff' : def.accent;
  ctx.fillRect(-torsoW / 2, -44, torsoW, 8);

  // Head.
  const headY = -h + 12;
  ctx.fillStyle = flash ? '#ffffff' : '#f2c89b';
  ctx.beginPath();
  ctx.arc(0, headY, 15, 0, Math.PI * 2);
  ctx.fill();
  // Hair / crest: Kara's ember topknot, Bryn's frost ponytail.
  ctx.fillStyle = flash ? '#ffffff' : def.id === 'kara' ? '#ff5a1f' : '#bfe9ff';
  if (def.id === 'kara') {
    ctx.beginPath();
    ctx.arc(0, headY - 10, 9, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-3, headY - 26, 6, 12);
  } else {
    ctx.beginPath();
    ctx.arc(-dir * 2, headY - 8, 10, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-dir * 14 - 4, headY - 6, 8, 26);
  }
  // Eyes: a single determined slit facing the opponent.
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(dir * 4, headY - 2, 6, 3);

  // Arms and the active attack.
  const armY = -h + 34;
  const atk = fighter.attack;
  if (atk) {
    drawAttackArm(ctx, fighter, armY);
  } else if (fighter.blocking) {
    // Guard: both forearms crossed in front.
    ctx.strokeStyle = flash ? '#ffffff' : def.dark;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(-6, armY);
    ctx.lineTo(dir * 26, armY - 6);
    ctx.moveTo(6, armY + 6);
    ctx.lineTo(dir * 26, armY + 12);
    ctx.stroke();
    // Block shimmer.
    ctx.strokeStyle = 'rgba(160, 220, 255, 0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(dir * 30, armY + 2, 22, -1.2, 1.2);
    ctx.stroke();
  } else {
    // Idle guard: fists up.
    ctx.fillStyle = flash ? '#ffffff' : def.dark;
    ctx.beginPath();
    ctx.arc(-10, armY + 4, 7, 0, Math.PI * 2);
    ctx.arc(dir * 18, armY - 2, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // KO: lying flat. Win: one fist raised.
  if (fighter.state === 'win') {
    ctx.strokeStyle = def.dark;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(dir * 8, armY);
    ctx.lineTo(dir * 34, -h - 16);
    ctx.stroke();
    ctx.fillStyle = def.accent;
    ctx.beginPath();
    ctx.arc(dir * 34, -h - 22, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  void top;
}

function drawAttackArm(ctx, fighter, armY) {
  const def = fighter.def;
  const dir = fighter.facing;
  const atk = fighter.attack;
  const f = fighter.stateFrame;
  // Extension grows through startup, peaks during the active frames.
  const startup = atk === 'jab' ? 4 : atk === 'heavy' ? 11 : 14;
  const active = atk === 'jab' ? 3 : atk === 'heavy' ? 4 : 6;
  const progress = f < startup ? f / startup : f < startup + active ? 1 : Math.max(0, 1 - (f - startup - active) / 8);
  const reach = (atk === 'jab' ? 52 : atk === 'heavy' ? 78 : 96) * progress;

  ctx.strokeStyle = def.dark;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(0, armY);
  ctx.lineTo(dir * reach, armY - (atk === 'special' ? 18 : 4));
  ctx.stroke();

  if (atk === 'special') {
    // Kara: a rising flame arc. Bryn: a horizontal ice wave.
    if (def.id === 'kara') {
      const flame = ctx.createRadialGradient(dir * reach, armY - 30, 4, dir * reach, armY - 30, 46);
      flame.addColorStop(0, 'rgba(255, 220, 90, 0.95)');
      flame.addColorStop(0.5, 'rgba(255, 122, 47, 0.8)');
      flame.addColorStop(1, 'rgba(255, 60, 20, 0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.arc(dir * reach, armY - 30, 46, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const wave = ctx.createLinearGradient(0, armY - 26, dir * (reach + 40), armY + 10);
      wave.addColorStop(0, 'rgba(180, 225, 255, 0.95)');
      wave.addColorStop(1, 'rgba(120, 190, 255, 0)');
      ctx.fillStyle = wave;
      ctx.beginPath();
      ctx.moveTo(0, armY - 26);
      ctx.lineTo(dir * (reach + 40), armY - 18);
      ctx.lineTo(dir * (reach + 40), armY + 10);
      ctx.lineTo(0, armY + 2);
      ctx.closePath();
      ctx.fill();
      // Ice shards.
      ctx.fillStyle = 'rgba(220, 245, 255, 0.9)';
      for (let i = 0; i < 4; i++) {
        const sx = dir * (reach * 0.5 + i * 18);
        ctx.beginPath();
        ctx.moveTo(sx, armY - 20 + i * 4);
        ctx.lineTo(sx + dir * 10, armY - 8 + i * 4);
        ctx.lineTo(sx, armY + 4 + i * 3);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else {
    // Fist or sword tip at the end of the arm.
    ctx.fillStyle = def.id === 'kara' ? def.accent : '#e8f6ff';
    ctx.beginPath();
    ctx.arc(dir * reach, armY - 4, atk === 'heavy' ? 11 : 8, 0, Math.PI * 2);
    ctx.fill();
    if (def.id === 'bryn') {
      // Bryn's blade: a pale slash line past the fist.
      ctx.strokeStyle = 'rgba(230, 246, 255, 0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(dir * (reach - 6), armY - 4);
      ctx.lineTo(dir * (reach + 34), armY - 16);
      ctx.stroke();
    }
  }
}

// ---- Sparks, HUD, banners ------------------------------------------------

export function drawSparks(ctx, sparks) {
  for (const s of sparks) {
    const life = s.life / s.maxLife;
    ctx.save();
    ctx.globalAlpha = Math.max(0, life);
    if (s.kind === 'block') {
      ctx.strokeStyle = '#9fd8ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(s.x, s.y, (1 - life) * 26 + 8, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = s.kind === 'special' ? '#ffd23f' : '#ffe9a8';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + s.seed;
        const r = (1 - life) * 30 + 6;
        const px = s.x + Math.cos(a) * r;
        const py = s.y + Math.sin(a) * r;
        ctx.moveTo(px + 5, py);
        ctx.arc(px, py, 5, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();
  }
}

function bar(ctx, x, y, w, h, frac, color, dark) {
  ctx.fillStyle = '#1c1020';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = dark;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, Math.max(0, w * frac), h);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(x, y, Math.max(0, w * frac), 3);
}

export function drawHUD(ctx, game) {
  const { p1, p2, timer, frame } = game;
  const top = 26;
  const barW = 480;
  const barH = 22;

  // Health bars. P1's drains right-to-left (from the centre outward),
  // P2's drains left-to-right, so both shrink toward the timer.
  ctx.fillStyle = '#1c1020';
  ctx.fillRect(40 - 2, top - 2, barW + 4, barH + 4);
  ctx.fillStyle = '#5a1408';
  ctx.fillRect(40, top, barW, barH);
  ctx.fillStyle = '#ff5a3c';
  const p1w = barW * (p1.health / FIGHT.maxHealth);
  ctx.fillRect(40 + barW - p1w, top, p1w, barH);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillRect(40 + barW - p1w, top, p1w, 3);
  bar(ctx, VIEW.width - 40 - barW, top, barW, barH, p2.health / FIGHT.maxHealth, '#3fa9ff', '#0a2a4a');

  // Names + round pips.
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd9a0';
  ctx.fillText('KARA', 44, top + 46);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#bfe9ff';
  ctx.fillText('BRYN', VIEW.width - 44, top + 46);
  for (let i = 0; i < FIGHT.roundsToWin; i++) {
    ctx.fillStyle = i < p1.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(60 + i * 24, top + 66, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i < p2.roundsWon ? '#ffd23f' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(VIEW.width - 60 - i * 24, top + 66, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Round timer in the middle.
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillStyle = '#1c1020';
  ctx.fillText(String(Math.max(0, Math.ceil(timer))), VIEW.width / 2 + 3, top + 40);
  ctx.fillStyle = timer <= 10 ? '#ff5a3c' : '#fff3d6';
  ctx.fillText(String(Math.max(0, Math.ceil(timer))), VIEW.width / 2, top + 37);

  // Super meters along the bottom.
  const meterY = VIEW.height - 34;
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText('SUPER — H for Ember Uppercut', 40, meterY - 8);
  bar(ctx, 40, meterY, 300, 12, p1.meter / FIGHT.maxMeter, '#ffd23f', '#4a3405');
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8fd8ff';
  ctx.fillText('SUPER — O for Glacier Wave', VIEW.width - 40, meterY - 8);
  bar(ctx, VIEW.width - 340, meterY, 300, 12, p2.meter / FIGHT.maxMeter, '#8fd8ff', '#0a2a4a');
  if (p1.meter >= FIGHT.maxMeter) {
    ctx.fillStyle = `rgba(255, 210, 63, ${0.6 + 0.4 * Math.sin(frame * 0.2)})`;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('READY!', 350, meterY + 12);
  }
  if (p2.meter >= FIGHT.maxMeter) {
    ctx.fillStyle = `rgba(143, 216, 255, ${0.6 + 0.4 * Math.sin(frame * 0.2)})`;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('READY!', VIEW.width - 350, meterY + 12);
  }
}

function banner(ctx, text, sub, color) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 96px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(text, VIEW.width / 2 + 5, 305);
  ctx.fillStyle = color;
  ctx.fillText(text, VIEW.width / 2, 300);
  if (sub) {
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillStyle = '#fff3d6';
    ctx.fillText(sub, VIEW.width / 2, 350);
  }
  ctx.restore();
}

export function drawMenu(ctx, game) {
  drawStage(ctx, game.frame);
  // Title.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 92px system-ui, sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillText('EMBER CLASH', VIEW.width / 2 + 5, 205);
  const grad = ctx.createLinearGradient(0, 130, 0, 210);
  grad.addColorStop(0, '#ffd23f');
  grad.addColorStop(1, '#ff7a2f');
  ctx.fillStyle = grad;
  ctx.fillText('EMBER CLASH', VIEW.width / 2, 200);
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('A local two-player fighting game — one screen, one keyboard', VIEW.width / 2, 248);
  ctx.restore();

  // The two fighters posing on the bridge.
  drawFighter(ctx, game.p1, game.frame);
  drawFighter(ctx, game.p2, game.frame);

  // Start button.
  const bw = 320;
  const bh = 64;
  const bx = VIEW.width / 2 - bw / 2;
  const by = 420;
  BUTTONS.start.rect = { x: bx, y: by, w: bw, h: bh };
  ctx.fillStyle = '#ff7a2f';
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = '#1c1020';
  ctx.font = 'bold 28px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('START FIGHT', VIEW.width / 2, by + 42);

  // Controls card.
  ctx.fillStyle = 'rgba(20, 10, 24, 0.72)';
  ctx.fillRect(240, 510, 800, 150);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('P1 — KARA (ember)', 270, 542);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Move A / D · Jump W · Block S · Jab F · Heavy G · Special H', 270, 570);
  ctx.fillStyle = '#bfe9ff';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText('P2 — BRYN (frost)', 270, 606);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '17px system-ui, sans-serif';
  ctx.fillText('Move ← / → · Jump ↑ · Block ↓ · Jab K · Heavy L · Special O', 270, 634);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('First to win 2 rounds takes the match · R rematches · M mutes', VIEW.width / 2, 688);
}

export function drawFight(ctx, game) {
  drawStage(ctx, game.frame);
  drawFighter(ctx, game.p1, game.frame);
  drawFighter(ctx, game.p2, game.frame);
  drawSparks(ctx, game.sparks);
  drawHUD(ctx, game);

  if (game.phase === 'intro') {
    banner(ctx, game.introText, game.introSub, '#ffd23f');
  } else if (game.phase === 'roundEnd') {
    banner(ctx, 'K.O.', `${game.roundWinnerName} takes the round`, '#ff5a3c');
  } else if (game.phase === 'matchEnd') {
    banner(ctx, `${game.matchWinnerName.toUpperCase()} WINS`, 'Press R or click REMATCH to fight again', '#ffd23f');
    const bw = 320;
    const bh = 56;
    const bx = VIEW.width / 2 - bw / 2;
    const by = 400;
    BUTTONS.rematch.rect = { x: bx, y: by, w: bw, h: bh };
    ctx.fillStyle = '#ff7a2f';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#1c1020';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('REMATCH  (R)', VIEW.width / 2, by + 37);
  }
}

// Mute toggle, top-right corner under the health bar, clear of the meters.
export function drawMute(ctx, muted) {
  BUTTONS.mute.rect = { x: VIEW.width - 118, y: 104, w: 96, h: 30 };
  ctx.fillStyle = 'rgba(20, 10, 24, 0.7)';
  ctx.fillRect(VIEW.width - 118, 104, 96, 30);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(muted ? 'SOUND: OFF' : 'SOUND: ON', VIEW.width - 70, 124);
}

export { drawFighter, drawStage };

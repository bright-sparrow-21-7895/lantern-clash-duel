/**
 * main.js — Lantern Clash game loop and state machine.
 *
 * Screens: 'title' → 'intro' (round banner) → 'fight' → 'roundEnd'
 * (K.O. banner) → next round or 'matchEnd'. The loop runs at the browser's
 * refresh rate with a fixed 60 Hz simulation step. Hit-stop freezes the
 * simulation for a few frames after a hit lands.
 *
 * Deterministic staging for screenshots: open the page with
 *   ?scene=fight   — mid-fight, both fighters trading blows, sparks flying
 *   ?scene=clash   — both attacking at once, a big spark burst between them
 *   ?scene=special — Pip's jumping fan whirl against Momo's heavy sweep
 *   ?scene=ko      — round over: K.O. banner, Momo wins the round
 * Staged scenes freeze the simulation so the screenshot is stable.
 */

import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  INTRO_FRAMES,
  KO_BANNER_FRAMES,
  ROUND_SECONDS,
} from './config.js';
import { createFighter, resetFighterForRound, stepFighter } from './fighters.js';
import { awardRound, resolveAttack, roundWinner, spawnSparks, stepParticles } from './combat.js';
import { attachKeyboard, clearPresses, createInput, readPlayer, wasPressed } from './input.js';
import { createAudio } from './audio.js';
import {
  drawBanner,
  drawFighter,
  drawHud,
  drawMatchEnd,
  drawParticles,
  drawStage,
  drawTitle,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;

const audio = createAudio();
const input = createInput();

/** The whole match state in one object. */
const game = {
  screen: 'title',
  p1: createFighter('momo', 'left'),
  p2: createFighter('pip', 'right'),
  particles: [],
  roundNumber: 1,
  /** Frames left in the 60-second round (60 fps). */
  timerFrames: ROUND_SECONDS * 60,
  introTimer: 0,
  koTimer: 0,
  hitStop: 0,
  /** 'p1' | 'p2' | 'draw' | null while the round is live. */
  roundWinner: null,
  matchWinner: null,
  /** True while a staged screenshot scene holds the simulation still. */
  staged: false,
  frame: 0,
};

attachKeyboard(input, (code) => {
  audio.unlock();
  if (code === 'Enter') {
    if (game.screen === 'title') startMatch();
  }
});

canvas.addEventListener('click', () => {
  audio.unlock();
  if (game.screen === 'title') startMatch();
});

/** Start a fresh match from the title screen. */
function startMatch() {
  game.p1 = createFighter('momo', 'left');
  game.p2 = createFighter('pip', 'right');
  game.particles = [];
  game.roundNumber = 1;
  game.matchWinner = null;
  startRound();
  clearPresses(input);
}

/** Start one round: reset positions and health, show the intro banner. */
function startRound() {
  resetFighterForRound(game.p1);
  resetFighterForRound(game.p2);
  game.particles = [];
  game.timerFrames = ROUND_SECONDS * 60;
  game.roundWinner = null;
  game.introTimer = INTRO_FRAMES;
  game.koTimer = 0;
  game.hitStop = 0;
  game.screen = 'intro';
  audio.play('round');
}

/** End the current round: banner, pips, then the next round or match end. */
function endRound(winner) {
  game.roundWinner = winner;
  game.koTimer = KO_BANNER_FRAMES;
  game.screen = 'roundEnd';
  const loser = winner === 'p1' ? game.p2 : winner === 'p2' ? game.p1 : null;
  if (loser) {
    loser.state = 'ko';
    loser.health = 0;
  }
  const matchOver = awardRound(winner, game.p1, game.p2);
  audio.play('ko');
  if (matchOver) {
    const champ = winner === 'p1' ? game.p1 : game.p2;
    champ.state = 'win';
    game.matchWinner = champ;
  }
}

/** One fixed simulation step (1/60 s) while a round is being fought. */
function stepFight() {
  if (game.hitStop > 0) {
    game.hitStop -= 1;
    return;
  }

  const p1Input = readPlayer(input, 'p1');
  const p2Input = readPlayer(input, 'p2');
  stepFighter(game.p1, p1Input, game.p2);
  stepFighter(game.p2, p2Input, game.p1);

  const hit1 = resolveAttack(game.p1, game.p2, game.particles);
  const hit2 = resolveAttack(game.p2, game.p1, game.particles);
  for (const hit of [hit1, hit2]) {
    if (!hit) continue;
    game.hitStop = hit.hitStop;
    audio.play(hit.blocked ? 'block' : hit.kind === 'heavy' ? 'heavy' : 'hit');
  }
  stepParticles(game.particles);

  game.timerFrames -= 1;
  const winner = roundWinner(game.p1, game.p2, game.timerFrames / 60);
  if (winner) endRound(winner);
}

/** Advance the state machine one frame. */
function step() {
  game.frame += 1;
  if (game.staged) return;
  if (game.screen === 'title') {
    // Enter / click is handled by the keyboard tap handler and the canvas
    // click listener above; nothing to step on the title screen.
    return;
  }
  if (game.screen === 'intro') {
    game.introTimer -= 1;
    if (game.introTimer <= 0) game.screen = 'fight';
    return;
  }
  if (game.screen === 'fight') {
    stepFight();
    return;
  }
  if (game.screen === 'roundEnd') {
    stepParticles(game.particles);
    game.koTimer -= 1;
    if (game.koTimer <= 0) {
      if (game.matchWinner) {
        game.screen = 'matchEnd';
      } else {
        game.roundNumber += 1;
        startRound();
      }
    }
    return;
  }
  if (game.screen === 'matchEnd') {
    if (wasPressed(input, 'KeyR')) startMatch();
  }
}

/** Draw the current screen. */
function render() {
  drawStage(ctx, game.frame);
  drawParticles(ctx, game.particles);
  drawFighter(ctx, game.p1, game.frame);
  drawFighter(ctx, game.p2, game.frame);

  if (game.screen === 'title') {
    drawTitle(ctx, game.frame);
    return;
  }
  drawHud(ctx, game.p1, game.p2, Math.max(0, game.timerFrames / 60), game.roundNumber);
  if (game.screen === 'intro') {
    drawBanner(ctx, `ROUND ${game.roundNumber}`, 'First to 2 rounds wins the match');
  } else if (game.screen === 'roundEnd') {
    const name = game.roundWinner === 'p1' ? 'MOMO' : game.roundWinner === 'p2' ? 'PIP' : 'DRAW';
    drawBanner(ctx, game.roundWinner === 'draw' ? 'DRAW' : 'K.O.!', `${name} takes round ${game.roundNumber}`, '#ff5a3c');
  } else if (game.screen === 'matchEnd' && game.matchWinner) {
    drawMatchEnd(ctx, game.matchWinner.def.name, game.frame);
  }
}

let lastTime = 0;
let accumulator = 0;

/** The animation loop: fixed 60 Hz steps, render every frame. */
function loop(timestamp) {
  requestAnimationFrame(loop);
  if (!lastTime) lastTime = timestamp;
  accumulator += Math.min(100, timestamp - lastTime);
  lastTime = timestamp;
  while (accumulator >= 1000 / 60) {
    accumulator -= 1000 / 60;
    step();
  }
  render();
}

/**
 * Stage a fixed scene for screenshots. Each scene sets the fighters'
 * positions, health, timer and a spark burst, then freezes the simulation
 * so the rendered frame is stable and readable at a glance.
 */
function stageScene(scene) {
  game.screen = 'fight';
  game.staged = true;
  const p1 = game.p1;
  const p2 = game.p2;
  if (scene === 'fight') {
    p1.x = 520;
    p2.x = 780;
    p1.health = 78;
    p2.health = 64;
    p1.state = 'attack';
    p1.attackKind = 'light';
    p1.attackPhase = 'active';
    p2.state = 'block';
    p2.blocking = true;
    game.timerFrames = 42 * 60;
    spawnSparks(game.particles, 700, 470, 14, '#ffd166');
  } else if (scene === 'clash') {
    p1.x = 560;
    p2.x = 720;
    p1.health = 88;
    p2.health = 85;
    p1.state = 'attack';
    p1.attackKind = 'heavy';
    p1.attackPhase = 'active';
    p2.state = 'attack';
    p2.attackKind = 'heavy';
    p2.attackPhase = 'active';
    game.timerFrames = 51 * 60;
    spawnSparks(game.particles, 640, 470, 22, '#ffd166');
    spawnSparks(game.particles, 640, 470, 10, '#9fd8ff');
  } else if (scene === 'special') {
    p1.x = 480;
    p2.x = 760;
    p2.y = 470;
    p2.vy = -6;
    p1.health = 70;
    p2.health = 58;
    p1.state = 'attack';
    p1.attackKind = 'heavy';
    p1.attackPhase = 'active';
    p2.state = 'attack';
    p2.attackKind = 'heavy';
    p2.attackPhase = 'active';
    game.timerFrames = 33 * 60;
    spawnSparks(game.particles, 660, 420, 16, '#ff7bac');
  } else if (scene === 'ko') {
    p1.x = 520;
    p2.x = 820;
    p1.health = 46;
    p2.health = 0;
    p1.state = 'win';
    p1.roundsWon = 1;
    p2.state = 'ko';
    game.roundWinner = 'p1';
    game.screen = 'roundEnd';
    game.timerFrames = 12 * 60;
    spawnSparks(game.particles, 800, 480, 12, '#ffd166');
  }
  render();
}

// Read ?scene=... from the URL, if present, and stage it immediately.
const params = new URLSearchParams(window.location.search);
const scene = params.get('scene');
if (scene) stageScene(scene);

requestAnimationFrame(loop);

// Expose the match state for headless play-testing (read-only from outside).
window.__lanternClash = game;

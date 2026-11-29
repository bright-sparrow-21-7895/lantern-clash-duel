/**
 * render.js — everything drawn on the canvas.
 *
 * All art is drawn in code: no image files. The stage is a lantern-lit
 * night market — deep blue sky, a paper moon, strings of glowing lanterns,
 * food stalls and a stone-flagged ground. The fighters are drawn as
 * distinct silhouettes: Momo the bao chef (tall, orange, chef's hat, long
 * ladle) and Pip the kite dancer (slim, teal, flowing ribbons, folding fan).
 * The HUD draws two mirrored health bars, round pips, the round timer and
 * the fighters' names, plus the title screen, round intro and K.O. banner.
 */

import { ARENA_LEFT, ARENA_RIGHT, CANVAS_HEIGHT, CANVAS_WIDTH, GROUND_Y } from './config.js';

/** Warm lantern colours cycled across the stage. */
const LANTERN_COLOURS = ['#ff5a3c', '#ffb020', '#ff7bac', '#ffd166', '#ff8c42'];

/** Draw the night-market stage: sky, moon, lantern strings, stalls, ground. */
export function drawStage(ctx, frame) {
  // Sky: deep indigo fading to warm dusk at the horizon.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, '#171233');
  sky.addColorStop(0.55, '#2c1b4d');
  sky.addColorStop(1, '#59331f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y + 4);

  // Paper moon: one warm disc with a soft halo.
  const moonGlow = ctx.createRadialGradient(1080, 96, 20, 1080, 96, 90);
  moonGlow.addColorStop(0, 'rgba(255, 238, 194, 0.35)');
  moonGlow.addColorStop(1, 'rgba(255, 238, 194, 0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(1080, 96, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(1080, 96, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(247, 215, 116, 0.5)';
  ctx.beginPath();
  ctx.arc(1068, 88, 8, 0, Math.PI * 2);
  ctx.arc(1092, 106, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  const stars = [[120, 70], [260, 44], [420, 90], [640, 52], [820, 80], [180, 150], [520, 130]];
  for (const [sx, sy] of stars) {
    ctx.fillRect(sx, sy, 3, 3);
  }

  // Distant rooftops with upturned eaves.
  ctx.fillStyle = '#1d1538';
  drawRoofline(ctx, 0, 470, 1280, 150);

  // Food stalls with striped awnings and warm windows.
  drawStall(ctx, 30, 470, 190, '#7a2d1e', '#e8632c');
  drawStall(ctx, 1060, 462, 190, '#123f3a', '#2ec4b6');
  drawStall(ctx, 880, 486, 130, '#3a2a12', '#ffb020');

  // Two strings of paper lanterns swaying gently.
  drawLanternString(ctx, 60, 150, 560, 210, frame, 0);
  drawLanternString(ctx, 720, 130, 1220, 190, frame, 2);

  // Ground: dark stone flags with a warm pool of lantern light.
  const ground = ctx.createLinearGradient(0, GROUND_Y, 0, CANVAS_HEIGHT);
  ground.addColorStop(0, '#4a3428');
  ground.addColorStop(1, '#241a14');
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.strokeStyle = 'rgba(255, 190, 90, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.stroke();
  const glow = ctx.createRadialGradient(640, GROUND_Y, 40, 640, GROUND_Y, 520);
  glow.addColorStop(0, 'rgba(255, 176, 32, 0.20)');
  glow.addColorStop(1, 'rgba(255, 176, 32, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  // Flag seams.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 1;
  for (let x = 40; x < CANVAS_WIDTH; x += 130) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 14);
    ctx.lineTo(x - 18, CANVAS_HEIGHT);
    ctx.stroke();
  }
}

function drawRoofline(ctx, x, y, width, height) {
  ctx.beginPath();
  ctx.moveTo(x, y + height);
  ctx.lineTo(x, y + 60);
  for (let rx = x; rx < x + width; rx += 160) {
    ctx.lineTo(rx + 40, y + 18);
    ctx.lineTo(rx + 80, y + 60);
    ctx.lineTo(rx + 120, y + 30);
    ctx.lineTo(rx + 160, y + 60);
  }
  ctx.lineTo(x + width, y + height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 176, 32, 0.5)';
  for (let rx = x + 30; rx < x + width; rx += 160) {
    ctx.fillRect(rx, y + 78, 26, 30);
  }
}

function drawStall(ctx, x, y, width, wallColour, awningColour) {
  ctx.fillStyle = wallColour;
  ctx.fillRect(x, y, width, GROUND_Y - y);
  ctx.fillStyle = awningColour;
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + width + 8, y);
  ctx.lineTo(x + width - 6, y - 26);
  ctx.lineTo(x + 6, y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x + 14, y + 34, width - 28, 40);
  ctx.fillStyle = 'rgba(120, 40, 10, 0.8)';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('· 夜 市 ·', x + width / 2, y + 60);
}

function drawLanternString(ctx, x1, y1, x2, y2, frame, offset) {
  ctx.strokeStyle = 'rgba(255, 220, 150, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 46, x2, y2);
  ctx.stroke();
  const count = 6;
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const lx = x1 + (x2 - x1) * t;
    const ly = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * 40;
    const sway = Math.sin(frame / 45 + offset + i) * 3;
    drawLantern(ctx, lx + sway, ly, LANTERN_COLOURS[(i + offset) % LANTERN_COLOURS.length]);
  }
}

function drawLantern(ctx, x, y, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, 17, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 20, 0, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(x, y, 11, 21, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(x - 7, y - 24, 14, 5);
  ctx.fillRect(x - 7, y + 19, 14, 5);
  const glow = ctx.createRadialGradient(x, y, 4, x, y, 46);
  glow.addColorStop(0, 'rgba(255, 200, 90, 0.28)');
  glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 46, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draw one fighter. The pose changes with state: idle sway, walk bob,
 * jump tuck, attack reach (weapon extended), block (weapon raised as a
 * shield), hit (recoil), ko (lying flat) and win (arms up, little hop).
 */
export function drawFighter(ctx, fighter, frame) {
  const def = fighter.def;
  const facing = fighter.facing;
  const h = def.height;
  const w = def.width;
  const feetY = fighter.y;
  const bob = fighter.state === 'walk' ? Math.sin(frame / 5) * 3 : Math.sin(frame / 40) * 2;

  // Soft shadow stays on the ground even while the fighter is airborne,
  // shrinking and fading the higher they jump.
  const airHeight = Math.max(0, GROUND_Y - feetY);
  const shadowScale = Math.max(0.45, 1 - airHeight / 500);
  ctx.fillStyle = `rgba(0, 0, 0, ${0.4 * shadowScale})`;
  ctx.beginPath();
  ctx.ellipse(fighter.x, GROUND_Y + 4, w * 0.62 * shadowScale, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(fighter.x, feetY);
  ctx.scale(facing, 1);

  if (fighter.state === 'ko') {
    drawKnockedOut(ctx, def);
    ctx.restore();
    return;
  }

  const hop = fighter.state === 'win' ? -Math.abs(Math.sin(frame / 12)) * 14 : 0;
  const lean = fighter.state === 'hit' ? -0.22 : fighter.state === 'attack' ? 0.14 : 0.05;
  ctx.translate(0, hop + bob * 0.4);
  ctx.rotate(lean);

  if (def.id === 'momo') drawMomo(ctx, fighter, frame);
  else drawPip(ctx, fighter, frame);

  ctx.restore();
}

/** Momo: tall chef, white hat, orange apron, long ladle as his weapon. */
function drawMomo(ctx, fighter, frame) {
  const def = fighter.def;
  const h = def.height;
  // Legs.
  ctx.fillStyle = '#3a2a22';
  ctx.fillRect(-16, -46, 13, 46);
  ctx.fillRect(4, -46, 13, 46);
  // Apron body.
  ctx.fillStyle = def.body;
  ctx.beginPath();
  ctx.moveTo(-24, -108);
  ctx.lineTo(24, -108);
  ctx.lineTo(28, -44);
  ctx.lineTo(-28, -44);
  ctx.closePath();
  ctx.fill();
  // Apron front panel and trim.
  ctx.fillStyle = def.accent;
  ctx.fillRect(-18, -100, 36, 52);
  ctx.fillStyle = def.trim;
  ctx.fillRect(-18, -52, 36, 5);
  // Head and chef's hat.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(2, -122, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8ea';
  ctx.beginPath();
  ctx.arc(2, -134, 16, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -138, 32, 8);
  // Eyes and moustache.
  ctx.fillStyle = '#241a14';
  ctx.fillRect(8, -126, 4, 4);
  ctx.fillRect(12, -114, 12, 3);
  // Arms and the long-handled ladle.
  const attacking = fighter.state === 'attack';
  const active = attacking && fighter.attackPhase === 'active';
  const reach = attacking ? (active ? 78 : 46) : 30;
  const armY = -96;
  ctx.strokeStyle = def.skin;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, armY);
  ctx.lineTo(reach * 0.62, armY + 6);
  ctx.stroke();
  // Ladle: long handle and a round bowl.
  ctx.strokeStyle = '#c9a35c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(reach * 0.5, armY + 6);
  ctx.lineTo(reach, armY + 2);
  ctx.stroke();
  ctx.fillStyle = '#e8c97a';
  ctx.beginPath();
  ctx.arc(reach + 8, armY + 2, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(reach + 8, armY + 2, 6, 0, Math.PI * 2);
  ctx.fill();
  // Back arm, tucked when blocking.
  ctx.strokeStyle = def.skin;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, armY + 4);
  ctx.lineTo(fighter.state === 'block' ? 22 : -14, armY + (fighter.state === 'block' ? -16 : 22));
  ctx.stroke();
  // Block shield: the ladle bowl held up in front.
  if (fighter.state === 'block') {
    ctx.fillStyle = 'rgba(159, 216, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(34, -96, 26, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.strokeStyle = '#9fd8ff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  void frame;
}

/** Pip: slim kite dancer, teal dress, pink ribbons, folding fan weapon. */
function drawPip(ctx, fighter, frame) {
  const def = fighter.def;
  const h = def.height;
  const flutter = Math.sin(frame / 8) * 4;
  // Legs, one forward.
  ctx.fillStyle = '#2a1f33';
  ctx.fillRect(-12, -40, 10, 40);
  ctx.fillRect(4, -40, 10, 34);
  // Flowing dress.
  ctx.fillStyle = def.body;
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.lineTo(14, -96);
  ctx.lineTo(26, -38);
  ctx.lineTo(-26, -38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = def.trim;
  ctx.beginPath();
  ctx.moveTo(-26, -38);
  ctx.lineTo(26, -38);
  ctx.lineTo(20, -28);
  ctx.lineTo(-20, -28);
  ctx.closePath();
  ctx.fill();
  // Ribbons trailing behind.
  ctx.strokeStyle = def.trim;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -88);
  ctx.quadraticCurveTo(-38, -70 + flutter, -52, -46 + flutter);
  ctx.stroke();
  ctx.strokeStyle = def.accent;
  ctx.beginPath();
  ctx.moveTo(-8, -78);
  ctx.quadraticCurveTo(-34, -56 - flutter, -46, -30 - flutter);
  ctx.stroke();
  // Head, hair bun and kite pin.
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(2, -110, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(-2, -120, 11, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2, -128, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = def.trim;
  ctx.fillRect(-8, -132, 12, 3);
  ctx.fillStyle = '#241a14';
  ctx.fillRect(8, -113, 4, 4);
  // Arms and the folding fan.
  const attacking = fighter.state === 'attack';
  const active = attacking && fighter.attackPhase === 'active';
  const reach = attacking ? (active ? 62 : 38) : 26;
  const armY = -88;
  ctx.strokeStyle = def.skin;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, armY);
  ctx.lineTo(reach * 0.6, armY + 4);
  ctx.stroke();
  // Open fan: a half-disc of pink paper with ribs.
  ctx.save();
  ctx.translate(reach + 6, armY + 2);
  ctx.rotate(attacking ? -0.25 : 0.15);
  ctx.fillStyle = def.trim;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, 26, -Math.PI / 2.4, Math.PI / 2.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(i * 0.35) * 26, Math.sin(i * 0.35) * 26);
    ctx.stroke();
  }
  ctx.restore();
  // Back arm.
  ctx.strokeStyle = def.skin;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-4, armY + 4);
  ctx.lineTo(fighter.state === 'block' ? 20 : -12, armY + (fighter.state === 'block' ? -14 : 20));
  ctx.stroke();
  if (fighter.state === 'block') {
    ctx.fillStyle = 'rgba(159, 216, 255, 0.35)';
    ctx.beginPath();
    ctx.arc(30, -88, 22, -Math.PI / 2, Math.PI / 2);
    ctx.fill();
    ctx.strokeStyle = '#9fd8ff';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
}

/** A knocked-out fighter lies flat on the ground, stars circling. */
function drawKnockedOut(ctx, def) {
  ctx.rotate(0);
  ctx.fillStyle = def.body;
  ctx.beginPath();
  ctx.ellipse(-8, -12, 52, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = def.skin;
  ctx.beginPath();
  ctx.arc(48, -12, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a14';
  ctx.fillRect(44, -16, 3, 3);
  ctx.fillRect(50, -16, 3, 3);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦ ✦', 48, -34);
}

/** Draw spark particles as short glowing streaks. */
export function drawParticles(ctx, particles) {
  for (const p of particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.strokeStyle = p.colour;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

/** Draw the HUD: names, mirrored health bars, round pips and the timer. */
export function drawHud(ctx, p1, p2, timerSeconds, roundNumber) {
  const barY = 26;
  const barHeight = 22;
  const barWidth = 480;
  const leftX = 48;
  const rightX = CANVAS_WIDTH - 48 - barWidth;

  drawHealthBar(ctx, leftX, barY, barWidth, barHeight, p1.health, 'left');
  drawHealthBar(ctx, rightX, barY, barWidth, barHeight, p2.health, 'right');

  // Names under the bars.
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`${p1.def.name} · ${p1.def.title}`, leftX, barY + 48);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7ce8dc';
  ctx.fillText(`${p2.def.name} · ${p2.def.title}`, CANVAS_WIDTH - 48, barY + 48);

  // Round pips under each name.
  drawPips(ctx, leftX, barY + 62, p1.roundsWon, '#ffd166');
  drawPips(ctx, CANVAS_WIDTH - 48, barY + 62, p2.roundsWon, '#7ce8dc', true);

  // Timer in a round badge in the middle.
  ctx.fillStyle = '#241a2e';
  ctx.beginPath();
  ctx.arc(CANVAS_WIDTH / 2, 44, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = timerSeconds <= 10 ? '#ff5a3c' : '#fff3d6';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.ceil(timerSeconds)), CANVAS_WIDTH / 2, 46);
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`ROUND ${roundNumber}`, CANVAS_WIDTH / 2, 92);
}

function drawHealthBar(ctx, x, y, width, height, health, side) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x - 3, y - 3, width + 6, height + 6);
  const ratio = Math.max(0, health / 100);
  const fillWidth = width * ratio;
  const grad = ctx.createLinearGradient(x, y, x + width, y);
  if (side === 'left') {
    grad.addColorStop(0, '#ffb020');
    grad.addColorStop(1, '#ff5a3c');
  } else {
    grad.addColorStop(0, '#2ec4b6');
    grad.addColorStop(1, '#7ce8dc');
  }
  ctx.fillStyle = '#3a2430';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = grad;
  if (side === 'left') ctx.fillRect(x, y, fillWidth, height);
  else ctx.fillRect(x + width - fillWidth, y, fillWidth, height);
  // Segment ticks.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  for (let i = 1; i < 5; i += 1) ctx.fillRect(x + (width / 5) * i, y, 2, height);
  // Low-health flash.
  if (ratio > 0 && ratio < 0.25) {
    ctx.fillStyle = 'rgba(255, 90, 60, 0.35)';
    ctx.fillRect(x, y, width, height);
  }
}

function drawPips(ctx, x, y, wins, colour, rightAligned) {
  for (let i = 0; i < 2; i += 1) {
    const px = rightAligned ? x - i * 26 - 10 : x + i * 26 + 10;
    ctx.beginPath();
    ctx.arc(px, y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < wins ? colour : 'rgba(255, 255, 255, 0.18)';
    ctx.fill();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

/** Big centre banner text with a dark backing strip. */
export function drawBanner(ctx, line1, line2, colour) {
  ctx.fillStyle = 'rgba(20, 10, 30, 0.72)';
  ctx.fillRect(0, 250, CANVAS_WIDTH, 150);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(0, 250, CANVAS_WIDTH, 4);
  ctx.fillRect(0, 396, CANVAS_WIDTH, 4);
  ctx.textAlign = 'center';
  ctx.fillStyle = colour || '#fff3d6';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText(line1, CANVAS_WIDTH / 2, 330);
  if (line2) {
    ctx.font = 'bold 30px sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText(line2, CANVAS_WIDTH / 2, 378);
  }
}

/** Title screen: game name, characters, move list and how to start. */
export function drawTitle(ctx, frame) {
  ctx.fillStyle = 'rgba(16, 8, 28, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('· N I G H T   M A R K E T   L A N T E R N   F E S T I V A L ·', CANVAS_WIDTH / 2, 120);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 96px sans-serif';
  ctx.fillText('LANTERN CLASH', CANVAS_WIDTH / 2, 216);
  ctx.fillStyle = '#ff7bac';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('MOMO the bao chef  vs  PIP the kite dancer', CANVAS_WIDTH / 2, 262);

  // Move list, two columns.
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('PLAYER 1 — MOMO', 400, 330);
  ctx.fillText('PLAYER 2 — PIP', 880, 330);
  ctx.font = '19px sans-serif';
  ctx.fillStyle = '#fff3d6';
  const p1Lines = ['A / D — move', 'W — jump', 'S — block (hold)', 'F — ladle jab (light)', 'G — ladle sweep (heavy)'];
  const p2Lines = ['← / → — move', '↑ — jump', '↓ — block (hold)', 'K — fan flick (light)', 'L — fan whirl (heavy)'];
  p1Lines.forEach((line, i) => ctx.fillText(line, 400, 364 + i * 30));
  p2Lines.forEach((line, i) => ctx.fillText(line, 880, 364 + i * 30));

  ctx.fillStyle = '#7ce8dc';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('First to win 2 rounds takes the match · 60-second rounds', CANVAS_WIDTH / 2, 556);
  const pulse = 0.55 + Math.sin(frame / 18) * 0.45;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('PRESS ENTER OR CLICK TO FIGHT', CANVAS_WIDTH / 2, 612);
  ctx.globalAlpha = 1;
}

/** Match-end screen: winner name and how to play again. */
export function drawMatchEnd(ctx, winnerName, frame) {
  ctx.fillStyle = 'rgba(16, 8, 28, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText('· MATCH RESULT ·', CANVAS_WIDTH / 2, 210);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 88px sans-serif';
  ctx.fillText(`${winnerName} WINS!`, CANVAS_WIDTH / 2, 320);
  ctx.fillStyle = '#7ce8dc';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('The lanterns cheer for the champion of the night market.', CANVAS_WIDTH / 2, 372);
  const pulse = 0.55 + Math.sin(frame / 18) * 0.45;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('PRESS R TO PLAY AGAIN', CANVAS_WIDTH / 2, 470);
  ctx.globalAlpha = 1;
}

export { ARENA_LEFT, ARENA_RIGHT };

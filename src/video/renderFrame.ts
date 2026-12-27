import {
  drawBlockyCharacter,
  LEO_PALETTE,
  MAX_PALETTE,
} from './drawCharacters';
import {
  getActiveCaption,
  getActiveScene,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from './timeline';

const W = VIDEO_WIDTH;
const H = VIDEO_HEIGHT;

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function easeOutCubic(u: number): number {
  const x = clamp(u, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOut(u: number): number {
  const x = clamp(u, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function lerp(a: number, b: number, u: number): number {
  return a + (b - a) * clamp(u, 0, 1);
}

function isBlink(t: number, offset = 0): boolean {
  const cycle = (t + offset) % 3.6;
  return cycle > 3.46 && cycle < 3.6;
}

/**
 * Renders one deterministic frame of "No Sleep Town" at virtual 1080x1920 resolution.
 */
export function renderVideoFrame(
  ctx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  t: number,
  options?: { showCaptions?: boolean }
) {
  const showCaptions = options?.showCaptions ?? true;
  const scaleX = targetW / W;
  const scaleY = targetH / H;

  ctx.save();
  ctx.scale(scaleX, scaleY);

  // Base fallback fill so there are NEVER blank frames
  ctx.fillStyle = '#0D1022';
  ctx.fillRect(0, 0, W, H);

  const scene = getActiveScene(t);
  const caption = getActiveCaption(t);
  const sceneDur = Math.max(0.001, scene.end - scene.start);
  const u = clamp((t - scene.start) / sceneDur, 0, 1);

  switch (scene.id) {
    case 'hook_town':
      renderHookTownScene(ctx, t, u);
      break;
    case 'speaker_warning':
      renderSpeakerScene(ctx, t, u);
      break;
    case 'max_exhausted':
      renderMaxBedroomScene(ctx, t, u, { withLeo: false });
      break;
    case 'leo_warning':
      renderMaxBedroomScene(ctx, t, u, { withLeo: true, captionSpeaker: caption?.speaker });
      break;
    case 'forgotten_photo':
      renderPhotoScene(ctx, t, u);
      break;
    case 'empty_bedrooms':
      renderEmptyBedroomsScene(ctx, t, u);
      break;
    case 'clock_stops':
      renderClockAndWhisperScene(ctx, t, u);
      break;
    case 'mirror_twist':
      renderMirrorTwistScene(ctx, t, u, caption?.speaker);
      break;
    case 'part_two':
      renderPartTwoScene(ctx, t, u);
      break;
  }

  // Smooth dip/whoosh flashes between major cuts (very subtle, never blank)
  const cutTimes = [10.75, 19.25, 27.35, 40.7, 49.65, 53.45, 61.15, 78.4];
  for (const ct of cutTimes) {
    const dt = Math.abs(t - ct);
    if (dt < 0.22) {
      const a = (1 - dt / 0.22) * 0.42;
      ctx.fillStyle = `rgba(10, 12, 24, ${a})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Subtle ambient vignette across entire video
  const vig = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.25, W / 2, H * 0.5, H * 0.68);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,6,14,0.68)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Foreground drifting dust motes for continuous depth
  drawDustMotes(ctx, t, scene.id === 'mirror_twist' ? 0.55 : 0.35);

  // Subtle crimson twist flash at 72.11s ("But it was smiling.")
  if (t >= 72.05 && t <= 73.15) {
    const f = Math.max(0, 1 - (t - 72.05) / 1.1);
    ctx.fillStyle = `rgba(200, 38, 62, ${f * 0.45})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Kinetic captions (placed strictly in lower safe third so faces are NEVER covered)
  if (showCaptions && caption && scene.id !== 'part_two') {
    drawKineticCaption(ctx, t, caption.text, caption.highlight, caption.accent, caption.speaker);
  }

  // Quiet top brand bar only on hook/ending
  if (t < 3.0) {
    const alpha = clamp(1 - (t - 2.2) / 0.8, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#F8D826';
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MIDNIGHT · 12:00 AM', W / 2, 138);
    ctx.restore();
  }

  ctx.restore();
}

function drawNightSky(ctx: CanvasRenderingContext2D, t: number, moonY = 390, moonScale = 1) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#090C1B');
  sky.addColorStop(0.5, '#171C3A');
  sky.addColorStop(1, '#101428');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  // Stars
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 239) % W);
    const sy = ((i * 173) % 860) + 40;
    const twinkle = 0.45 + 0.55 * Math.sin(t * 2.2 + i * 1.7);
    ctx.fillStyle = `rgba(240, 244, 255, ${twinkle * 0.7})`;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 3 === 0 ? 3.2 : 2), 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing full moon
  const glow = ctx.createRadialGradient(W / 2, moonY, 40 * moonScale, W / 2, moonY, 310 * moonScale);
  glow.addColorStop(0, 'rgba(255, 244, 200, 0.35)');
  glow.addColorStop(0.5, 'rgba(224, 159, 62, 0.08)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(W / 2, moonY, 310 * moonScale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F7F1D8';
  ctx.beginPath();
  ctx.arc(W / 2, moonY, 128 * moonScale, 0, Math.PI * 2);
  ctx.fill();

  // Subtle moon craters
  ctx.fillStyle = 'rgba(200, 192, 165, 0.42)';
  ctx.beginPath();
  ctx.arc(W / 2 - 36 * moonScale, moonY - 22 * moonScale, 26 * moonScale, 0, Math.PI * 2);
  ctx.arc(W / 2 + 44 * moonScale, moonY + 18 * moonScale, 18 * moonScale, 0, Math.PI * 2);
  ctx.arc(W / 2 + 12 * moonScale, moonY - 46 * moonScale, 12 * moonScale, 0, Math.PI * 2);
  ctx.fill();

  // Drifting flat clouds (parallax)
  const drift = (t * 14) % (W + 460);
  drawCloud(ctx, drift - 260, moonY + 60, 1.1);
  drawCloud(ctx, ((drift + 580) % (W + 460)) - 260, moonY - 70, 0.85);
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = 'rgba(24, 30, 58, 0.82)';
  ctx.beginPath();
  ctx.roundRect(-140, -16, 280, 52, 26);
  ctx.arc(-50, -24, 46, 0, Math.PI * 2);
  ctx.arc(36, -18, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTownHouses(
  ctx: CanvasRenderingContext2D,
  lightsOnProgress: number,
  clockAngle: number,
  offsetX = 0
) {
  ctx.save();
  ctx.translate(offsetX, 0);

  // Far misty hills
  ctx.fillStyle = '#12162E';
  ctx.beginPath();
  ctx.moveTo(-200, 1420);
  ctx.quadraticCurveTo(220, 1180, 540, 1340);
  ctx.quadraticCurveTo(880, 1160, 1280, 1400);
  ctx.lineTo(1280, 1920);
  ctx.lineTo(-200, 1920);
  ctx.closePath();
  ctx.fill();

  // Ground street band
  ctx.fillStyle = '#0E1120';
  ctx.fillRect(-200, 1420, 1480, 500);

  // Houses left & right + center clock tower
  const houses = [
    { x: -120, y: 1030, w: 220, h: 420, rows: 3, cols: 2, seed: 0 },
    { x: 110, y: 1090, w: 240, h: 360, rows: 2, cols: 2, seed: 1 },
    { x: 720, y: 1070, w: 240, h: 380, rows: 2, cols: 2, seed: 2 },
    { x: 960, y: 1000, w: 220, h: 450, rows: 3, cols: 2, seed: 3 },
  ];

  // Center Town Clock Tower
  ctx.fillStyle = '#1D223D';
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 8;
  ctx.fillRect(410, 740, 260, 710);
  ctx.strokeRect(410, 740, 260, 710);

  // Spire roof
  ctx.beginPath();
  ctx.moveTo(390, 740);
  ctx.lineTo(540, 545);
  ctx.lineTo(690, 740);
  ctx.closePath();
  ctx.fillStyle = '#14182D';
  ctx.fill();
  ctx.stroke();

  // Clock dial
  const cx = 540;
  const cy = 890;
  const r = 82;
  ctx.fillStyle = lightsOnProgress > 0.3 ? '#FFF2C6' : '#CBD3E0';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hour tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18));
    ctx.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.stroke();
  }
  // Minute + hour hands
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx, cy - 42); // Hour straight up 12
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(clockAngle) * 58, cy - Math.cos(clockAngle) * 58);
  ctx.stroke();

  // Side Houses & glowing windows
  for (const h of houses) {
    ctx.fillStyle = '#232844';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#090B15';
    ctx.fillRect(h.x, h.y, h.w, h.h);
    ctx.strokeRect(h.x, h.y, h.w, h.h);

    // Pitched roof
    ctx.beginPath();
    ctx.moveTo(h.x - 18, h.y);
    ctx.lineTo(h.x + h.w / 2, h.y - 90);
    ctx.lineTo(h.x + h.w + 18, h.y);
    ctx.closePath();
    ctx.fillStyle = '#15192E';
    ctx.fill();
    ctx.stroke();

    // Windows ripple on!
    const winW = 54;
    const winH = 74;
    const gapX = (h.w - h.cols * winW) / (h.cols + 1);
    const gapY = 58;
    let idx = 0;
    for (let row = 0; row < h.rows; row++) {
      for (let col = 0; col < h.cols; col++) {
        const threshold = (h.seed * 0.14 + idx * 0.08) * 0.7;
        const on = lightsOnProgress > threshold;
        const wx = h.x + gapX + col * (winW + gapX);
        const wy = h.y + 46 + row * (winH + gapY);

        if (on) {
          ctx.save();
          ctx.fillStyle = 'rgba(248, 216, 38, 0.25)';
          ctx.beginPath();
          ctx.arc(wx + winW / 2, wy + winH / 2, 72, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = on ? '#F8D826' : '#131629';
        ctx.fillRect(wx, wy, winW, winH);
        ctx.lineWidth = 5;
        ctx.strokeRect(wx, wy, winW, winH);
        idx++;
      }
    }
  }

  // Street lamps
  for (const lx of [340, 740]) {
    ctx.strokeStyle = '#0B0D18';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(lx, 1450);
    ctx.lineTo(lx, 1210);
    ctx.stroke();

    if (lightsOnProgress > 0.15) {
      const lg = ctx.createRadialGradient(lx, 1210, 6, lx, 1210, 120);
      lg.addColorStop(0, 'rgba(248, 216, 38, 0.6)');
      lg.addColorStop(1, 'rgba(248, 216, 38, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, 1210, 120, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = lightsOnProgress > 0.15 ? '#FFF3B0' : '#2C324E';
    ctx.beginPath();
    ctx.arc(lx, 1210, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function renderHookTownScene(ctx: CanvasRenderingContext2D, t: number, u: number) {
  // Fast dramatic opening zoom + micro shake in first 1.5s!
  const zoom = t < 2.0 ? lerp(1.38, 1.04, easeOutCubic(t / 2.0)) : lerp(1.04, 1.18, u);
  const shake = t < 0.7 ? (1 - t / 0.7) * 18 : 0;
  const sx = Math.sin(t * 60) * shake;
  const sy = Math.cos(t * 53) * shake;

  ctx.save();
  ctx.translate(W / 2 + sx, H * 0.56 + sy);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.56);

  drawNightSky(ctx, t, 370, 1.0);
  // Lights snap on cleanly at t = 8.2s!
  const lightsOn = t < 8.15 ? 0 : clamp((t - 8.15) / 1.4, 0, 1);
  // Clock hand approaches 12:00 midnight!
  const clockAngle = t < 6.5 ? -0.35 + (t / 6.5) * 0.35 : 0;
  drawTownHouses(ctx, lightsOn, clockAngle);

  // Subtle midnight amber burst flash right at 8.2s
  if (t >= 8.15 && t <= 9.0) {
    const f = Math.max(0, 1 - (t - 8.15) / 0.85);
    ctx.fillStyle = `rgba(248, 216, 38, ${f * 0.25})`;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }

  ctx.restore();
}

function renderSpeakerScene(ctx: CanvasRenderingContext2D, t: number, u: number) {
  drawNightSky(ctx, t, 330, 0.9);

  // Whip-in parallax pan
  const zoom = lerp(1.18, 1.04, easeOutCubic(u));
  const shake = t >= 15.65 && t <= 18.7 ? Math.sin(t * 48) * 5 : 0;

  ctx.save();
  ctx.translate(W / 2 + shake, H * 0.45);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.45);

  // Utility pole
  ctx.fillStyle = '#14182D';
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 10;
  ctx.fillRect(280, 380, 56, 1540);
  ctx.strokeRect(280, 380, 56, 1540);
  ctx.fillRect(140, 480, 420, 26);

  // Power cables sweeping across sky
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 540);
  ctx.quadraticCurveTo(180, 620, 308, 492);
  ctx.quadraticCurveTo(720, 620, 1080, 480);
  ctx.stroke();

  // Pulsing crimson sound waves during "Warning! Nobody is allowed to sleep tonight."
  const isWarning = t >= 14.8 && t <= 18.9;
  for (let i = 0; i < 4; i++) {
    const phase = ((t * (isWarning ? 1.8 : 0.7)) + i * 0.25) % 1;
    const rad = 80 + phase * 520;
    const alpha = (1 - phase) * (isWarning ? 0.8 : 0.25);
    ctx.strokeStyle = `rgba(225, 58, 78, ${alpha})`;
    ctx.lineWidth = isWarning ? 14 : 6;
    ctx.beginPath();
    ctx.arc(540, 660, rad, -0.55, 0.85);
    ctx.stroke();
  }

  // Megaphone horn body
  ctx.save();
  ctx.translate(330, 630);
  ctx.rotate(0.18);
  ctx.fillStyle = '#2A314C';
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(240, -135);
  ctx.lineTo(240, 135);
  ctx.lineTo(0, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red glowing bell inside horn
  ctx.fillStyle = isWarning ? '#FF4D5E' : '#8F2835';
  ctx.beginPath();
  ctx.ellipse(240, 0, 36, 135, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crisp WARNING text tag when speaker blasts
  if (isWarning) {
    const pulse = 0.94 + 0.06 * Math.sin(t * 20);
    ctx.save();
    ctx.translate(540, 330);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = '#C83E4D';
    ctx.strokeStyle = '#090B15';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(-210, -48, 420, 96, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 50px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⚠ WARNING', 0, 2);
    ctx.restore();
  }

  // Silhouettes standing awake below
  const streetY = 1480;
  ctx.fillStyle = '#0D1020';
  ctx.fillRect(0, streetY, W, H - streetY);
  for (const px of [210, 440, 720, 880]) {
    drawTownSilhouette(ctx, px, streetY + 10, t);
  }

  ctx.restore();
}

function drawTownSilhouette(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 1.8 + x) * 3);
  ctx.fillStyle = '#0B0E1D';
  ctx.fillRect(-30, -170, 60, 170);
  ctx.beginPath();
  ctx.arc(0, -210, 36, 0, Math.PI * 2);
  ctx.fill();
  // Tiny glowing awake eyes
  ctx.fillStyle = '#F8D826';
  ctx.beginPath();
  ctx.arc(-11, -212, 4, 0, Math.PI * 2);
  ctx.arc(11, -212, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBedroomBackground(ctx: CanvasRenderingContext2D, t: number, dimRed = 0) {
  // Wall gradient (flat editorial indigo)
  const wall = ctx.createLinearGradient(0, 0, 0, 1380);
  wall.addColorStop(0, '#1B203D');
  wall.addColorStop(1, '#262C50');
  ctx.fillStyle = wall;
  ctx.fillRect(-100, -100, W + 200, 1560);

  // Subtle vertical wallpaper stripes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let x = 0; x < W; x += 96) {
    ctx.fillRect(x, 0, 36, 1380);
  }

  // Floor planks
  ctx.fillStyle = '#14172B';
  ctx.fillRect(-100, 1380, W + 200, 660);
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-100, 1380);
  ctx.lineTo(W + 100, 1380);
  ctx.stroke();

  // Tall bedroom window on left showing bright moonlit sky
  ctx.fillStyle = '#101530';
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 10;
  ctx.fillRect(92, 260, 330, 520);
  ctx.strokeRect(92, 260, 330, 520);

  // Moon through window
  ctx.fillStyle = '#F7F1D8';
  ctx.beginPath();
  ctx.arc(210, 410, 56, 0, Math.PI * 2);
  ctx.fill();

  // Window cross panes
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(257, 260);
  ctx.lineTo(257, 780);
  ctx.moveTo(92, 520);
  ctx.lineTo(422, 520);
  ctx.stroke();

  // Angled moonlight rays across floor
  const ray = ctx.createLinearGradient(180, 400, 740, 1450);
  ray.addColorStop(0, 'rgba(248, 240, 200, 0.14)');
  ray.addColorStop(1, 'rgba(248, 240, 200, 0)');
  ctx.fillStyle = ray;
  ctx.beginPath();
  ctx.moveTo(92, 780);
  ctx.lineTo(422, 780);
  ctx.lineTo(900, 1480);
  ctx.lineTo(310, 1480);
  ctx.closePath();
  ctx.fill();

  // Tall wall mirror on right side (foreshadowing the twist!)
  ctx.fillStyle = '#1E2542';
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 10;
  ctx.fillRect(720, 380, 260, 740);
  ctx.strokeRect(720, 380, 260, 740);
  // Subtle glass reflection diagonal stripes
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.moveTo(730, 560);
  ctx.lineTo(970, 390);
  ctx.lineTo(970, 460);
  ctx.lineTo(730, 630);
  ctx.closePath();
  ctx.fill();

  // Bedside lamp warm glow
  const lampPulse = 0.85 + 0.15 * Math.sin(t * 6);
  const lampG = ctx.createRadialGradient(540, 980, 12, 540, 980, 300);
  lampG.addColorStop(0, `rgba(248, 216, 38, ${0.22 * lampPulse})`);
  lampG.addColorStop(1, 'rgba(248, 216, 38, 0)');
  ctx.fillStyle = lampG;
  ctx.beginPath();
  ctx.arc(540, 980, 300, 0, Math.PI * 2);
  ctx.fill();

  if (dimRed > 0) {
    ctx.fillStyle = `rgba(180, 28, 52, ${dimRed})`;
    ctx.fillRect(-100, -100, W + 200, H + 200);
  }
}

function renderMaxBedroomScene(
  ctx: CanvasRenderingContext2D,
  t: number,
  u: number,
  opts: { withLeo: boolean; captionSpeaker?: string }
) {
  const zoom = opts.withLeo ? lerp(1.04, 1.14, easeInOut(u)) : lerp(1.0, 1.09, easeInOut(u));
  const panX = opts.withLeo ? lerp(-24, 16, easeInOut(u)) : 0;

  ctx.save();
  ctx.translate(W / 2 + panX, H * 0.56);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.56);

  drawBedroomBackground(ctx, t, opts.withLeo && t >= 32.0 && t <= 37.8 ? 0.14 : 0);

  if (!opts.withLeo) {
    // Max standing exhausted in his bedroom
    drawBlockyCharacter(ctx, MAX_PALETTE, {
      x: 540,
      y: 1410,
      scale: 1.24,
      t,
      expression: 'tired',
      pose: t > 24.5 ? 'tiredHold' : 'stand',
      blink: isBlink(t, 0.4),
      headTilt: Math.sin(t * 1.4) * 3.5,
      talking: opts.captionSpeaker === 'MAX',
    });
  } else {
    // Leo enters urgently from left
    const leoEnter = easeOutCubic(clamp((t - 27.35) / 0.85, 0, 1));
    const leoX = lerp(90, 315, leoEnter);
    const maxTalking =
      (t >= 28.7 && t <= 30.75) || (t >= 39.0 && t <= 40.35);
    const leoTalking =
      (t >= 32.0 && t <= 33.45) || (t >= 34.65 && t <= 37.65);

    drawBlockyCharacter(ctx, LEO_PALETTE, {
      x: leoX,
      y: 1425,
      scale: 1.04,
      t,
      expression: t >= 32.0 && t <= 37.8 ? 'panicked' : 'neutral',
      pose: leoTalking ? 'point' : 'stand',
      talking: leoTalking,
      blink: isBlink(t, 1.3),
      headTilt: leoTalking ? -3 : 0,
      sweat: t >= 32.0 && t <= 37.8,
    });

    drawBlockyCharacter(ctx, MAX_PALETTE, {
      x: 735,
      y: 1425,
      scale: 1.06,
      t,
      expression:
        t >= 34.65 && t <= 37.8
          ? 'shocked'
          : t >= 28.7 && t <= 31.2
          ? 'tired'
          : 'neutral',
      pose: maxTalking ? 'wave' : 'stand',
      talking: maxTalking,
      blink: isBlink(t, 0.2),
      headTilt: t >= 38.8 ? 4 : -2,
    });
  }

  ctx.restore();
}

function renderPhotoScene(ctx: CanvasRenderingContext2D, t: number, u: number) {
  // Background warm dark bedroom wall
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#14182D');
  bg.addColorStop(1, '#232844');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Beat 1: Max laughs first (40.7 – 44.3s), then Beat 2: push straight into dusty photo frame (44.3 – 49.65s)
  if (t < 44.3) {
    const zoom = lerp(1.06, 1.18, easeInOut((t - 40.7) / 3.6));
    ctx.save();
    ctx.translate(W / 2, H * 0.56);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H * 0.56);

    drawBedroomBackground(ctx, t);
    drawBlockyCharacter(ctx, MAX_PALETTE, {
      x: 540,
      y: 1410,
      scale: 1.24,
      t,
      expression: t < 43.1 ? 'laugh' : 'shocked',
      pose: 'stand',
      blink: isBlink(t, 0.9),
      headTilt: t < 43.1 ? Math.sin(t * 9) * 3 : -4,
    });
    ctx.restore();
    return;
  }

  // Close-up of the eerie fading framed photograph
  const pu = clamp((t - 44.3) / 5.35, 0, 1);
  const zoom = lerp(0.92, 1.14, easeOutCubic(pu));
  const fadeGirl = clamp((t - 46.5) / 2.2, 0.15, 0.85);

  ctx.save();
  ctx.translate(W / 2, H * 0.48);
  ctx.scale(zoom, zoom);

  // Amber spotlight behind frame
  const sp = ctx.createRadialGradient(0, 0, 80, 0, 0, 560);
  sp.addColorStop(0, 'rgba(224, 159, 62, 0.34)');
  sp.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sp;
  ctx.beginPath();
  ctx.arc(0, 0, 560, 0, Math.PI * 2);
  ctx.fill();

  // Wooden frame
  ctx.fillStyle = '#4B3224';
  ctx.strokeStyle = '#090B15';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(-340, -400, 680, 800, 26);
  ctx.fill();
  ctx.stroke();

  // Aged cream photo matte
  ctx.fillStyle = '#D9CFBA';
  ctx.fillRect(-288, -348, 576, 696);
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 8;
  ctx.strokeRect(-288, -348, 576, 696);

  // Photo sky backdrop
  ctx.fillStyle = '#6D7A8C';
  ctx.fillRect(-284, -344, 568, 500);
  ctx.fillStyle = '#4A5463';
  ctx.fillRect(-284, 156, 568, 188);

  // Leo smiling in photo (left)
  drawBlockyCharacter(ctx, LEO_PALETTE, {
    x: -115,
    y: 280,
    scale: 0.62,
    t: 0,
    expression: 'neutral',
    pose: 'stand',
  });

  // Missing Sister fading/glitching eerily (right)
  ctx.save();
  ctx.globalAlpha = 1 - fadeGirl * 0.72;
  const glitchX = Math.sin(t * 28) > 0.72 ? 8 : 0;
  ctx.translate(120 + glitchX, 270);
  // Flat 2D blocky cartoon sister
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 6;
  // Hair & ponytail
  ctx.fillStyle = '#3B2836';
  ctx.beginPath();
  ctx.arc(0, -280, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Head
  ctx.fillStyle = '#E8AE82';
  ctx.beginPath();
  ctx.roundRect(-58, -320, 116, 112, 16);
  ctx.fill();
  ctx.stroke();
  // Eyes & smile
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.arc(-22, -264, 9, 0, Math.PI * 2);
  ctx.arc(22, -264, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -242, 18, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();
  // Coral sweater dress
  ctx.fillStyle = '#C83E4D';
  ctx.fillRect(-62, -206, 124, 138);
  ctx.strokeRect(-62, -206, 124, 138);
  ctx.fillStyle = '#242938';
  ctx.fillRect(-52, -68, 42, 68);
  ctx.fillRect(10, -68, 42, 68);
  ctx.restore();

  // White ghostly question static over her face
  ctx.fillStyle = `rgba(255, 255, 255, ${fadeGirl * 0.45})`;
  ctx.beginPath();
  ctx.arc(120, 18, 92, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function renderEmptyBedroomsScene(ctx: CanvasRenderingContext2D, t: number, u: number) {
  ctx.fillStyle = '#0D1022';
  ctx.fillRect(0, 0, W, H);

  // Parallax pan across 3 identical eerily empty bedrooms
  const panX = lerp(0, -1080, easeInOut(u));

  for (let i = 0; i < 3; i++) {
    const rx = i * 540 + panX * 0.5 + 120;
    ctx.save();
    ctx.translate(rx, 460);

    // Room cutout card
    ctx.fillStyle = '#1B203B';
    ctx.strokeStyle = '#070914';
    ctx.lineWidth = 10;
    ctx.fillRect(0, 0, 440, 680);
    ctx.strokeRect(0, 0, 440, 680);

    // Window moonlight slab
    ctx.fillStyle = '#252E54';
    ctx.fillRect(46, 70, 160, 210);
    ctx.strokeRect(46, 70, 160, 210);

    const beam = ctx.createLinearGradient(120, 280, 260, 600);
    beam.addColorStop(0, 'rgba(190, 210, 255, 0.22)');
    beam.addColorStop(1, 'rgba(190, 210, 255, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(46, 280);
    ctx.lineTo(206, 280);
    ctx.lineTo(390, 640);
    ctx.lineTo(140, 640);
    ctx.closePath();
    ctx.fill();

    // Empty untouched bed
    ctx.fillStyle = '#2D3456';
    ctx.fillRect(80, 480, 290, 130);
    ctx.strokeRect(80, 480, 290, 130);
    // Flat untouched pillow
    ctx.fillStyle = '#D6D9E2';
    ctx.beginPath();
    ctx.roundRect(102, 448, 108, 42, 14);
    ctx.fill();
    ctx.stroke();

    // Subtle pulsing crimson tint frame label
    ctx.fillStyle = '#E13A4E';
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`ROOM 0${i + 1} · EMPTY`, 220, 725);
    ctx.restore();
  }
}

function renderClockAndWhisperScene(ctx: CanvasRenderingContext2D, t: number, u: number) {
  if (t < 57.6) {
    // Dramatic clock tower close-up: ticks twice then STOPS DEAD at 56.05s!
    const stopped = t >= 56.05;
    const zoom = lerp(1.02, 1.24, easeOutCubic(clamp((t - 53.45) / 2.6, 0, 1)));
    const shake = stopped && t < 56.45 ? (1 - (t - 56.05) / 0.4) * 20 : 0;

    ctx.save();
    ctx.translate(W / 2 + Math.sin(t * 70) * shake, H * 0.44);
    ctx.scale(zoom, zoom);

    // Background glow
    const bg = ctx.createRadialGradient(0, 0, 80, 0, 0, 720);
    bg.addColorStop(0, stopped ? 'rgba(200, 38, 62, 0.35)' : 'rgba(248, 216, 38, 0.16)');
    bg.addColorStop(1, '#0A0D1C');
    ctx.fillStyle = bg;
    ctx.fillRect(-W, -H, W * 2, H * 2);

    // Giant clock face
    ctx.fillStyle = stopped ? '#FFE7EA' : '#FFF4C8';
    ctx.strokeStyle = '#090B15';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.arc(0, 0, 310, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ticks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 240, Math.sin(a) * 240);
      ctx.lineTo(Math.cos(a) * 282, Math.sin(a) * 282);
      ctx.lineWidth = i % 3 === 0 ? 16 : 8;
      ctx.stroke();
    }

    // Hour hand locked at 12
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -170);
    ctx.stroke();

    // Second hand ticks in 1s discrete steps, then FREEZES dead!
    let secAngle = 0;
    if (t < 54.3) secAngle = -0.35;
    else if (t < 54.9) secAngle = -0.22;
    else if (t < 55.5) secAngle = -0.11;
    else secAngle = 0;

    ctx.strokeStyle = stopped ? '#C83E4D' : '#141414';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(0, 36);
    ctx.lineTo(Math.sin(secAngle) * 245, -Math.cos(secAngle) * 245);
    ctx.stroke();

    // Shockwave ring on exact stop!
    if (stopped) {
      const su = clamp((t - 56.05) / 0.85, 0, 1);
      ctx.strokeStyle = `rgba(225, 58, 78, ${1 - su})`;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.arc(0, 0, 310 + su * 240, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
    return;
  }

  // Beat 2: Whisper waves sweep behind Max's head!
  drawBedroomBackground(ctx, t, 0.16);
  for (let i = 0; i < 3; i++) {
    const p = ((t * 1.4) + i * 0.33) % 1;
    ctx.strokeStyle = `rgba(225, 58, 78, ${(1 - p) * 0.55})`;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(540, 620, 130 + p * 340, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawBlockyCharacter(ctx, MAX_PALETTE, {
    x: 540,
    y: 1410,
    scale: 1.24,
    t,
    expression: 'scared',
    pose: 'tremble',
    sweat: true,
    headTilt: Math.sin(t * 6) * 4,
  });
}

function renderMirrorTwistScene(
  ctx: CanvasRenderingContext2D,
  t: number,
  u: number,
  captionSpeaker?: string
) {
  const revealedSmile = t >= 72.05;
  const zoom = lerp(1.0, revealedSmile ? 1.26 : 1.12, easeInOut(u));
  const shake = revealedSmile && t < 73.2 ? Math.sin(t * 65) * 14 : 0;

  ctx.save();
  ctx.translate(W / 2 + shake, H * 0.48);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.48);

  // Dark claustrophobic indigo/crimson wall
  const wall = ctx.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, '#0C0E1D');
  wall.addColorStop(1, revealedSmile ? '#2B0F1A' : '#181C34');
  ctx.fillStyle = wall;
  ctx.fillRect(-100, -100, W + 200, H + 200);

  // Tall ornate mirror frame centered directly behind/beside Max
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(175, 190, 730, 1060, 34);
  ctx.fillStyle = revealedSmile ? '#1E1118' : '#151B30';
  ctx.fill();
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#3B425E';
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#090B15';
  ctx.stroke();

  // Clip Reflection Max strictly INSIDE the mirror glass!
  ctx.clip();

  // Cold eerie glow inside glass
  const gg = ctx.createRadialGradient(540, 640, 40, 540, 640, 480);
  gg.addColorStop(0, revealedSmile ? 'rgba(200, 38, 62, 0.34)' : 'rgba(130, 165, 220, 0.16)');
  gg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gg;
  ctx.fillRect(175, 190, 730, 1060);

  // Reflection Max — exact same hoodie & hair, creepy ear-to-ear smile after 72.05s!
  const reflScale = revealedSmile ? lerp(1.38, 1.56, clamp((t - 72.05) / 5.5, 0, 1)) : 1.32;
  drawBlockyCharacter(ctx, MAX_PALETTE, {
    x: 540,
    y: 1385,
    scale: reflScale,
    t,
    expression: revealedSmile ? 'creepySmile' : 'neutral',
    pose: 'stand',
    facing: -1,
    blink: false, // NEVER blinks!
    talking: captionSpeaker === 'REFLECTION',
    isReflection: true,
    headTilt: revealedSmile ? 6 : 0,
  });

  // Diagonal glass sheen
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(150, 460);
  ctx.lineTo(940, 180);
  ctx.lineTo(940, 290);
  ctx.lineTo(150, 570);
  ctx.closePath();
  ctx.fill();

  // Creeping condensation mist on "See you when you sleep."
  if (t >= 76.2) {
    const mu = clamp((t - 76.2) / 2.2, 0, 1);
    const mist = ctx.createLinearGradient(0, 1250, 0, 400);
    mist.addColorStop(0, `rgba(215, 225, 245, ${mu * 0.55})`);
    mist.addColorStop(1, 'rgba(215, 225, 245, 0)');
    ctx.fillStyle = mist;
    ctx.fillRect(175, 190, 730, 1060);
  }
  ctx.restore();

  // Foreground Real Max (bottom-left corner trembling & NOT smiling!)
  if (t >= 67.2) {
    const slideIn = easeOutCubic(clamp((t - 67.2) / 0.7, 0, 1));
    drawBlockyCharacter(ctx, MAX_PALETTE, {
      x: lerp(-120, 215, slideIn),
      y: 1470,
      scale: 0.86,
      t,
      expression: 'scared',
      pose: 'tremble',
      sweat: true,
      blink: isBlink(t, 0.7),
      headTilt: -6,
    });
  }

  ctx.restore();
}

function renderPartTwoScene(ctx: CanvasRenderingContext2D, t: number, u: number) {
  ctx.fillStyle = '#090B16';
  ctx.fillRect(0, 0, W, H);

  // Subtle crimson silhouette glow behind title
  const pulse = 0.8 + 0.2 * Math.sin(t * 7);
  const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 520);
  g.addColorStop(0, `rgba(200, 38, 62, ${0.42 * pulse})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Faint ghostly smiling reflection silhouette
  ctx.save();
  ctx.globalAlpha = 0.28;
  drawBlockyCharacter(ctx, MAX_PALETTE, {
    x: W / 2,
    y: 1540,
    scale: 1.48,
    t,
    expression: 'creepySmile',
    isReflection: true,
  });
  ctx.restore();

  // Crisp end-card title
  const pop = easeOutCubic(clamp(u * 3.5, 0, 1));
  ctx.save();
  ctx.translate(W / 2, H * 0.44);
  ctx.scale(lerp(0.84, 1.0, pop), lerp(0.84, 1.0, pop));
  ctx.fillStyle = '#F8D826';
  ctx.font = '800 132px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 20;
  ctx.strokeStyle = '#090B15';
  ctx.strokeText('PART 2?', 0, 0);
  ctx.fillText('PART 2?', 0, 0);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 38px "DM Sans", sans-serif';
  ctx.fillText('Comment if you stayed awake', 0, 118);
  ctx.restore();
}

function drawDustMotes(ctx: CanvasRenderingContext2D, t: number, opacity: number) {
  ctx.save();
  for (let i = 0; i < 18; i++) {
    const x = (i * 197 + Math.sin(t * 0.4 + i) * 45) % W;
    const y = (i * 211 - t * (16 + (i % 5) * 6)) % H;
    const wy = y < 0 ? y + H : y;
    const a = (0.3 + 0.7 * Math.sin(t * 1.4 + i)) * opacity;
    ctx.fillStyle = `rgba(255, 248, 220, ${a})`;
    ctx.beginPath();
    ctx.arc(x, wy, (i % 3) + 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawKineticCaption(
  ctx: CanvasRenderingContext2D,
  _t: number,
  text: string,
  highlight?: string,
  accent: 'yellow' | 'crimson' | 'none' = 'yellow',
  speaker?: string
) {
  ctx.save();

  const accentHex = accent === 'crimson' ? '#FF4D5E' : '#F8D826';
  const yCenter = 1585;

  // Quiet speaker tag above caption (only when character speaking, not narrator)
  if (speaker && speaker !== 'NARRATOR') {
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = accent === 'crimson' ? '#FF7582' : '#F8D826';
    ctx.fillText(speaker, W / 2, yCenter - 86);
  }

  // Wrap cleanly into max 2 lines so captions NEVER clip!
  ctx.font = '800 72px "Bricolage Grotesque", sans-serif';
  ctx.textBaseline = 'middle';
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > 900 && current) {
      lines.push(current);
      current = w;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineH = 88;
  const startY = yCenter - ((lines.length - 1) * lineH) / 2;

  lines.forEach((line, li) => {
    const ly = startY + li * lineH;
    const lineWords = line.split(' ');
    const totalW = ctx.measureText(line).width;
    let cursorX = W / 2 - totalW / 2;
    ctx.textAlign = 'left';

    for (let wi = 0; wi < lineWords.length; wi++) {
      const word = lineWords[wi];
      const suffix = wi < lineWords.length - 1 ? ' ' : '';
      const isHighlighted =
        Boolean(highlight) &&
        highlight!
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .includes(word.toUpperCase().replace(/[^A-Z0-9]/g, ''));

      // Heavy dark cartoon outline + shadow for razor-sharp readability
      ctx.lineWidth = 18;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(9, 11, 21, 0.96)';
      ctx.strokeText(word, cursorX, ly);

      ctx.fillStyle = isHighlighted ? accentHex : '#FFFFFF';
      ctx.fillText(word, cursorX, ly);

      cursorX += ctx.measureText(word + suffix).width;
    }
  });

  ctx.restore();
}

import { drawBlockyCharacter } from './drawCharacters';
import { getLighthouseCaption, getLighthouseScene } from './lighthouseTimeline';
import { VIDEO_HEIGHT, VIDEO_WIDTH } from './timeline';

const W = VIDEO_WIDTH;
const H = VIDEO_HEIGHT;

const VIKRAM_PALETTE = {
  hoodie: '#5E6B47', // Weathered olive raincoat hoodie
  hair: '#6B6F7A',
  skin: '#DC9F72',
  iris: '#2B2118',
  pants: '#222833',
  sneaker: '#2D2D32',
  sole: '#18181B',
  ink: '#0F1218',
};

const MEERA_PALETTE = {
  hoodie: '#8F3E4B', // Muted burgundy coat
  hair: '#221C24',
  skin: '#E6A87E',
  iris: '#332018',
  pants: '#1D2230',
  sneaker: '#DEDAD4',
  sole: '#8C867E',
  ink: '#0F1218',
};

const AARAV_PALETTE = {
  hoodie: '#324861', // Slate detective jacket
  hair: '#1D212C',
  skin: '#E5A97E',
  iris: '#1F2430',
  pants: '#1B1F2B',
  sneaker: '#E2E4E9',
  sole: '#7E8591',
  ink: '#0F1218',
  glasses: true,
};

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a: number, b: number, u: number) {
  return a + (b - a) * clamp(u, 0, 1);
}

function easeOut(u: number) {
  const x = clamp(u, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

function easeInOut(u: number) {
  const x = clamp(u, 0, 1);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function isBlink(t: number, offset = 0) {
  const c = (t + offset) % 3.6;
  return c > 3.45 && c < 3.6;
}

export function renderLighthouseFrame(
  ctx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  t: number,
  options?: { showCaptions?: boolean }
) {
  const showCaptions = options?.showCaptions ?? true;
  ctx.save();
  ctx.scale(targetW / W, targetH / H);

  ctx.fillStyle = '#09101D';
  ctx.fillRect(0, 0, W, H);

  const scene = getLighthouseScene(t);
  const u = clamp((t - scene.start) / Math.max(0.001, scene.end - scene.start), 0, 1);

  switch (scene.id) {
    case 'lh_opening':
      renderOpening(ctx, t, u);
      break;
    case 'lh_rescue':
      renderRescue(ctx, t, u);
      break;
    case 'lh_vikram_storm':
      renderVikramStorm(ctx, t, u);
      break;
    case 'lh_diary_door':
      renderDiaryDoor(ctx, t, u);
      break;
    case 'lh_radar_logbook':
      renderRadarLogbook(ctx, t, u);
      break;
    case 'lh_1978_photo':
      render1978Photo(ctx, t, u);
      break;
    case 'lh_twist_guilt':
      renderTwistGuilt(ctx, t, u);
      break;
    case 'lh_ending_choice':
      renderEndingChoice(ctx, t, u);
      break;
  }

  // Smooth cut transitions
  for (const ct of [5.0, 13.4, 21.9, 32.1, 38.0, 43.3, 57.2]) {
    const dt = Math.abs(t - ct);
    if (dt < 0.2) {
      ctx.fillStyle = `rgba(6, 10, 18, ${(1 - dt / 0.2) * 0.45})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Storm rain overlay across outdoor scenes
  if (
    scene.id === 'lh_opening' ||
    scene.id === 'lh_rescue' ||
    scene.id === 'lh_vikram_storm' ||
    scene.id === 'lh_ending_choice'
  ) {
    drawRain(ctx, t, scene.id === 'lh_vikram_storm' ? 1.0 : 0.65);
  }

  // Subtle lightning flash during storm line
  if (t >= 17.4 && t <= 17.8) {
    const f = 1 - (t - 17.4) / 0.4;
    ctx.fillStyle = `rgba(215, 232, 255, ${f * 0.52})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle red impact pulse on twist reveal
  if (t >= 43.5 && t <= 44.5) {
    const f = 1 - (t - 43.5) / 1.0;
    ctx.fillStyle = `rgba(200, 38, 62, ${f * 0.35})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Vignette
  const vig = ctx.createRadialGradient(W / 2, H * 0.45, W * 0.28, W / 2, H * 0.5, H * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(3,6,12,0.68)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  const cap = getLighthouseCaption(t);
  if (showCaptions && cap) {
    drawCaption(ctx, cap.text, cap.highlight, cap.accent ?? 'amber');
  }

  ctx.restore();
}

function drawLighthouseBackdrop(ctx: CanvasRenderingContext2D, t: number, showBoat = false) {
  const sky = ctx.createLinearGradient(0, 0, 0, 1280);
  sky.addColorStop(0, '#070C18');
  sky.addColorStop(0.6, '#132038');
  sky.addColorStop(1, '#1A2B45');
  ctx.fillStyle = sky;
  ctx.fillRect(-80, -80, W + 160, 1400);

  // Rotating golden lighthouse beacon beam!
  const beamAngle = Math.sin(t * 0.9) * 0.42;
  ctx.save();
  ctx.translate(540, 480);
  ctx.rotate(beamAngle);
  const bg = ctx.createLinearGradient(0, 0, 760, 0);
  bg.addColorStop(0, 'rgba(255, 224, 130, 0.52)');
  bg.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(780, -210);
  ctx.lineTo(780, 210);
  ctx.lineTo(0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(-780, -210);
  ctx.lineTo(-780, 210);
  ctx.lineTo(0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Rocky cliff island
  ctx.fillStyle = '#121824';
  ctx.beginPath();
  ctx.moveTo(120, 1320);
  ctx.quadraticCurveTo(340, 1080, 540, 1090);
  ctx.quadraticCurveTo(790, 1090, 960, 1320);
  ctx.closePath();
  ctx.fill();

  // Lighthouse tower
  ctx.fillStyle = '#D7CFC2';
  ctx.strokeStyle = '#090D16';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(450, 1110);
  ctx.lineTo(486, 520);
  ctx.lineTo(594, 520);
  ctx.lineTo(630, 1110);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Classic red hazard stripes
  ctx.fillStyle = '#9E2A38';
  ctx.beginPath();
  ctx.moveTo(465, 860);
  ctx.lineTo(476, 690);
  ctx.lineTo(604, 690);
  ctx.lineTo(615, 860);
  ctx.closePath();
  ctx.fill();

  // Lantern room dome
  ctx.fillStyle = '#1B2230';
  ctx.fillRect(468, 440, 144, 80);
  ctx.strokeRect(468, 440, 144, 80);
  ctx.fillStyle = '#FFE38A';
  ctx.beginPath();
  ctx.arc(540, 480, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111622';
  ctx.beginPath();
  ctx.moveTo(452, 440);
  ctx.lineTo(540, 368);
  ctx.lineTo(628, 440);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Churning stormy ocean waves
  for (let w = 0; w < 3; w++) {
    const wy = 1260 + w * 130;
    ctx.fillStyle = w === 0 ? '#112238' : w === 1 ? '#0C1829' : '#08101E';
    ctx.beginPath();
    ctx.moveTo(-100, H + 100);
    for (let x = -100; x <= W + 100; x += 60) {
      ctx.lineTo(x, wy + Math.sin(x * 0.015 + t * (2 + w * 0.6) + w) * (18 + w * 6));
    }
    ctx.lineTo(W + 100, H + 100);
    ctx.closePath();
    ctx.fill();
  }

  if (showBoat) {
    const bx = lerp(40, 290, clamp((t - 5.0) / 3.0, 0, 1));
    const by = 1320 + Math.sin(t * 3.1) * 14;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 2.5) * 0.06);
    ctx.fillStyle = '#C83E4D';
    ctx.strokeStyle = '#090D16';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-100, -18);
    ctx.lineTo(100, -18);
    ctx.lineTo(72, 34);
    ctx.lineTo(-82, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Cabin & searchlight
    ctx.fillStyle = '#EAE6DC';
    ctx.fillRect(-46, -66, 76, 48);
    ctx.strokeRect(-46, -66, 76, 48);
    ctx.restore();
  }
}

function renderOpening(ctx: CanvasRenderingContext2D, t: number, u: number) {
  const zoom = lerp(1.22, 1.04, easeOut(u));
  ctx.save();
  ctx.translate(W / 2, H * 0.48);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.48);
  drawLighthouseBackdrop(ctx, t, false);
  ctx.restore();

  // Top quiet title card for opening 2.4s
  if (t < 2.6) {
    ctx.save();
    ctx.globalAlpha = clamp(1 - (t - 1.9) / 0.7, 0, 1);
    ctx.fillStyle = '#F8D826';
    ctx.font = '700 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('1978 · COASTAL ARCHIVE', W / 2, 150);
    ctx.restore();
  }
}

function renderRescue(ctx: CanvasRenderingContext2D, t: number, u: number) {
  if (t < 9.5) {
    drawLighthouseBackdrop(ctx, t, true);
    drawBlockyCharacter(ctx, VIKRAM_PALETTE, {
      x: 540,
      y: 1200,
      scale: 0.72,
      t,
      expression: 'tired',
    });
  } else {
    // Open logbook with EMPTY second name line!
    ctx.fillStyle = '#121826';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2, H * 0.46);
    ctx.scale(lerp(0.95, 1.1, easeOut((t - 9.5) / 3.9)), lerp(0.95, 1.1, easeOut((t - 9.5) / 3.9)));
    ctx.fillStyle = '#DDD2B8';
    ctx.strokeStyle = '#181410';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(-380, -290, 760, 580, 20);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1E1A14';
    ctx.font = '800 38px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('DUTY LOGBOOK', 0, -210);

    ctx.textAlign = 'left';
    ctx.font = '700 40px "DM Sans", sans-serif';
    ctx.fillText('01.  VIKRAM', -290, -70);
    ctx.fillStyle = '#C83E4D';
    ctx.fillText('02.  ________________', -290, 60);
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText('NO ENTRY RECORDED', -290, 128);
    ctx.restore();
  }
}

function renderVikramStorm(ctx: CanvasRenderingContext2D, t: number, u: number) {
  drawLighthouseBackdrop(ctx, t, false);
  const zoom = lerp(1.0, 1.1, easeInOut(u));
  ctx.save();
  ctx.translate(W / 2, H * 0.56);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.56);

  // Vikram standing resolute on cliff foreground
  drawBlockyCharacter(ctx, VIKRAM_PALETTE, {
    x: t < 17.8 ? 540 : 320,
    y: 1410,
    scale: 1.04,
    t,
    expression: 'tired',
    blink: isBlink(t, 0.2),
  });

  // Meera enters after storm hits (18.2s)
  if (t >= 18.0) {
    const enter = easeOut(clamp((t - 18.0) / 1.0, 0, 1));
    const mx = lerp(1120, 740, enter);
    drawBlockyCharacter(ctx, MEERA_PALETTE, {
      x: mx,
      y: 1410,
      scale: 1.02,
      t,
      expression: 'neutral',
      blink: isBlink(t, 1.1),
    });
  }
  ctx.restore();
}

function renderDiaryDoor(ctx: CanvasRenderingContext2D, t: number, _u: number) {
  ctx.fillStyle = '#141724';
  ctx.fillRect(0, 0, W, H);

  if (t < 28.4) {
    // Detective Aarav inspecting dusty diary
    drawBlockyCharacter(ctx, AARAV_PALETTE, {
      x: 540,
      y: 1420,
      scale: 1.18,
      t,
      expression: 'shocked',
      blink: isBlink(t, 0.6),
    });
    // Glowing diary floating in hand
    ctx.fillStyle = '#E6DAC0';
    ctx.strokeStyle = '#101218';
    ctx.lineWidth = 8;
    ctx.fillRect(390, 990, 300, 190);
    ctx.strokeRect(390, 990, 300, 190);
  } else {
    // Heavy lighthouse iron/wooden door with pulsing crimson breathing shadow!
    const breath = 0.5 + 0.5 * Math.sin(t * 3.8);
    ctx.fillStyle = '#1E212E';
    ctx.strokeStyle = '#090B12';
    ctx.lineWidth = 18;
    ctx.fillRect(220, 260, 640, 1140);
    ctx.strokeRect(220, 260, 640, 1140);

    // Warm crimson breathing glow seeping under door crack!
    const gg = ctx.createRadialGradient(540, 1390, 20, 540, 1390, 420);
    gg.addColorStop(0, `rgba(225, 58, 78, ${0.42 + breath * 0.3})`);
    gg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(0, 960, W, 620);

    // Door brass handle trembling
    ctx.fillStyle = '#C9A14A';
    ctx.beginPath();
    ctx.arc(760, 860 + Math.sin(t * 28) * 3, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Expanding sound rings from behind door
    ctx.strokeStyle = `rgba(225, 58, 78, ${0.25 + breath * 0.45})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(540, 820, 140 + breath * 120, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function renderRadarLogbook(ctx: CanvasRenderingContext2D, t: number, _u: number) {
  ctx.fillStyle = '#0A131A';
  ctx.fillRect(0, 0, W, H);

  // Sweeping green circular marine radar
  const cx = 540;
  const cy = 760;
  const r = 340;
  ctx.fillStyle = '#091E1C';
  ctx.strokeStyle = '#1E5E55';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Concentric rings
  ctx.lineWidth = 3;
  for (const rr of [110, 220]) {
    ctx.beginPath();
    ctx.arc(cx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Rotating sweep wedge
  const a = (t * 2.2) % (Math.PI * 2);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a);
  const sg = ctx.createLinearGradient(0, 0, r, 0);
  sg.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
  sg.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r - 6, -0.35, 0.02);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // ONLY ONE pulsing blip (Vikram)
  const bp = 0.5 + 0.5 * Math.sin(t * 9);
  ctx.fillStyle = `rgba(248, 216, 38, ${0.65 + bp * 0.35})`;
  ctx.beginPath();
  ctx.arc(cx + 68, cy - 84, 16 + bp * 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#34D399';
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('RADAR ENTRY: 01 (VIKRAM)', cx, 1180);
  ctx.fillStyle = '#F8D826';
  ctx.fillText('LOGBOOK SHIFTS: 02', cx, 1235);
}

function render1978Photo(ctx: CanvasRenderingContext2D, t: number, u: number) {
  ctx.fillStyle = '#120F12';
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, H * 0.46);
  ctx.scale(lerp(0.94, 1.15, easeOut(u)), lerp(0.94, 1.15, easeOut(u)));
  ctx.rotate(-0.03);

  ctx.fillStyle = '#E1D4B0';
  ctx.strokeStyle = '#181410';
  ctx.lineWidth = 14;
  ctx.fillRect(-380, -470, 760, 940);
  ctx.strokeRect(-380, -470, 760, 940);

  ctx.fillStyle = '#1F1A14';
  ctx.font = '800 34px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ARCHIVE · 1978', 0, -395);

  ctx.fillStyle = '#8F1D28';
  ctx.font = '800 72px "Bricolage Grotesque", sans-serif';
  ctx.fillText('LIGHTHOUSE CREW', 0, -310);

  // Sepia photo box
  ctx.fillStyle = '#C7BBA0';
  ctx.fillRect(-280, -240, 560, 500);
  ctx.strokeRect(-280, -240, 560, 500);

  ctx.save();
  ctx.beginPath();
  ctx.rect(-276, -236, 552, 492);
  ctx.clip();
  // Young Vikram on left
  drawBlockyCharacter(ctx, { ...VIKRAM_PALETTE, hoodie: '#6E685C', skin: '#C8B9A2', hair: '#4A433C' }, {
    x: -115,
    y: 420,
    scale: 0.72,
    t: 0,
    expression: 'neutral',
  });
  // Faded partner on right
  ctx.globalAlpha = 0.6;
  drawBlockyCharacter(ctx, { ...AARAV_PALETTE, hoodie: '#5E5B52', skin: '#C4B69F', hair: '#3B3630' }, {
    x: 115,
    y: 420,
    scale: 0.72,
    t: 0,
    expression: 'neutral',
  });
  ctx.restore();

  ctx.fillStyle = '#2B231B';
  ctx.font = '600 28px "JetBrains Mono", monospace';
  ctx.fillText('VIKRAM + PARTNER (1978)', 0, 340);
  ctx.restore();
}

function renderTwistGuilt(ctx: CanvasRenderingContext2D, t: number, u: number) {
  drawLighthouseBackdrop(ctx, t, false);

  const zoom = lerp(1.0, 1.18, easeInOut(u));
  ctx.save();
  ctx.translate(W / 2, H * 0.54);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.54);

  // Translucent fading memory silhouette of partner beside Vikram
  ctx.save();
  ctx.globalAlpha = lerp(0.55, 0.14, clamp((t - 44) / 10, 0, 1));
  drawBlockyCharacter(ctx, AARAV_PALETTE, {
    x: 700,
    y: 1390,
    scale: 0.98,
    t,
    expression: 'neutral',
    isReflection: true,
  });
  ctx.restore();

  // Vikram alone holding his regret
  drawBlockyCharacter(ctx, VIKRAM_PALETTE, {
    x: 390,
    y: 1410,
    scale: 1.06,
    t,
    expression: 'tired',
    headTilt: -5,
    blink: isBlink(t, 0.4),
  });
  ctx.restore();
}

function renderEndingChoice(ctx: CanvasRenderingContext2D, t: number, _u: number) {
  drawLighthouseBackdrop(ctx, t, false);
  ctx.fillStyle = 'rgba(7, 10, 20, 0.72)';
  ctx.fillRect(0, 0, W, H);

  // Split Choice Cards
  const p = 1 + 0.04 * Math.sin(t * 7);
  ctx.save();
  ctx.translate(W / 2, 740);
  ctx.scale(p, p);

  // DARWAZA button block
  ctx.fillStyle = '#C83E4D';
  ctx.strokeStyle = '#090D16';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(-390, -140, 360, 220, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 52px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DARWAZA', -210, -30);

  // LOGBOOK button block
  ctx.fillStyle = '#F8D826';
  ctx.beginPath();
  ctx.roundRect(30, -140, 360, 220, 28);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#141414';
  ctx.fillText('LOGBOOK', 210, -30);
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 40px "DM Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Comment your choice below', W / 2, 955);
}

function drawRain(ctx: CanvasRenderingContext2D, t: number, density: number) {
  ctx.save();
  ctx.strokeStyle = `rgba(190, 215, 255, ${0.22 * density})`;
  ctx.lineWidth = 2.5;
  const count = Math.floor(65 * density);
  for (let i = 0; i < count; i++) {
    const x = ((i * 157 + t * 240) % (W + 200)) - 100;
    const y = ((i * 223 + t * 1450) % (H + 200)) - 100;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 16, y + 68);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  highlight: string | undefined,
  accent: 'amber' | 'crimson' | 'cyan'
) {
  ctx.save();
  const accentHex =
    accent === 'crimson' ? '#FF4D5E' : accent === 'cyan' ? '#67E8F9' : '#F8D826';
  const yCenter = 1585;

  ctx.font = '800 66px "Bricolage Grotesque", sans-serif';
  ctx.textBaseline = 'middle';
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 910 && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const lineH = 82;
  const startY = yCenter - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, li) => {
    const ly = startY + li * lineH;
    const lw = ctx.measureText(line).width;
    let cx = W / 2 - lw / 2;
    ctx.textAlign = 'left';
    const ws = line.split(' ');
    ws.forEach((w, wi) => {
      const cleanH = (highlight ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const cleanW = w.toUpperCase().replace(/[^A-Z0-9]/g, '');
      const hit = cleanH.length > 0 && cleanH.includes(cleanW) && cleanW.length > 0;
      ctx.lineWidth = 18;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(6, 9, 16, 0.96)';
      ctx.strokeText(w, cx, ly);
      ctx.fillStyle = hit ? accentHex : '#FFFFFF';
      ctx.fillText(w, cx, ly);
      cx += ctx.measureText(w + (wi < ws.length - 1 ? ' ' : '')).width;
    });
  });
  ctx.restore();
}

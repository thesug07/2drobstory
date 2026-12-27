import { drawBlockyCharacter } from './drawCharacters';
import { getForgottenCaption, getForgottenScene } from './forgottenBoyTimeline';
import { VIDEO_HEIGHT, VIDEO_WIDTH } from './timeline';

const W = VIDEO_WIDTH;
const H = VIDEO_HEIGHT;

const BLUE_BOY_PALETTE = {
  hoodie: '#2D74DA',
  hair: '#7A4620',
  skin: '#FFB67E',
  iris: '#4E260D',
  pants: '#1E222E',
  sneaker: '#F6F7F8',
  sole: '#C3C8CE',
  ink: '#121216',
};

const MOM_PALETTE = {
  hoodie: '#D47B6A',
  hair: '#5A3224',
  skin: '#F9B88A',
  iris: '#4A2B18',
  pants: '#2B3048',
  sneaker: '#E6E2DC',
  sole: '#9B948A',
  ink: '#141418',
};

const FRIEND_A_PALETTE = {
  hoodie: '#4B6B58',
  hair: '#222634',
  skin: '#E6A87E',
  iris: '#1F2430',
  pants: '#222634',
  sneaker: '#E5E7EB',
  sole: '#9CA3AF',
  ink: '#121216',
};

const FRIEND_B_PALETTE = {
  hoodie: '#585B70',
  hair: '#6B4226',
  skin: '#F2B990',
  iris: '#3D2614',
  pants: '#1F2430',
  sneaker: '#E5E7EB',
  sole: '#9CA3AF',
  ink: '#121216',
};

const TEACHER_PALETTE = {
  hoodie: '#6B6753',
  hair: '#6F737E',
  skin: '#E8B28B',
  iris: '#232833',
  pants: '#282C3A',
  sneaker: '#2D2A29',
  sole: '#1A1918',
  ink: '#121216',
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
  const c = (t + offset) % 3.5;
  return c > 3.36 && c < 3.5;
}

function drawMomHairOverlay(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number) {
  // Subtle shoulder-length hair curtain framing Mom behind the square head
  const bob = Math.sin(t * 2.1) * 3.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-270, -900 + bob);
  ctx.fillStyle = MOM_PALETTE.hair;
  ctx.strokeStyle = MOM_PALETTE.ink;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.roundRect(154, 134, 232, 240, 44);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderForgottenBoyFrame(
  ctx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  t: number,
  options?: { showCaptions?: boolean }
) {
  const showCaptions = options?.showCaptions ?? true;
  ctx.save();
  ctx.scale(targetW / W, targetH / H);

  // Final beat: Pure Black Silence (58.95 – 60.0s)!
  if (t >= 58.95) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
    return;
  }

  ctx.fillStyle = '#111525';
  ctx.fillRect(0, 0, W, H);

  const scene = getForgottenScene(t);
  const u = clamp((t - scene.start) / Math.max(0.001, scene.end - scene.start), 0, 1);

  switch (scene.id) {
    case 'scene1_wake':
      renderScene1Wake(ctx, t, u);
      break;
    case 'scene2_kitchen':
      renderScene2Kitchen(ctx, t, u);
      break;
    case 'scene3_album':
      renderScene3Album(ctx, t, u);
      break;
    case 'scene4_school':
      renderScene4School(ctx, t, u);
      break;
    case 'scene5_library':
      renderScene5Library(ctx, t, u);
      break;
    case 'scene6_newspaper':
      renderScene6Newspaper(ctx, t, u);
      break;
    case 'scene7_phone':
      renderScene7Phone(ctx, t, u);
      break;
    case 'scene8_cemetery':
      renderScene8Cemetery(ctx, t, u);
      break;
  }

  // Smooth cut dips
  for (const ct of [8, 15, 22, 29, 37, 45, 53]) {
    const dt = Math.abs(t - ct);
    if (dt < 0.2) {
      ctx.fillStyle = `rgba(8, 10, 18, ${(1 - dt / 0.2) * 0.45})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Subtle vignette
  const vig = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.28, W / 2, H * 0.5, H * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5,6,12,0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Subtle crimson flash on grave twist
  if (t >= 56.4 && t < 57.5) {
    const f = 1 - (t - 56.4) / 1.1;
    ctx.fillStyle = `rgba(180, 28, 48, ${f * 0.42})`;
    ctx.fillRect(0, 0, W, H);
  }

  const cap = getForgottenCaption(t);
  if (showCaptions && cap && t < 58.95) {
    drawCaption(ctx, cap.text, cap.highlight, cap.accent ?? 'blue', cap.speaker);
  }

  ctx.restore();
}

// --- SCENE 1: Bedroom wake-up -> Empty town window -> Walk into empty street ---
function renderScene1Wake(ctx: CanvasRenderingContext2D, t: number, u: number) {
  if (t < 4.3) {
    const zoom = lerp(1.22, 1.04, easeOut(t / 4.3));
    ctx.save();
    ctx.translate(W / 2, H * 0.5);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H * 0.5);

    // Cold misty blue morning bedroom
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#1F2B46');
    bg.addColorStop(1, '#2D3A57');
    ctx.fillStyle = bg;
    ctx.fillRect(-60, -60, W + 120, H + 120);

    // Bedroom window showing foggy EMPTY town
    ctx.fillStyle = '#6E85A8';
    ctx.strokeStyle = '#12151F';
    ctx.lineWidth = 12;
    ctx.fillRect(140, 230, 800, 480);
    ctx.strokeRect(140, 230, 800, 480);

    // Distant quiet empty rooftops inside window
    ctx.fillStyle = '#4B5E7D';
    ctx.fillRect(190, 520, 160, 190);
    ctx.fillRect(420, 490, 190, 220);
    ctx.fillRect(680, 530, 170, 180);
    // Mist layer
    ctx.fillStyle = 'rgba(215, 228, 244, 0.35)';
    ctx.fillRect(140, 590, 800, 120);

    // Window panes
    ctx.beginPath();
    ctx.moveTo(540, 230);
    ctx.lineTo(540, 710);
    ctx.moveTo(140, 470);
    ctx.lineTo(940, 470);
    ctx.stroke();

    // Floor & bed frame
    ctx.fillStyle = '#181E30';
    ctx.fillRect(-60, 1340, W + 120, 680);
    ctx.fillStyle = '#3B4869';
    ctx.fillRect(90, 1140, 900, 240);
    ctx.strokeRect(90, 1140, 900, 240);
    // Pillow
    ctx.fillStyle = '#D7DCE8';
    ctx.beginPath();
    ctx.roundRect(140, 1085, 250, 75, 24);
    ctx.fill();
    ctx.stroke();

    // Blue-hoodie boy sits up worried
    drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
      x: 540,
      y: lerp(1520, 1390, easeOut(t / 1.4)),
      scale: 1.18,
      t,
      expression: t < 1.8 ? 'tired' : 'shocked',
      pose: 'stand',
      blink: isBlink(t, 0.4),
      headTilt: t > 2.2 ? -4 : 0,
    });

    // Blanket tucked over bottom
    ctx.fillStyle = '#31517E';
    ctx.fillRect(90, 1200, 900, 190);
    ctx.strokeRect(90, 1200, 900, 190);
    ctx.restore();
  } else {
    // Empty misty street, cinematic push-in as boy walks forward
    const su = (t - 4.3) / 3.7;
    const zoom = lerp(1.0, 1.24, easeInOut(su));
    ctx.save();
    ctx.translate(W / 2, H * 0.56);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H * 0.56);

    const sky = ctx.createLinearGradient(0, 0, 0, 1200);
    sky.addColorStop(0, '#384A69');
    sky.addColorStop(1, '#8FA3BC');
    ctx.fillStyle = sky;
    ctx.fillRect(-100, -100, W + 200, 1400);

    // Street road perspective
    ctx.fillStyle = '#252B3B';
    ctx.beginPath();
    ctx.moveTo(410, 950);
    ctx.lineTo(670, 950);
    ctx.lineTo(1220, 1920);
    ctx.lineTo(-140, 1920);
    ctx.closePath();
    ctx.fill();

    // Dashed yellow center line
    ctx.strokeStyle = 'rgba(248, 216, 38, 0.5)';
    ctx.lineWidth = 10;
    ctx.setLineDash([48, 42]);
    ctx.beginPath();
    ctx.moveTo(540, 970);
    ctx.lineTo(540, 1880);
    ctx.stroke();
    ctx.setLineDash([]);

    // Empty houses lining left & right
    ctx.strokeStyle = '#141926';
    ctx.lineWidth = 8;
    for (const [hx, hy, hw, hh] of [
      [-60, 740, 310, 460],
      [830, 740, 310, 460],
      [130, 820, 210, 260],
      [740, 820, 210, 260],
    ]) {
      ctx.fillStyle = '#2C354C';
      ctx.fillRect(hx, hy, hw, hh);
      ctx.strokeRect(hx, hy, hw, hh);
      // Dark unlit windows
      ctx.fillStyle = '#181E2E';
      ctx.fillRect(hx + 40, hy + 80, 68, 86);
      ctx.fillRect(hx + hw - 108, hy + 80, 68, 86);
    }

    // Thick drifting mist
    ctx.fillStyle = 'rgba(220, 232, 246, 0.25)';
    ctx.fillRect(-100, 910, W + 200, 180);

    // Boy slowly walking in center
    const walkBob = Math.abs(Math.sin(t * 5.2)) * 12;
    drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
      x: 540,
      y: 1410 - walkBob,
      scale: lerp(0.95, 1.12, su),
      t,
      expression: 'scared',
      pose: 'stand',
      blink: isBlink(t, 1.1),
      headTilt: Math.sin(t * 2.5) * 3,
    });
    ctx.restore();
  }
}

// --- SCENE 2: Kitchen — Boy runs to Mom, she steps back confused ---
function renderScene2Kitchen(ctx: CanvasRenderingContext2D, t: number, u: number) {
  const zoom = lerp(1.0, 1.12, easeInOut(u));
  ctx.save();
  ctx.translate(W / 2, H * 0.56);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.56);

  // Warm muted kitchen walls (creates eerie contrast with cold morning outside)
  ctx.fillStyle = '#3B343E';
  ctx.fillRect(-80, -80, W + 160, 1460);

  // Subtle tile backsplash
  ctx.fillStyle = '#4B4450';
  ctx.fillRect(0, 740, W, 300);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 4;
  for (let x = 0; x < W; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 740);
    ctx.lineTo(x, 1040);
    ctx.stroke();
  }

  // Kitchen window
  ctx.fillStyle = '#738BA8';
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 10;
  ctx.fillRect(360, 260, 360, 380);
  ctx.strokeRect(360, 260, 360, 380);
  ctx.beginPath();
  ctx.moveTo(540, 260);
  ctx.lineTo(540, 640);
  ctx.moveTo(360, 450);
  ctx.lineTo(720, 450);
  ctx.stroke();

  // Counters & cabinets
  ctx.fillStyle = '#2B262E';
  ctx.fillRect(-80, 1020, W + 160, 400);
  ctx.strokeRect(-80, 1020, W + 160, 400);
  ctx.fillStyle = '#201C22';
  ctx.fillRect(-80, 1380, W + 160, 620);

  // Boy rushes in from left
  const boyX = lerp(90, 325, easeOut(clamp((t - 8) / 1.1, 0, 1)));
  // Mom steps backward confused after 11.4s!
  const momX = lerp(700, 815, easeOut(clamp((t - 11.2) / 1.0, 0, 1)));

  // Draw Mom's long hair silhouette behind her
  drawMomHairOverlay(ctx, momX, 1420, 1.04, t);
  drawBlockyCharacter(ctx, MOM_PALETTE, {
    x: momX,
    y: 1420,
    scale: 1.04,
    t,
    expression: t >= 11.4 ? 'scared' : 'shocked',
    pose: t >= 11.4 ? 'wave' : 'stand',
    talking: t >= 11.7 && t <= 14.6,
    blink: isBlink(t, 0.5),
    headTilt: 5,
  });

  drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
    x: boyX,
    y: 1430,
    scale: 1.04,
    t,
    expression: t >= 11.8 ? 'shocked' : 'neutral',
    pose: t < 11.5 ? 'wave' : 'stand',
    talking: t >= 8.6 && t <= 11.4,
    blink: isBlink(t, 1.4),
  });

  ctx.restore();
}

// --- SCENE 3: Family Photo Album (boy missing!) -> zoom into shocked face ---
function renderScene3Album(ctx: CanvasRenderingContext2D, t: number, _u: number) {
  const pulse = 1 + 0.015 * Math.sin(t * 7.8); // Heartbeat micro-zoom!
  ctx.fillStyle = '#181926';
  ctx.fillRect(0, 0, W, H);

  if (t < 18.8) {
    ctx.save();
    ctx.translate(W / 2, H * 0.48);
    ctx.scale(pulse * lerp(0.95, 1.08, (t - 15) / 3.8), pulse * lerp(0.95, 1.08, (t - 15) / 3.8));

    // Open leather photo album on table
    ctx.fillStyle = '#3C2820';
    ctx.strokeStyle = '#0D0A09';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(-455, -340, 910, 680, 22);
    ctx.fill();
    ctx.stroke();

    // Two cream pages
    ctx.fillStyle = '#EAE0C8';
    ctx.fillRect(-425, -305, 415, 610);
    ctx.fillRect(10, -305, 415, 610);
    ctx.strokeStyle = '#2B2118';
    ctx.lineWidth = 6;
    ctx.strokeRect(-425, -305, 415, 610);
    ctx.strokeRect(10, -305, 415, 610);

    // Draw two family snapshots where Mom & Dad stand with an EMPTY gap between/beside them!
    drawMissingFamilyPhoto(ctx, -218, -10, 0.95);
    drawMissingFamilyPhoto(ctx, 218, -10, 0.95, true);

    ctx.restore();
  } else {
    // Dramatic zoom into boy's shocked face with red heartbeat pulse!
    const zu = clamp((t - 18.8) / 3.2, 0, 1);
    const zoom = lerp(1.5, 2.05, easeOut(zu));
    ctx.save();
    ctx.translate(W / 2, H * 0.52);
    ctx.scale(zoom * pulse, zoom * pulse);
    ctx.translate(-W / 2, -H * 0.38);

    ctx.fillStyle = '#1E1A2A';
    ctx.fillRect(-200, -200, W + 400, H + 400);

    drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
      x: 540,
      y: 1220,
      scale: 1.25,
      t,
      expression: 'shocked',
      sweat: true,
      blink: false,
    });
    ctx.restore();
  }
}

function drawMissingFamilyPhoto(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  s: number,
  dashedGap = false
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  // White photo border
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#1A1614';
  ctx.lineWidth = 5;
  ctx.fillRect(-170, -220, 340, 420);
  ctx.strokeRect(-170, -220, 340, 420);

  // Sky inside photo
  ctx.fillStyle = '#8FAAC7';
  ctx.fillRect(-150, -200, 300, 310);
  ctx.fillStyle = '#536D56';
  ctx.fillRect(-150, 20, 300, 90);

  // Mom on left
  drawMomHairOverlay(ctx, -78, 108, 0.32, 0);
  drawBlockyCharacter(ctx, MOM_PALETTE, {
    x: -78,
    y: 108,
    scale: 0.32,
    t: 0,
    expression: 'neutral',
  });

  // Dad on right
  drawBlockyCharacter(ctx, TEACHER_PALETTE, {
    x: 84,
    y: 108,
    scale: 0.33,
    t: 0,
    expression: 'neutral',
  });

  // Eerie MISSING cutout where boy should be!
  if (dashedGap) {
    ctx.strokeStyle = '#C83E4D';
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(-30, -82, 66, 178);
    ctx.setLineDash([]);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.fillRect(-26, -78, 58, 170);

  ctx.fillStyle = '#C83E4D';
  ctx.font = '800 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MISSING', 0, 165);
  ctx.restore();
}

// --- SCENE 4: School Hallway — friends ignore him, teacher shakes head ---
function renderScene4School(ctx: CanvasRenderingContext2D, t: number, u: number) {
  ctx.save();
  // Hallway perspective
  ctx.fillStyle = '#252A3B';
  ctx.fillRect(0, 0, W, 1340);

  // School lockers left & right
  ctx.strokeStyle = '#12151F';
  ctx.lineWidth = 8;
  for (let i = 0; i < 6; i++) {
    const lx = i * 185 - 20;
    ctx.fillStyle = i % 2 === 0 ? '#324A63' : '#2C4259';
    ctx.fillRect(lx, 540, 175, 760);
    ctx.strokeRect(lx, 540, 175, 760);
    // Locker vents
    ctx.fillStyle = '#1A2433';
    ctx.fillRect(lx + 40, 610, 95, 14);
    ctx.fillRect(lx + 40, 640, 95, 14);
  }

  // Hallway fluorescent strip overhead
  ctx.fillStyle = 'rgba(220, 235, 255, 0.2)';
  ctx.fillRect(180, 120, 720, 42);
  ctx.fillStyle = '#1A1E2B';
  ctx.fillRect(0, 1300, W, 620);

  // Boy stands isolated in center looking hurt
  drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
    x: 540,
    y: 1410,
    scale: 1.0,
    t,
    expression: 'scared',
    blink: isBlink(t, 0.3),
    headTilt: -4,
  });

  // Two friends walk straight PAST him left-to-right & right-to-left without looking!
  const fxA = lerp(-180, 1220, u * 1.15);
  const fxB = lerp(1240, -180, clamp((u - 0.1) * 1.15, 0, 1));
  drawBlockyCharacter(ctx, FRIEND_A_PALETTE, {
    x: fxA,
    y: 1460 - Math.abs(Math.sin(t * 7)) * 10,
    scale: 0.96,
    t,
    expression: 'neutral',
  });
  drawBlockyCharacter(ctx, FRIEND_B_PALETTE, {
    x: fxB,
    y: 1460 - Math.abs(Math.sin(t * 6.5 + 1)) * 10,
    scale: 0.96,
    t,
    expression: 'neutral',
  });

  // Teacher with clipboard shaking his head (after 25s)
  const teacherHeadShake = t >= 25.0 ? Math.sin(t * 10) * 8 : 0;
  drawBlockyCharacter(ctx, TEACHER_PALETTE, {
    x: 825,
    y: 1380,
    scale: 0.88,
    t,
    expression: 'tired',
    headTilt: teacherHeadShake,
    pose: 'stand',
  });

  // Clipboard in teacher's side
  ctx.save();
  ctx.translate(715, 1080);
  ctx.rotate(-0.18);
  ctx.fillStyle = '#EAE4D3';
  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 6;
  ctx.fillRect(-38, -50, 76, 100);
  ctx.strokeRect(-38, -50, 76, 100);
  ctx.strokeStyle = '#C83E4D';
  ctx.beginPath();
  ctx.moveTo(-22, -20);
  ctx.lineTo(22, 20);
  ctx.moveTo(22, -20);
  ctx.lineTo(-22, 20);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// --- SCENE 5: Abandoned Library — Dusty books & old newspaper ---
function renderScene5Library(ctx: CanvasRenderingContext2D, t: number, u: number) {
  const zoom = lerp(1.0, 1.18, easeInOut(u));
  ctx.save();
  ctx.translate(W / 2, H * 0.52);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.52);

  // Dark dusty wood interior
  ctx.fillStyle = '#1B161B';
  ctx.fillRect(-80, -80, W + 160, H + 160);

  // Tall bookshelves left & right
  ctx.strokeStyle = '#0D0A0C';
  ctx.lineWidth = 8;
  for (const bx of [0, 760]) {
    ctx.fillStyle = '#2B201E';
    ctx.fillRect(bx, 120, 320, 1280);
    ctx.strokeRect(bx, 120, 320, 1280);
    for (let sy = 260; sy < 1300; sy += 170) {
      ctx.fillStyle = '#1C1413';
      ctx.fillRect(bx + 20, sy, 280, 22);
      // Old muted book spines
      for (let k = 0; k < 7; k++) {
        ctx.fillStyle = ['#4B322C', '#323E48', '#5B4C38', '#3F2D3A'][k % 4];
        ctx.fillRect(bx + 28 + k * 38, sy - 110 + (k % 2) * 14, 30, 110 - (k % 2) * 14);
        ctx.strokeRect(bx + 28 + k * 38, sy - 110 + (k % 2) * 14, 30, 110 - (k % 2) * 14);
      }
    }
  }

  // Diagonal shaft of dusty light
  const beam = ctx.createLinearGradient(540, 0, 540, 1450);
  beam.addColorStop(0, 'rgba(248, 224, 150, 0.25)');
  beam.addColorStop(1, 'rgba(248, 224, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(390, 0);
  ctx.lineTo(690, 0);
  ctx.lineTo(900, 1450);
  ctx.lineTo(180, 1450);
  ctx.closePath();
  ctx.fill();

  // Floor & dusty reading table
  ctx.fillStyle = '#141012';
  ctx.fillRect(0, 1340, W, 620);

  // Boy holding open old newspaper
  drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
    x: 540,
    y: 1410,
    scale: 1.06,
    t,
    expression: t > 33.2 ? 'shocked' : 'neutral',
    blink: isBlink(t, 0.7),
  });

  // Glowing old dusty newspaper hovering in front of him
  const npScale = easeOut(clamp((t - 32.6) / 1.2, 0.4, 1));
  ctx.save();
  ctx.translate(540, 1080);
  ctx.scale(npScale, npScale);
  ctx.fillStyle = '#DDD0AE';
  ctx.strokeStyle = '#1E1A14';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-180, -110, 360, 220, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2B241C';
  ctx.fillRect(-150, -76, 300, 24);
  ctx.fillStyle = '#756856';
  ctx.fillRect(-70, -34, 140, 110);
  ctx.restore();

  // Floating dust particles
  for (let i = 0; i < 24; i++) {
    const dx = ((i * 139 + t * 18) % 720) + 180;
    const dy = (i * 181 + t * 24) % 1300;
    ctx.fillStyle = 'rgba(255, 244, 200, 0.45)';
    ctx.beginPath();
    ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// --- SCENE 6: Extreme close-up of 20-YEAR-OLD NEWSPAPER matching the boy! ---
function renderScene6Newspaper(ctx: CanvasRenderingContext2D, t: number, _u: number) {
  if (t < 42.2) {
    const zoom = lerp(0.95, 1.18, easeOut((t - 37) / 5.2));
    ctx.fillStyle = '#120F12';
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H * 0.46);
    ctx.scale(zoom, zoom);
    ctx.rotate(-0.04);

    // Vintage yellowed front page
    ctx.fillStyle = '#E1D4B0';
    ctx.strokeStyle = '#181410';
    ctx.lineWidth = 14;
    ctx.fillRect(-390, -490, 780, 980);
    ctx.strokeRect(-390, -490, 780, 980);

    // Masthead
    ctx.fillStyle = '#1F1A14';
    ctx.font = '800 32px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TOWN CHRONICLE · 20 YEARS AGO', 0, -415);

    ctx.fillStyle = '#2B231B';
    ctx.fillRect(-340, -390, 680, 6);

    // Headline
    ctx.fillStyle = '#8F1D28';
    ctx.font = '800 88px "Bricolage Grotesque", sans-serif';
    ctx.fillText('MISSING BOY', 0, -305);

    // Sepia halftone photograph frame showing EXACT blue-hoodie boy!
    ctx.fillStyle = '#C7BBA0';
    ctx.strokeStyle = '#181410';
    ctx.lineWidth = 8;
    ctx.fillRect(-260, -235, 520, 490);
    ctx.strokeRect(-260, -235, 520, 490);

    ctx.save();
    ctx.beginPath();
    ctx.rect(-256, -231, 512, 482);
    ctx.clip();
    drawBlockyCharacter(ctx, {
      ...BLUE_BOY_PALETTE,
      hoodie: '#5E6873',
      hair: '#4A433D',
      skin: '#BDB29F',
      iris: '#2B2622',
      pants: '#302C28',
      sneaker: '#D2CAB8',
      sole: '#8F877A',
    }, {
      x: 0,
      y: 660,
      scale: 1.15,
      t: 0,
      expression: 'neutral',
    });
    ctx.restore();

    // Fake column text bars below
    ctx.fillStyle = 'rgba(40,32,24,0.45)';
    for (let ry = 300; ry <= 420; ry += 32) {
      ctx.fillRect(-320, ry, 640, 14);
    }
    ctx.restore();
  } else {
    // Boy slowly steps backward in terror!
    const bu = (t - 42.2) / 2.8;
    ctx.fillStyle = '#14121E';
    ctx.fillRect(0, 0, W, H);
    drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
      x: 540,
      y: lerp(1420, 1340, bu),
      scale: lerp(1.18, 0.92, bu),
      t,
      expression: 'scared',
      pose: 'tremble',
      sweat: true,
    });
  }
}

// --- SCENE 7: Phone rings showing MOM, trembling hands ---
function renderScene7Phone(ctx: CanvasRenderingContext2D, t: number, u: number) {
  ctx.fillStyle = '#0F1322';
  ctx.fillRect(0, 0, W, H);

  // Vibration shake on rings!
  const ringing = t < 49.0;
  const vib = ringing ? Math.sin(t * 72) * 10 : Math.sin(t * 28) * 3;

  // Green/blue glowing light radiating from screen
  const glow = ctx.createRadialGradient(540, 820, 60, 540, 820, 600);
  glow.addColorStop(0, ringing ? 'rgba(46, 204, 113, 0.34)' : 'rgba(45, 116, 218, 0.28)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(540, 820, 600, 0, Math.PI * 2);
  ctx.fill();

  // Giant smartphone frame centered
  ctx.save();
  ctx.translate(540 + vib, 760);
  ctx.scale(lerp(0.96, 1.06, easeInOut(u)), lerp(0.96, 1.06, easeInOut(u)));

  ctx.fillStyle = '#1C2233';
  ctx.strokeStyle = '#090B12';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.roundRect(-245, -430, 490, 860, 56);
  ctx.fill();
  ctx.stroke();

  // Screen interior
  ctx.fillStyle = '#0C101B';
  ctx.beginPath();
  ctx.roundRect(-210, -370, 420, 740, 34);
  ctx.fill();

  // Caller Avatar Circle
  ctx.fillStyle = '#2B354E';
  ctx.beginPath();
  ctx.arc(0, -140, 106, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -140, 106, 0, Math.PI * 2);
  ctx.clip();
  drawMomHairOverlay(ctx, 0, 290, 0.62, t);
  drawBlockyCharacter(ctx, MOM_PALETTE, {
    x: 0,
    y: 290,
    scale: 0.62,
    t,
    expression: 'scared',
  });
  ctx.restore();

  // Caller Name: MOM
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 84px "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOM', 0, 56);

  ctx.fillStyle = ringing ? '#4ADE80' : '#93C5FD';
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.fillText(ringing ? 'INCOMING CALL...' : 'CONNECTED · 00:03', 0, 118);

  // Pulsing Answer button
  if (ringing) {
    const p = 1 + 0.08 * Math.sin(t * 14);
    ctx.save();
    ctx.translate(0, 250);
    ctx.scale(p, p);
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 28px "DM Sans", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('CALL', 0, 2);
    ctx.restore();
  } else {
    // Live audio waveform bars when connected
    for (let i = -3; i <= 3; i++) {
      const h = 24 + Math.abs(Math.sin(t * 12 + i * 0.9)) * 68;
      ctx.fillStyle = '#60A5FA';
      ctx.beginPath();
      ctx.roundRect(i * 34 - 8, 250 - h / 2, 16, h, 8);
      ctx.fill();
    }
  }
  ctx.restore();
}

// --- SCENE 8: Dark Cemetery -> Grave -> Terrified Face -> Black Silence! ---
function renderScene8Cemetery(ctx: CanvasRenderingContext2D, t: number, _u: number) {
  if (t < 57.5) {
    const cu = clamp((t - 53) / 4.5, 0, 1);
    const zoom = lerp(1.0, 1.28, easeInOut(cu));
    const shake = t >= 56.4 && t < 57.0 ? (1 - (t - 56.4) / 0.6) * 18 : 0;

    ctx.save();
    ctx.translate(W / 2 + Math.sin(t * 68) * shake, H * 0.56);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H * 0.56);

    // Stormy indigo cemetery sky
    const sky = ctx.createLinearGradient(0, 0, 0, 1300);
    sky.addColorStop(0, '#070A14');
    sky.addColorStop(1, '#1A233A');
    ctx.fillStyle = sky;
    ctx.fillRect(-80, -80, W + 160, 1500);

    // Cold full moon behind clouds
    ctx.fillStyle = 'rgba(235, 240, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(820, 320, 96, 0, Math.PI * 2);
    ctx.fill();

    // Dead twisted tree silhouettes
    ctx.strokeStyle = '#090C14';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(140, 1340);
    ctx.lineTo(170, 680);
    ctx.moveTo(160, 880);
    ctx.lineTo(40, 700);
    ctx.moveTo(168, 760);
    ctx.lineTo(290, 600);
    ctx.stroke();

    // Ground hill & fog
    ctx.fillStyle = '#0C101C';
    ctx.fillRect(-80, 1260, W + 160, 760);

    // Center mossy GRAVESTONE
    ctx.fillStyle = '#3C4352';
    ctx.strokeStyle = '#0A0D14';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(490, 1290);
    ctx.lineTo(490, 860);
    ctx.quadraticCurveTo(645, 740, 800, 860);
    ctx.lineTo(800, 1290);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Engraved gravestone text
    ctx.fillStyle = '#181C26';
    ctx.font = '800 54px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('R.I.P.', 645, 965);
    ctx.fillStyle = t >= 56.3 ? '#C83E4D' : '#1E2330';
    ctx.font = '700 30px "JetBrains Mono", monospace';
    ctx.fillText('MISSING BOY', 645, 1040);
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText('20 YEARS AGO', 645, 1090);

    // Ground mist rolling past stone
    ctx.fillStyle = 'rgba(180, 198, 224, 0.22)';
    ctx.fillRect(-80, 1180, W + 160, 190);

    // Boy frozen in utter shock on left
    drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
      x: 280,
      y: 1410,
      scale: 0.96,
      t,
      expression: 'shocked',
      pose: 'tremble',
      sweat: true,
    });

    ctx.restore();
  } else {
    // Extreme final terrified close-up right before snap to black (57.5 – 58.95s)
    const zu = clamp((t - 57.5) / 1.45, 0, 1);
    ctx.fillStyle = '#090910';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.translate(W / 2 + Math.sin(t * 70) * 6, H * 0.54);
    ctx.scale(lerp(1.9, 2.35, zu), lerp(1.9, 2.35, zu));
    ctx.translate(-W / 2, -H * 0.36);
    drawBlockyCharacter(ctx, BLUE_BOY_PALETTE, {
      x: 540,
      y: 1210,
      scale: 1.25,
      t,
      expression: 'scared',
      sweat: true,
      blink: false,
    });
    ctx.restore();
  }
}

function drawCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  highlight: string | undefined,
  accent: 'blue' | 'crimson' | 'yellow',
  speaker?: string
) {
  ctx.save();
  const accentHex =
    accent === 'crimson' ? '#FF4D5E' : accent === 'yellow' ? '#F8D826' : '#60A5FA';
  const yCenter = 1585;

  if (speaker) {
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = accentHex;
    ctx.fillText(speaker, W / 2, yCenter - 86);
  }

  ctx.font = '800 68px "Bricolage Grotesque", sans-serif';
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

  const lineH = 84;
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
      ctx.strokeStyle = 'rgba(8, 10, 18, 0.96)';
      ctx.strokeText(w, cx, ly);
      ctx.fillStyle = hit ? accentHex : '#FFFFFF';
      ctx.fillText(w, cx, ly);
      cx += ctx.measureText(w + (wi < ws.length - 1 ? ' ' : '')).width;
    });
  });

  ctx.restore();
}

export type RigExpression =
  | 'neutral'
  | 'tired'
  | 'shocked'
  | 'scared'
  | 'laugh'
  | 'creepySmile'
  | 'panicked';

export type RigPose = 'stand' | 'wave' | 'point' | 'tiredHold' | 'tremble';

export interface DrawRigOptions {
  x: number;
  y: number;
  scale: number;
  t: number;
  expression: RigExpression;
  pose?: RigPose;
  talking?: boolean;
  facing?: 1 | -1;
  blink?: boolean;
  headTilt?: number;
  sweat?: boolean;
  isReflection?: boolean;
  silhouetteAlpha?: number;
}

interface Palette {
  hoodie: string;
  hair: string;
  skin: string;
  iris: string;
  pants: string;
  sneaker: string;
  sole: string;
  ink: string;
  glasses?: boolean;
}

export const MAX_PALETTE: Palette = {
  hoodie: '#F8D826',
  hair: '#7A4620',
  skin: '#FFB67E',
  iris: '#4E260D',
  pants: '#1C1C1E',
  sneaker: '#F6F7F8',
  sole: '#C3C8CE',
  ink: '#121216',
};

export const LEO_PALETTE: Palette = {
  hoodie: '#236B78',
  hair: '#222634',
  skin: '#E4A57A',
  iris: '#1F2430',
  pants: '#242938',
  sneaker: '#E6E8EC',
  sole: '#8F96A0',
  ink: '#101216',
  glasses: true,
};

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Draws Max (canonical Turn-1 flat 2D Roblox-inspired avatar) or Leo (matching universe)
 * centered horizontally at (x, y) where y is the bottom of the sneakers.
 */
export function drawBlockyCharacter(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  opts: DrawRigOptions
) {
  const {
    x,
    y,
    scale,
    t,
    expression,
    pose = 'stand',
    talking = false,
    facing = 1,
    blink = false,
    headTilt = 0,
    sweat = false,
    isReflection = false,
  } = opts;

  const breath = Math.sin(t * (expression === 'scared' || expression === 'panicked' ? 5.2 : 2.1));
  const bobY = breath * (expression === 'tired' ? 5 : 3.5);
  const shiverX =
    pose === 'tremble' || expression === 'scared'
      ? Math.sin(t * 42) * 3.5
      : 0;

  ctx.save();
  ctx.translate(x + shiverX, y);
  ctx.scale(scale * facing, scale);

  // Coordinate space matches Max's 540x960 canonical rig, origin shifted to (270, 900)
  ctx.translate(-270, -900);

  const ink = palette.ink;
  const sw = 9;
  ctx.lineWidth = sw;
  ctx.strokeStyle = ink;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft ground contact shadow (unless reflection in glass)
  if (!isReflection) {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(270, 904, 148, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sneakers (grounded)
  // Left sneaker
  ctx.fillStyle = palette.sneaker;
  ctx.beginPath();
  ctx.moveTo(150, 874);
  ctx.quadraticCurveTo(150, 822, 192, 822);
  ctx.lineTo(248, 822);
  ctx.lineTo(248, 898);
  ctx.quadraticCurveTo(195, 908, 150, 896);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.sole;
  ctx.beginPath();
  ctx.moveTo(150, 882);
  ctx.quadraticCurveTo(198, 894, 248, 884);
  ctx.lineTo(248, 898);
  ctx.quadraticCurveTo(198, 910, 150, 896);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.lineWidth = sw;

  roundRectPath(ctx, 176, 842, 42, 14, 7);
  ctx.fillStyle = palette.sneaker;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.lineWidth = sw;

  // Right sneaker
  ctx.fillStyle = palette.sneaker;
  ctx.beginPath();
  ctx.moveTo(292, 822);
  ctx.lineTo(348, 822);
  ctx.quadraticCurveTo(390, 822, 390, 874);
  ctx.lineTo(390, 896);
  ctx.quadraticCurveTo(345, 908, 292, 898);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = palette.sole;
  ctx.beginPath();
  ctx.moveTo(292, 884);
  ctx.quadraticCurveTo(342, 894, 390, 882);
  ctx.lineTo(390, 896);
  ctx.quadraticCurveTo(342, 910, 292, 898);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.lineWidth = sw;

  roundRectPath(ctx, 322, 842, 42, 14, 7);
  ctx.fillStyle = palette.sneaker;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.lineWidth = sw;

  // Straight blocky pants
  ctx.fillStyle = palette.pants;
  ctx.beginPath();
  ctx.moveTo(180, 568 + bobY * 0.5);
  ctx.lineTo(360, 568 + bobY * 0.5);
  ctx.lineTo(354, 834);
  ctx.quadraticCurveTo(326, 840, 296, 834);
  ctx.lineTo(282, 632 + bobY * 0.25);
  ctx.lineTo(258, 632 + bobY * 0.25);
  ctx.lineTo(244, 834);
  ctx.quadraticCurveTo(214, 840, 186, 834);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper body breathing transform
  ctx.save();
  ctx.translate(0, bobY);

  // Arms behind torso edge
  const armWave = Math.sin(t * 7.5) * 14;
  // Left Arm
  if (pose === 'tiredHold') {
    ctx.fillStyle = palette.hoodie;
    ctx.beginPath();
    ctx.moveTo(154, 344);
    ctx.lineTo(86, 434);
    ctx.lineTo(132, 310);
    ctx.lineTo(176, 318);
    ctx.lineTo(148, 412);
    ctx.lineTo(182, 396);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Hand on head/temple
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.arc(166, 260, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pose === 'wave') {
    // Left arm down
    drawStraightArm(ctx, palette, 'left', sw);
  } else {
    drawStraightArm(ctx, palette, 'left', sw);
  }

  // Right Arm
  if (pose === 'wave') {
    ctx.save();
    ctx.translate(384, 354);
    ctx.rotate(((-28 + armWave) * Math.PI) / 180);
    ctx.fillStyle = palette.hoodie;
    roundRectPath(ctx, -20, -172, 58, 178, 14);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -24, -182, 66, 26, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.arc(9, -204, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (pose === 'point') {
    ctx.save();
    ctx.translate(386, 356);
    ctx.rotate((-58 * Math.PI) / 180);
    ctx.fillStyle = palette.hoodie;
    roundRectPath(ctx, -18, 0, 56, 175, 14);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -20, 152, 60, 26, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.arc(10, 196, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pointing finger
    roundRectPath(ctx, 2, 206, 16, 38, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else {
    drawStraightArm(ctx, palette, 'right', sw);
  }

  // Hoodie torso
  ctx.fillStyle = palette.hoodie;
  ctx.beginPath();
  ctx.moveTo(154, 344);
  ctx.quadraticCurveTo(168, 334, 214, 330);
  ctx.lineTo(326, 330);
  ctx.quadraticCurveTo(372, 334, 386, 344);
  ctx.lineTo(374, 568);
  ctx.lineTo(166, 568);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waistband hem
  roundRectPath(ctx, 166, 544, 208, 28, 6);
  ctx.fillStyle = palette.hoodie;
  ctx.fill();
  ctx.stroke();

  // Front kangaroo pocket
  ctx.beginPath();
  ctx.moveTo(214, 470);
  ctx.lineTo(326, 470);
  ctx.lineTo(344, 544);
  ctx.lineTo(196, 544);
  ctx.closePath();
  ctx.lineWidth = 6.5;
  ctx.fillStyle = palette.hoodie;
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = sw;

  // Folded hood collar
  ctx.fillStyle = palette.hoodie;
  ctx.beginPath();
  ctx.moveTo(180, 326);
  ctx.quadraticCurveTo(216, 350, 270, 364);
  ctx.quadraticCurveTo(324, 350, 360, 326);
  ctx.quadraticCurveTo(356, 300, 328, 310);
  ctx.quadraticCurveTo(306, 338, 270, 344);
  ctx.quadraticCurveTo(234, 338, 212, 310);
  ctx.quadraticCurveTo(184, 300, 180, 326);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Drawstrings
  ctx.fillStyle = palette.sneaker;
  ctx.lineWidth = 5;
  roundRectPath(ctx, 240, 354, 12, 72, 6);
  ctx.fill();
  ctx.stroke();
  roundRectPath(ctx, 288, 354, 12, 72, 6);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = sw;

  // Neck
  ctx.fillStyle = palette.skin;
  ctx.fillRect(242, 314, 56, 44);
  ctx.strokeRect(242, 314, 56, 44);

  // HEAD GROUP (tiltable)
  ctx.save();
  ctx.translate(270, 310);
  ctx.rotate((headTilt * Math.PI) / 180);
  ctx.translate(-270, -310);

  // Square blocky head
  roundRectPath(ctx, 174, 138, 192, 190, 22);
  ctx.fillStyle = isReflection ? '#E9D8C8' : palette.skin;
  ctx.fill();
  ctx.stroke();

  // Messy hair (slightly darker/cooler for Leo)
  ctx.fillStyle = palette.hair;
  ctx.beginPath();
  if (palette.glasses) {
    // Leo's neat swept cartoon hair
    ctx.moveTo(174, 218);
    ctx.lineTo(156, 176);
    ctx.lineTo(166, 132);
    ctx.lineTo(202, 92);
    ctx.lineTo(256, 76);
    ctx.lineTo(318, 86);
    ctx.lineTo(366, 114);
    ctx.lineTo(382, 166);
    ctx.lineTo(366, 218);
    ctx.lineTo(354, 174);
    ctx.lineTo(318, 160);
    ctx.lineTo(278, 146);
    ctx.lineTo(222, 168);
    ctx.lineTo(186, 170);
    ctx.closePath();
  } else {
    // Canonical Max messy chestnut hair
    ctx.moveTo(174, 226);
    ctx.lineTo(160, 194);
    ctx.lineTo(168, 182);
    ctx.lineTo(144, 176);
    ctx.lineTo(160, 156);
    ctx.lineTo(142, 138);
    ctx.lineTo(174, 128);
    ctx.lineTo(166, 102);
    ctx.lineTo(196, 106);
    ctx.lineTo(216, 78);
    ctx.lineTo(236, 96);
    ctx.lineTo(276, 66);
    ctx.lineTo(296, 92);
    ctx.lineTo(338, 82);
    ctx.lineTo(338, 106);
    ctx.lineTo(376, 104);
    ctx.lineTo(364, 134);
    ctx.lineTo(394, 148);
    ctx.lineTo(374, 166);
    ctx.lineTo(390, 192);
    ctx.lineTo(366, 196);
    ctx.lineTo(364, 226);
    ctx.lineTo(356, 176);
    ctx.lineTo(326, 154);
    ctx.lineTo(318, 176);
    ctx.lineTo(292, 150);
    ctx.lineTo(282, 174);
    ctx.lineTo(248, 148);
    ctx.lineTo(232, 174);
    ctx.lineTo(208, 152);
    ctx.lineTo(190, 176);
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // EYEBROWS
  ctx.fillStyle = palette.hair;
  ctx.lineWidth = 5;
  if (expression === 'scared' || expression === 'panicked') {
    drawBrow(ctx, 196, 200, 240, 186);
    drawBrow(ctx, 344, 200, 300, 186);
  } else if (expression === 'creepySmile') {
    drawBrow(ctx, 196, 194, 242, 206);
    drawBrow(ctx, 344, 194, 298, 206);
  } else if (expression === 'tired') {
    drawBrow(ctx, 196, 212, 242, 206);
    drawBrow(ctx, 344, 212, 298, 206);
  } else {
    drawBrow(ctx, 198, 205, 242, 198);
    drawBrow(ctx, 342, 205, 298, 198);
  }

  // EYES
  const eyeRy =
    expression === 'shocked' || expression === 'panicked' || expression === 'creepySmile'
      ? 26
      : 22;

  if (blink && expression !== 'creepySmile' && expression !== 'shocked') {
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(198, 240);
    ctx.quadraticCurveTo(222, 250, 246, 240);
    ctx.moveTo(294, 240);
    ctx.quadraticCurveTo(318, 250, 342, 240);
    ctx.stroke();
  } else {
    // Left eye
    drawEye(ctx, 222, 240, 25, eyeRy, palette, expression);
    // Right eye
    drawEye(ctx, 318, 240, 25, eyeRy, palette, expression);

    // Exhausted drooping upper lids + dark bags for tired Max
    if (expression === 'tired') {
      ctx.fillStyle = palette.skin;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.rect(194, 214, 56, 22);
      ctx.rect(290, 214, 56, 22);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(197, 236);
      ctx.lineTo(247, 236);
      ctx.moveTo(293, 236);
      ctx.lineTo(343, 236);
      ctx.stroke();
      // Subtle under-eye bags
      ctx.strokeStyle = 'rgba(80, 42, 32, 0.45)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(222, 258, 18, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.moveTo(306, 271);
      ctx.arc(318, 258, 18, 0.25 * Math.PI, 0.75 * Math.PI);
      ctx.stroke();
      ctx.strokeStyle = ink;
    }
  }

  // Leo's round glasses
  if (palette.glasses) {
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = ink;
    ctx.beginPath();
    ctx.arc(222, 240, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(318, 240, 34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(256, 238);
    ctx.lineTo(284, 238);
    ctx.stroke();
  }

  // Nose
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = ink;
  ctx.beginPath();
  ctx.moveTo(259, 266);
  ctx.quadraticCurveTo(270, 274, 281, 266);
  ctx.stroke();

  // MOUTH (with live lip-sync talk modulation!)
  const talkOpen = talking ? Math.abs(Math.sin(t * 15)) * 12 : 0;
  ctx.lineWidth = 6.5;
  if (expression === 'creepySmile') {
    // Unnaturally wide eerie toothy grin!
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(206, 284);
    ctx.quadraticCurveTo(270, 342, 334, 284);
    ctx.quadraticCurveTo(270, 302, 206, 284);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Subtle vertical tooth lines
    ctx.lineWidth = 3;
    for (let tx = 228; tx <= 312; tx += 21) {
      ctx.beginPath();
      ctx.moveTo(tx, 293);
      ctx.lineTo(tx, 310);
      ctx.stroke();
    }
  } else if (expression === 'shocked' || expression === 'panicked') {
    ctx.fillStyle = '#3B1018';
    ctx.beginPath();
    ctx.ellipse(270, 298, 20, 14 + talkOpen * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'scared') {
    ctx.fillStyle = '#3B1018';
    roundRectPath(ctx, 240, 288, 60, 18 + talkOpen * 0.4, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(246, 295);
    ctx.lineTo(294, 295);
    ctx.stroke();
    ctx.strokeStyle = ink;
  } else if (expression === 'laugh') {
    ctx.fillStyle = '#C44536';
    ctx.beginPath();
    ctx.moveTo(234, 286);
    ctx.quadraticCurveTo(270, 326 + talkOpen * 0.4, 306, 286);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'tired') {
    ctx.beginPath();
    if (talkOpen > 3) {
      ctx.fillStyle = '#4A2020';
      ctx.ellipse(270, 298, 16, 6 + talkOpen * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.moveTo(250, 298);
      ctx.quadraticCurveTo(270, 291, 290, 298);
      ctx.stroke();
    }
  } else {
    if (talkOpen > 3) {
      ctx.fillStyle = '#4A2020';
      ctx.ellipse(270, 296, 18, 5 + talkOpen * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(244, 292);
      ctx.quadraticCurveTo(270, 308, 296, 292);
      ctx.stroke();
    }
  }

  // Nervous sweat drop
  if (sweat || expression === 'scared' || expression === 'panicked') {
    const dropY = 188 + ((t * 28) % 24);
    ctx.fillStyle = '#9AD8FF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(352, dropY - 12);
    ctx.quadraticCurveTo(364, dropY + 4, 352, dropY + 12);
    ctx.quadraticCurveTo(340, dropY + 4, 352, dropY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore(); // head group
  ctx.restore(); // breathing body
  ctx.restore(); // outer transform
}

function drawStraightArm(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  side: 'left' | 'right',
  sw: number
) {
  ctx.lineWidth = sw;
  ctx.fillStyle = palette.hoodie;
  if (side === 'left') {
    ctx.beginPath();
    ctx.moveTo(150, 344);
    ctx.lineTo(110, 538);
    ctx.lineTo(168, 548);
    ctx.lineTo(194, 420);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(114, 522);
    ctx.lineTo(170, 532);
    ctx.lineTo(166, 554);
    ctx.lineTo(110, 544);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.moveTo(116, 552);
    ctx.lineTo(164, 560);
    ctx.lineTo(168, 604);
    ctx.quadraticCurveTo(168, 622, 154, 624);
    ctx.lineTo(138, 624);
    ctx.lineTo(136, 598);
    ctx.lineTo(128, 624);
    ctx.quadraticCurveTo(112, 624, 106, 608);
    ctx.lineTo(108, 584);
    ctx.quadraticCurveTo(96, 578, 116, 552);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(390, 344);
    ctx.lineTo(430, 538);
    ctx.lineTo(372, 548);
    ctx.lineTo(346, 420);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(426, 522);
    ctx.lineTo(370, 532);
    ctx.lineTo(374, 554);
    ctx.lineTo(430, 544);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = palette.skin;
    ctx.beginPath();
    ctx.moveTo(424, 552);
    ctx.lineTo(376, 560);
    ctx.lineTo(372, 604);
    ctx.quadraticCurveTo(372, 622, 386, 624);
    ctx.lineTo(402, 624);
    ctx.lineTo(404, 598);
    ctx.lineTo(412, 624);
    ctx.quadraticCurveTo(428, 624, 434, 608);
    ctx.lineTo(432, 584);
    ctx.quadraticCurveTo(444, 578, 424, 552);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawBrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 5, x2, y2);
  ctx.lineWidth = 10;
  ctx.stroke();
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  palette: Palette,
  expression: RigExpression
) {
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (expression === 'creepySmile') {
    // Tiny piercing unblinking dark pinprick pupils!
    ctx.fillStyle = '#0A0A0C';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF4D5E';
    ctx.beginPath();
    ctx.arc(cx + 2, cy - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const pupilR = expression === 'shocked' || expression === 'scared' ? 5.5 : 8;
  ctx.fillStyle = palette.iris;
  ctx.beginPath();
  ctx.arc(cx, cy + 1, 13.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = palette.ink;
  ctx.beginPath();
  ctx.arc(cx, cy + 1, pupilR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx - 5, cy - 6, 4.8, 0, Math.PI * 2);
  ctx.fill();
}

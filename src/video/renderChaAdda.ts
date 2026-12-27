import { drawBlockyCharacter, MAX_PALETTE } from './drawCharacters';
import { getChaCaption, getChaScene } from './chaAddaTimeline';
import { VIDEO_HEIGHT, VIDEO_WIDTH } from './timeline';

const W = VIDEO_WIDTH;
const H = VIDEO_HEIGHT;

const SUG_PALETTE = MAX_PALETTE; // Sunny yellow hoodie (canonical hero!)

const BABU_PALETTE = {
  hoodie: '#238282', // Teal hoodie
  hair: '#222634',
  skin: '#E6A87E',
  iris: '#231D18',
  pants: '#222634',
  sneaker: '#F2F4F8',
  sole: '#9DA4B0',
  ink: '#121216',
};

const POLASH_PALETTE = {
  hoodie: '#6B52AE', // Playful purple hoodie
  hair: '#3A281E',
  skin: '#F0B68A',
  iris: '#2D1D14',
  pants: '#1D2230',
  sneaker: '#F2F4F8',
  sole: '#9DA4B0',
  ink: '#121216',
};

const RAKIB_PALETTE = {
  hoodie: '#3B7D5C', // Forest green hoodie
  hair: '#20222A',
  skin: '#D99B72',
  iris: '#1F1B18',
  pants: '#1E222E',
  sneaker: '#E6E8EC',
  sole: '#8F96A0',
  ink: '#121216',
};

const BORO_BHAI_PALETTE = {
  hoodie: '#283652', // Strict older brother slate shirt
  hair: '#1A1C24',
  skin: '#D69469',
  iris: '#1A1614',
  pants: '#181C26',
  sneaker: '#1E1D1C',
  sole: '#121110',
  ink: '#0E1014',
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

function isBlink(t: number, offset = 0) {
  const c = (t + offset) % 3.2;
  return c > 3.07 && c < 3.2;
}

export function renderChaAddaFrame(
  ctx: CanvasRenderingContext2D,
  targetW: number,
  targetH: number,
  t: number,
  options?: { showCaptions?: boolean }
) {
  const showCaptions = options?.showCaptions ?? true;
  ctx.save();
  ctx.scale(targetW / W, targetH / H);

  const scene = getChaScene(t);
  const u = clamp((t - scene.start) / Math.max(0.001, scene.end - scene.start), 0, 1);

  // Dynamic zoom/shake on Boro Bhai's sudden entry!
  const entryShake = t >= 27.3 && t <= 28.4 ? Math.sin(t * 72) * 14 * (1 - (t - 27.3) / 1.1) : 0;
  const zoom =
    scene.id === 'ca_boro_bhai_entry' && t < 31.2
      ? lerp(1.02, 1.14, easeOut((t - 27.2) / 1.0))
      : scene.id === 'ca_500_taka'
      ? 1.06
      : 1.0;

  ctx.save();
  ctx.translate(W / 2 + entryShake, H * 0.56);
  ctx.scale(zoom, zoom);
  ctx.translate(-W / 2, -H * 0.56);

  drawChaStallBackdrop(ctx, t, scene.id === 'ca_boro_bhai_entry' && t < 32.0);

  if (scene.id === 'ca_intro' || scene.id === 'ca_bill_question') {
    const laughBounce = scene.id === 'ca_intro' && t < 1.6 ? Math.abs(Math.sin(t * 14)) * 12 : 0;
    drawBlockyCharacter(ctx, POLASH_PALETTE, {
      x: 200,
      y: 1385,
      scale: 0.78,
      t,
      expression: 'neutral',
      blink: isBlink(t, 0.4),
    });
    drawBlockyCharacter(ctx, BABU_PALETTE, {
      x: 860,
      y: 1385,
      scale: 0.8,
      t,
      expression: scene.id === 'ca_bill_question' ? 'laugh' : 'neutral',
      talking: t >= 8.4 && t <= 11.1,
      pose: scene.id === 'ca_bill_question' ? 'wave' : 'stand',
      blink: isBlink(t, 1.2),
    });
    drawBlockyCharacter(ctx, SUG_PALETTE, {
      x: 540,
      y: 1410 - laughBounce,
      scale: 0.96,
      t,
      expression: t >= 12.2 && t <= 16.0 ? 'tired' : 'laugh',
      talking: t < 7.0 || (t >= 12.2 && t <= 16.0),
      pose: scene.id === 'ca_intro' ? 'wave' : 'tiredHold',
      blink: isBlink(t, 0.8),
    });
    // Steaming tea cup floating in front of Babu
    drawTeaCup(ctx, 795, 1180, t);
  } else if (scene.id === 'ca_500_taka') {
    const laughAll = t >= 24.4;
    const bounce = laughAll ? Math.abs(Math.sin(t * 14)) * 14 : 0;
    drawBlockyCharacter(ctx, POLASH_PALETTE, {
      x: 230,
      y: 1410 - bounce,
      scale: 0.9,
      t,
      expression: 'laugh',
      talking: t >= 17.2 && t <= 20.9,
      pose: 'point',
    });
    drawBlockyCharacter(ctx, SUG_PALETTE, {
      x: 680,
      y: 1410 - bounce,
      scale: 0.96,
      t,
      expression: t >= 21.3 ? 'laugh' : 'shocked',
      talking: t >= 21.3 && t <= 26.8,
      pose: t >= 21.3 ? 'wave' : 'stand',
    });

    // Giant comedic ৳500 TAKA note popup ("MANOSHIK SUPPORT"!)
    const pop = easeOut(clamp((t - 17.4) / 0.45, 0, 1));
    ctx.save();
    ctx.translate(540, 560);
    ctx.scale(pop, pop);
    ctx.rotate(-0.08 + Math.sin(t * 4) * 0.03);
    ctx.fillStyle = '#E6F5E9';
    ctx.strokeStyle = '#156A36';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.roundRect(-215, -100, 430, 200, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#156A36';
    ctx.font = '800 84px "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('৳ 500', 0, -14);
    ctx.font = '700 28px "Noto Sans Bengali", sans-serif';
    ctx.fillText(t >= 21.3 ? 'মানসিক সাপোর্ট!' : 'পকেটে পাওয়া গেছে!', 0, 56);
    ctx.restore();
  } else if (scene.id === 'ca_boro_bhai_entry') {
    // Dramatic Boro Bhai looming in center-back!
    const enter = easeOut(clamp((t - 27.3) / 0.5, 0, 1));
    drawBlockyCharacter(ctx, BORO_BHAI_PALETTE, {
      x: 540,
      y: lerp(1520, 1365, enter),
      scale: 1.08,
      t,
      expression: 'creepySmile', // stern fierce look — swap to angry-like frown with thick brow
      talking: t >= 27.3 && t <= 31.4,
      pose: 'stand',
    });
    // Override stern mustache for Boro Bhai
    drawMustache(ctx, 540, lerp(1520, 1365, enter), 1.08, t);

    // Friends panic in foreground hiding cup & phone!
    const hideDrop = t >= 32.0 ? 20 : 0;
    drawBlockyCharacter(ctx, BABU_PALETTE, {
      x: 200,
      y: 1460 + hideDrop,
      scale: 0.78,
      t,
      expression: 'scared',
      pose: 'tremble',
      sweat: true,
    });
    drawBlockyCharacter(ctx, RAKIB_PALETTE, {
      x: 880,
      y: 1460 + hideDrop,
      scale: 0.78,
      t,
      expression: 'scared',
      pose: 'tremble',
      sweat: true,
    });

    // Hiding prop callout badges
    if (t >= 31.8) {
      drawSpeechTag(ctx, 200, 820, 'কাপ লুকায়!');
      drawSpeechTag(ctx, 880, 820, 'ফোন বন্ধ!');
    }
  } else if (scene.id === 'ca_scold_roast') {
    drawBlockyCharacter(ctx, BORO_BHAI_PALETTE, {
      x: 310,
      y: 1420,
      scale: 1.0,
      t,
      expression: 'shocked',
      talking: (t >= 38.8 && t <= 41.3) || (t >= 47.2 && t <= 50.1),
      pose: 'point',
    });
    drawMustache(ctx, 310, 1420, 1.0, t);

    drawBlockyCharacter(ctx, SUG_PALETTE, {
      x: 750,
      y: 1420,
      scale: 0.96,
      t,
      expression: t >= 41.5 && t <= 46.0 ? 'laugh' : 'scared',
      talking: t >= 41.5 && t <= 46.0,
      pose: t >= 41.5 && t <= 46.0 ? 'wave' : 'tremble',
      sweat: t >= 47.0,
    });
  } else if (scene.id === 'ca_escape_punchline') {
    // Friends bolt offscreen with dust clouds after 54.2s!
    const runU = clamp((t - 54.2) / 1.1, 0, 1);
    if (runU < 1) {
      drawBlockyCharacter(ctx, SUG_PALETTE, {
        x: lerp(420, -260, runU),
        y: 1420 - Math.abs(Math.sin(t * 24)) * 22,
        scale: 0.92,
        t,
        expression: 'panicked',
        pose: 'wave',
      });
      drawBlockyCharacter(ctx, POLASH_PALETTE, {
        x: lerp(640, 1340, runU),
        y: 1420 - Math.abs(Math.sin(t * 26)) * 22,
        scale: 0.9,
        t,
        expression: 'panicked',
        pose: 'wave',
      });
      // Cartoon dust puff
      ctx.fillStyle = 'rgba(255,244,218,0.85)';
      ctx.beginPath();
      ctx.arc(lerp(420, 180, runU), 1370, 56 * (1 - runU * 0.4), 0, Math.PI * 2);
      ctx.arc(lerp(640, 880, runU), 1370, 48 * (1 - runU * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }

    // Boro Bhai stunned on left while ONLY Babu stays calmly with the bill!
    drawBlockyCharacter(ctx, BORO_BHAI_PALETTE, {
      x: 280,
      y: 1420,
      scale: 0.96,
      t,
      expression: t >= 57.5 ? 'shocked' : 'neutral',
    });
    drawMustache(ctx, 280, 1420, 0.96, t);

    drawBlockyCharacter(ctx, BABU_PALETTE, {
      x: 740,
      y: 1420,
      scale: 0.98,
      t,
      expression: 'laugh',
      talking: t >= 57.5,
      pose: 'wave',
    });

    // Receipt BILL fluttering in front of Babu!
    if (t >= 56.5) {
      ctx.save();
      ctx.translate(610, 1020 + Math.sin(t * 5) * 10);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#FFFDF5';
      ctx.strokeStyle = '#141414';
      ctx.lineWidth = 7;
      ctx.fillRect(-72, -100, 144, 200);
      ctx.strokeRect(-72, -100, 144, 200);
      ctx.fillStyle = '#C83E4D';
      ctx.font = '800 32px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('BILL', 0, -40);
      ctx.fillStyle = '#141414';
      ctx.font = '700 28px "Bricolage Grotesque", sans-serif';
      ctx.fillText('৳ 320', 0, 26);
      ctx.restore();
    }
  } else if (scene.id === 'ca_end_screen') {
    ctx.fillStyle = 'rgba(20, 14, 10, 0.72)';
    ctx.fillRect(-80, -80, W + 160, H + 160);
    const p = 1 + 0.04 * Math.sin(t * 6.5);
    ctx.save();
    ctx.translate(W / 2, H * 0.44);
    ctx.scale(p, p);
    ctx.fillStyle = '#F8D826';
    ctx.strokeStyle = '#121216';
    ctx.lineWidth = 18;
    ctx.font = '800 66px "Noto Sans Bengali", "Bricolage Grotesque", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText('তোমাদের গ্রুপেও', 0, -64);
    ctx.fillText('তোমাদের গ্রুপেও', 0, -64);
    ctx.strokeText('এমন বন্ধু আছে?', 0, 32);
    ctx.fillText('এমন বন্ধু আছে?', 0, 32);
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 38px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Tag them in the comments!', W / 2, H * 0.59);
  }

  ctx.restore(); // zoom/shake transform

  // Red warning tint flash on Boro Bhai's entrance
  if (t >= 27.3 && t <= 28.1) {
    const f = 1 - (t - 27.3) / 0.8;
    ctx.fillStyle = `rgba(220, 38, 60, ${f * 0.34})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Captions
  const cap = getChaCaption(t);
  if (showCaptions && cap && scene.id !== 'ca_end_screen') {
    drawBengaliCaption(ctx, cap.text, cap.speaker, cap.accent ?? 'yellow');
  }

  // Quiet top title badge on opening 2.4s
  if (t < 2.6) {
    ctx.save();
    ctx.globalAlpha = clamp(1 - (t - 1.9) / 0.7, 0, 1);
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.roundRect(W / 2 - 220, 108, 440, 62, 16);
    ctx.fill();
    ctx.fillStyle = '#F8D826';
    ctx.font = '700 30px "Noto Sans Bengali", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('চায়ের দোকানের আড্ডা', W / 2, 141);
    ctx.restore();
  }

  ctx.restore();
}

function drawChaStallBackdrop(ctx: CanvasRenderingContext2D, t: number, dramaticDark = false) {
  // Warm golden sunset / evening sky
  const sky = ctx.createLinearGradient(0, 0, 0, 1280);
  if (dramaticDark) {
    sky.addColorStop(0, '#2B1622');
    sky.addColorStop(1, '#5E2428');
  } else {
    sky.addColorStop(0, '#2E4568');
    sky.addColorStop(0.55, '#C46D48');
    sky.addColorStop(1, '#F2AE57');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(-100, -100, W + 200, 1480);

  // Warm street pavement
  ctx.fillStyle = '#3B2F2C';
  ctx.fillRect(-100, 1340, W + 200, 680);

  // Tea Stall Wooden Counter & Awning
  ctx.fillStyle = '#6B4229';
  ctx.strokeStyle = '#1A120E';
  ctx.lineWidth = 10;
  ctx.fillRect(100, 820, 880, 520);
  ctx.strokeRect(100, 820, 880, 520);

  // Colorful red & cream striped awning
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#C83E4D' : '#FFF3DC';
    ctx.fillRect(60 + i * 120, 320, 120, 120);
    ctx.strokeRect(60 + i * 120, 320, 120, 120);
  }

  // Warm hanging cafe bulbs
  for (let bx = 180; bx <= 900; bx += 180) {
    const glow = ctx.createRadialGradient(bx, 470, 6, bx, 470, 96);
    glow.addColorStop(0, 'rgba(255, 232, 128, 0.85)');
    glow.addColorStop(1, 'rgba(255, 232, 128, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(bx, 470, 96, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF4B8';
    ctx.beginPath();
    ctx.arc(bx, 470, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hanging stall sign
  ctx.fillStyle = '#23354A';
  ctx.beginPath();
  ctx.roundRect(300, 200, 480, 100, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F8D826';
  ctx.font = '800 44px "Noto Sans Bengali", "Bricolage Grotesque", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('মামা চা স্টল', 540, 252);

  // Wooden bench in foreground
  ctx.fillStyle = '#8C5835';
  ctx.fillRect(140, 1260, 800, 42);
  ctx.strokeRect(140, 1260, 800, 42);

  // Floating gentle evening dust/steam
  for (let i = 0; i < 8; i++) {
    const sx = 240 + i * 85;
    const sy = 1040 - ((t * 45 + i * 90) % 240);
    ctx.fillStyle = 'rgba(255, 248, 235, 0.16)';
    ctx.beginPath();
    ctx.arc(sx, sy, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTeaCup(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#C97B4B';
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.lineTo(26, -24);
  ctx.lineTo(18, 26);
  ctx.lineTo(-18, 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Steam curl
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-6, -32);
  ctx.quadraticCurveTo(-14, -54, -4 + Math.sin(t * 5) * 6, -74);
  ctx.stroke();
  ctx.restore();
}

function drawMustache(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, t: number) {
  const bob = Math.sin(t * 2.1) * 3.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-270, -900 + bob);
  ctx.fillStyle = '#1A1C24';
  ctx.beginPath();
  ctx.roundRect(228, 274, 84, 18, 9);
  ctx.fill();
  ctx.restore();
}

function drawSpeechTag(ctx: CanvasRenderingContext2D, x: number, y: number, label: string) {
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#141414';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x - 115, y - 36, 230, 72, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#C83E4D';
  ctx.font = '800 30px "Noto Sans Bengali", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + 2);
  ctx.restore();
}

function drawBengaliCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  speaker: string | undefined,
  accent: 'yellow' | 'orange' | 'crimson' | 'teal'
) {
  ctx.save();
  const colorMap = {
    yellow: '#F8D826',
    orange: '#FB923C',
    crimson: '#FF4D5E',
    teal: '#5EEAD4',
  };
  const accentHex = colorMap[accent];
  const yCenter = 1605;

  if (speaker) {
    ctx.font = '700 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = accentHex;
    ctx.fillText(speaker, W / 2, yCenter - 86);
  }

  ctx.font = '800 54px "Noto Sans Bengali", "Bricolage Grotesque", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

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

  const lineH = 74;
  const startY = yCenter - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, li) => {
    const ly = startY + li * lineH;
    ctx.lineWidth = 16;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(12, 10, 12, 0.94)';
    ctx.strokeText(line, W / 2, ly);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(line, W / 2, ly);
  });
  ctx.restore();
}

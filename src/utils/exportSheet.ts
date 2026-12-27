import { CANONICAL_PALETTE, CharacterColors, MAX_REFERENCE_IMAGE } from '../data/maxSpec';

function triggerDownload(url: string, filename: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Exports the generated 9:16 reference sheet as a crisp 1080x1920 PNG.
 * Optionally bakes animation proportion guides onto the exported sheet.
 */
export async function exportReferenceSheetPng(options?: {
  withGuides?: boolean;
  filename?: string;
}): Promise<void> {
  const withGuides = options?.withGuides ?? false;
  const filename =
    options?.filename ??
    (withGuides ? 'max-reference-sheet-guides-9x16.png' : 'max-reference-sheet-9x16.png');

  const img = new Image();
  img.crossOrigin = 'anonymous';

  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to load reference image'));
    img.src = MAX_REFERENCE_IMAGE;
  });

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Pure white animation background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  // Draw character sheet fitted cleanly inside 9:16
  const scale = Math.min(width / img.naturalWidth, height / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const offsetX = (width - drawW) / 2;
  const offsetY = (height - drawH) / 2;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

  if (withGuides) {
    // Center symmetry axis
    ctx.save();
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(width / 2, 48);
    ctx.lineTo(width / 2, height - 48);
    ctx.stroke();

    // Head-height proportional lines (aligned to Max's 4-head vertical span)
    const levels = [
      { label: '0H · CROWN', y: height * 0.045 },
      { label: '1H · CHIN', y: height * 0.285 },
      { label: '2H · WAIST', y: height * 0.54 },
      { label: '3H · KNEE', y: height * 0.76 },
      { label: '4H · SOLE', y: height * 0.955 },
    ];

    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = 'rgba(20, 20, 20, 0.24)';
    ctx.fillStyle = '#525252';
    ctx.font = '500 22px monospace';
    ctx.textBaseline = 'bottom';

    for (const lvl of levels) {
      ctx.beginPath();
      ctx.moveTo(48, lvl.y);
      ctx.lineTo(width - 48, lvl.y);
      ctx.stroke();
      ctx.fillText(lvl.label, 56, lvl.y - 8);
    }

    // Minimal title stamp at top right
    ctx.fillStyle = '#141414';
    ctx.font = '700 32px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText('MAX', width - 56, 48);
    ctx.fillStyle = '#666662';
    ctx.font = '500 20px monospace';
    ctx.fillText('FRONT · 9:16', width - 56, 88);
    ctx.restore();
  }

  const dataUrl = canvas.toDataURL('image/png');
  triggerDownload(dataUrl, filename);
}

/**
 * Exports an SVG DOM element directly as a clean .svg file.
 */
export function exportSvgElement(svgEl: SVGSVGElement, filename = 'max-vector-rig.svg'): void {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(clone);
  const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${source}`], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  triggerDownload(url, filename);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Rasterizes the SVG rig element onto a pure white 1080x1920 9:16 PNG canvas.
 */
export async function exportSvgAs9x16Png(
  svgEl: SVGSVGElement,
  options?: {
    colors?: CharacterColors;
    viewLabel?: string;
    includeHeader?: boolean;
    filename?: string;
  }
): Promise<void> {
  const includeHeader = options?.includeHeader ?? true;
  const viewLabel = (options?.viewLabel ?? 'FRONT').toUpperCase();
  const filename = options?.filename ?? `max-vector-${viewLabel.toLowerCase()}-9x16.png`;
  const colors = options?.colors;

  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serializer = new XMLSerializer();
  const source = serializer.serializeToString(clone);
  const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Failed to rasterize SVG'));
    img.src = svgUrl;
  });

  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    URL.revokeObjectURL(svgUrl);
    return;
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const topMargin = includeHeader ? 160 : 80;
  const bottomMargin = includeHeader && colors ? 180 : 80;
  const availH = height - topMargin - bottomMargin;
  const availW = width - 120;

  const vb = svgEl.viewBox.baseVal;
  const aspect = vb && vb.height > 0 ? vb.width / vb.height : 9 / 16;
  let drawW = availW;
  let drawH = drawW / aspect;
  if (drawH > availH) {
    drawH = availH;
    drawW = drawH * aspect;
  }

  ctx.drawImage(img, (width - drawW) / 2, topMargin + (availH - drawH) / 2, drawW, drawH);

  if (includeHeader) {
    ctx.fillStyle = '#141414';
    ctx.font = '700 54px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('MAX', 72, 64);

    ctx.fillStyle = '#666662';
    ctx.font = '500 24px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`VECTOR RIG · ${viewLabel} · 9:16`, width - 72, 82);

    if (colors) {
      const swatchList = [
        { label: 'HOODIE', hex: colors.hoodie },
        { label: 'HAIR', hex: colors.hair },
        { label: 'SKIN', hex: colors.skin },
        { label: 'PANTS', hex: colors.pants },
        { label: 'SHOES', hex: colors.sneaker },
      ];
      const sw = 56;
      const gap = 36;
      const totalW = swatchList.length * sw + (swatchList.length - 1) * gap;
      let sx = (width - totalW) / 2;
      const sy = height - 132;
      swatchList.forEach((item) => {
        ctx.fillStyle = item.hex;
        ctx.strokeStyle = '#141414';
        ctx.lineWidth = 3;
        ctx.fillRect(sx, sy, sw, sw);
        ctx.strokeRect(sx, sy, sw, sw);
        ctx.fillStyle = '#666662';
        ctx.font = '500 18px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(item.hex.toUpperCase(), sx + sw / 2, sy + sw + 24);
        sx += sw + gap;
      });
    }
  }

  URL.revokeObjectURL(svgUrl);
  triggerDownload(canvas.toDataURL('image/png'), filename);
}

/**
 * Generates clean CSS custom properties for Max's palette.
 */
export function buildPaletteCss(colors?: Partial<CharacterColors>): string {
  const lines = CANONICAL_PALETTE.map((swatch) => {
    const value =
      colors && swatch.id in colors ? colors[swatch.id as keyof CharacterColors] ?? swatch.hex : swatch.hex;
    return `  --max-${swatch.id}: ${value.toUpperCase()};`;
  });
  return `:root {\n${lines.join('\n')}\n}`;
}

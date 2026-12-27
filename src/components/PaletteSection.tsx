import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CANONICAL_PALETTE, MAX_REFERENCE_IMAGE, PaletteSwatch } from '../data/maxSpec';
import { buildPaletteCss } from '../utils/exportSheet';

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function PaletteSection() {
  const [swatches, setSwatches] = useState<PaletteSwatch[]>(CANONICAL_PALETTE);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Sample exact flat colors from the rendered 9:16 reference sheet
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);

        setSwatches((prev) =>
          prev.map((swatch) => {
            if (!swatch.sampleAt) return swatch;
            const px = Math.floor(img.naturalWidth * swatch.sampleAt.x);
            const py = Math.floor(img.naturalHeight * swatch.sampleAt.y);
            const data = ctx.getImageData(px, py, 1, 1).data;
            return { ...swatch, hex: rgbToHex(data[0], data[1], data[2]) };
          })
        );
      } catch {
        // Keep canonical defaults if canvas read is unavailable
      }
    };
    img.src = MAX_REFERENCE_IMAGE;
  }, []);

  const copyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1600);
    } catch {
      // Clipboard blocked in restricted sandbox
    }
  };

  const handleCopyAllCss = () => {
    const colorMap = Object.fromEntries(swatches.map((s) => [s.id, s.hex]));
    copyText('__all_css', buildPaletteCss(colorMap));
  };

  return (
    <section id="palette" className="py-20 border-t border-hairline">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-muted">Color Key</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-ink">
              Canonical flat palette
            </h2>
            <p className="mt-3 text-base text-muted leading-relaxed">
              Sampled directly from Max’s 9:16 reference sheet. Click any swatch to copy its exact hex value.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyAllCss}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-white text-ink border border-hairline rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0 w-fit"
          >
            {copiedId === '__all_css' ? (
              <>
                <Check className="w-3.5 h-3.5" />
                Copied CSS Tokens
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy CSS Variables
              </>
            )}
          </button>
        </div>

        <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-5">
          {swatches.map((swatch) => {
            const isCopied = copiedId === swatch.id;
            const isLight =
              swatch.id === 'sneaker' || swatch.id === 'sole' || swatch.id === 'hoodie' || swatch.id === 'skin';
            return (
              <button
                key={swatch.id}
                type="button"
                onClick={() => copyText(swatch.id, swatch.hex.toUpperCase())}
                className="group text-left flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 rounded-xl"
                aria-label={`Copy ${swatch.name} color ${swatch.hex}`}
              >
                <div
                  className="relative w-full aspect-[4/3] rounded-xl border border-hairline transition-transform duration-150 group-hover:-translate-y-0.5"
                  style={{ backgroundColor: swatch.hex }}
                >
                  <span
                    className={`absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md transition-opacity ${
                      isCopied ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    } ${
                      isLight
                        ? 'bg-ink/90 text-white'
                        : 'bg-white/95 text-ink'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">{swatch.name}</span>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {swatch.hex.toUpperCase()}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted leading-relaxed">{swatch.usage}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { MAX_REFERENCE_IMAGE } from '../data/maxSpec';

interface ReferenceViewerProps {
  showGuides: boolean;
  showGrid: boolean;
  silhouetteMode: boolean;
  onOpenLightbox: () => void;
}

const HEAD_GUIDES = [
  { label: '0H · Crown', pct: 4.5 },
  { label: '1H · Chin', pct: 28.5 },
  { label: '2H · Waist', pct: 54 },
  { label: '3H · Knee', pct: 76 },
  { label: '4H · Sole', pct: 95.5 },
];

export function ReferenceViewer({
  showGuides,
  showGrid,
  silhouetteMode,
  onOpenLightbox,
}: ReferenceViewerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex flex-col h-full">
      <button
        type="button"
        onClick={onOpenLightbox}
        className="group relative w-full max-w-[440px] mx-auto aspect-[9/16] bg-white border border-hairline rounded-2xl overflow-hidden cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 transition-transform duration-200 hover:-translate-y-0.5"
        aria-label="Inspect Max 9:16 character reference sheet fullscreen"
      >
        {/* Subtle blueprint drafting grid layer */}
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none studio-grid-bg opacity-90 z-10"
            aria-hidden="true"
          />
        )}

        {/* Primary 9:16 artwork */}
        {!imgFailed ? (
          <img
            src={MAX_REFERENCE_IMAGE}
            alt="Max — flat 2D Roblox-inspired cartoon avatar full-body front-facing character reference sheet on pure white background"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className={`relative z-0 w-full h-full object-contain bg-white transition-all duration-200 ${
              silhouetteMode ? 'brightness-0 contrast-200' : ''
            } ${showGrid ? 'mix-blend-multiply' : ''}`}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-canvas text-ink">
            <span className="font-display text-2xl font-bold tracking-tight">Max</span>
            <p className="mt-2 text-sm text-muted">9:16 reference sheet unavailable</p>
          </div>
        )}

        {/* Animation model guide lines */}
        {showGuides && (
          <div className="absolute inset-0 pointer-events-none z-20" aria-hidden="true">
            {/* Vertical symmetry axis */}
            <div className="absolute top-3 bottom-3 left-1/2 -translate-x-px border-l border-dashed border-blue-600/50" />
            {/* Safe margin frame */}
            <div className="absolute inset-3 border border-dashed border-ink/15 rounded-lg" />
            {/* Head-height horizontal guides */}
            {HEAD_GUIDES.map((g) => (
              <div
                key={g.label}
                style={{ top: `${g.pct}%` }}
                className="absolute left-3 right-3 border-t border-dashed border-ink/25"
              >
                <span className="inline-block -translate-y-full pb-0.5 font-mono text-[10px] leading-none text-zinc-600 bg-white/85 px-1">
                  {g.label}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Hover affordance */}
        <span
          className="absolute top-3 right-3 z-30 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-ink bg-white/95 border border-hairline rounded-lg opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150"
          aria-hidden="true"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          Inspect
        </span>
      </button>

      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-muted max-w-[440px] mx-auto w-full">
        <span>Front neutral pose</span>
        <span aria-hidden="true">·</span>
        <span className="font-mono tabular-nums">9:16</span>
        <span aria-hidden="true">·</span>
        <span>Pure white #FFFFFF</span>
      </div>
    </div>
  );
}

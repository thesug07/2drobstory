import { useEffect, useState } from 'react';
import { Download, Ruler, X, ZoomIn, ZoomOut } from 'lucide-react';
import { MAX_REFERENCE_IMAGE } from '../data/maxSpec';
import { exportReferenceSheetPng } from '../utils/exportSheet';

interface LightboxModalProps {
  open: boolean;
  onClose: () => void;
  initialGuides?: boolean;
}

const HEAD_GUIDES = [
  { label: '0H · Crown', pct: 4.5 },
  { label: '1H · Chin', pct: 28.5 },
  { label: '2H · Waist', pct: 54 },
  { label: '3H · Knee', pct: 76 },
  { label: '4H · Sole', pct: 95.5 },
];

export function LightboxModal({ open, onClose, initialGuides = false }: LightboxModalProps) {
  const [zoomed, setZoomed] = useState(false);
  const [guides, setGuides] = useState(initialGuides);
  const [darkBackdrop, setDarkBackdrop] = useState(false);

  useEffect(() => {
    setGuides(initialGuides);
  }, [initialGuides, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col ${
        darkBackdrop ? 'bg-zinc-950 text-white' : 'bg-canvas text-ink'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="Max character reference sheet fullscreen viewer"
    >
      {/* Top toolbar */}
      <div
        className={`flex items-center justify-between gap-4 px-5 py-3 border-b ${
          darkBackdrop ? 'border-zinc-800' : 'border-hairline'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-display font-bold text-base tracking-tight whitespace-nowrap shrink-0">
            Max Reference Sheet
          </span>
          <span className={`text-xs whitespace-nowrap hidden sm:inline ${darkBackdrop ? 'text-zinc-400' : 'text-muted'}`}>
            Front Pose · 9:16 Vertical
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setGuides((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              guides
                ? 'bg-hoodie text-ink border-ink/20'
                : darkBackdrop
                ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'border-hairline text-ink hover:bg-zinc-100'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            Guides
          </button>

          <button
            type="button"
            onClick={() => setDarkBackdrop((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              darkBackdrop
                ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'border-hairline text-ink hover:bg-zinc-100'
            }`}
          >
            {darkBackdrop ? 'Light Backdrop' : 'Dark Backdrop'}
          </button>

          <button
            type="button"
            onClick={() => setZoomed((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              darkBackdrop
                ? 'border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'border-hairline text-ink hover:bg-zinc-100'
            }`}
            aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
          >
            {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
            {zoomed ? '100%' : '150%'}
          </button>

          <button
            type="button"
            onClick={() => exportReferenceSheetPng({ withGuides: guides })}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              darkBackdrop
                ? 'bg-white text-ink hover:bg-zinc-200'
                : 'bg-ink text-white hover:bg-zinc-800'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            Download
          </button>

          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors shrink-0 ${
              darkBackdrop ? 'hover:bg-zinc-800 text-zinc-200' : 'hover:bg-zinc-200/70 text-ink'
            }`}
            aria-label="Close fullscreen viewer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas area */}
      <div className="flex-1 overflow-auto flex items-center justify-center p-6">
        <div
          className={`relative aspect-[9/16] bg-white rounded-xl border border-hairline overflow-hidden transition-transform duration-200 origin-center ${
            zoomed ? 'h-[125vh] cursor-zoom-out' : 'h-full max-h-[82vh] cursor-zoom-in'
          }`}
          onClick={() => setZoomed((v) => !v)}
        >
          <img
            src={MAX_REFERENCE_IMAGE}
            alt="Max full-body front-facing character reference sheet"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain bg-white"
          />

          {guides && (
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              <div className="absolute top-3 bottom-3 left-1/2 -translate-x-px border-l border-dashed border-blue-600/55" />
              {HEAD_GUIDES.map((g) => (
                <div
                  key={g.label}
                  style={{ top: `${g.pct}%` }}
                  className="absolute left-3 right-3 border-t border-dashed border-ink/30"
                >
                  <span className="inline-block -translate-y-full pb-0.5 font-mono text-[10px] leading-none text-zinc-700 bg-white/90 px-1">
                    {g.label}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

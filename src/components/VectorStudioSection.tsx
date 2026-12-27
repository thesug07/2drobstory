import { useRef, useState } from 'react';
import { Download, RotateCcw, Ruler } from 'lucide-react';
import { CharacterColors, DEFAULT_MAX_COLORS } from '../data/maxSpec';
import {
  CharacterExpression,
  CharacterPose,
  CharacterView,
  MaxVectorCharacter,
} from './MaxVectorCharacter';
import { exportSvgAs9x16Png, exportSvgElement } from '../utils/exportSheet';

interface VectorStudioSectionProps {
  colors: CharacterColors;
  onChangeColor: (key: keyof CharacterColors, hex: string) => void;
  onResetColors: () => void;
}

const VIEWS: { id: CharacterView; label: string }[] = [
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Back' },
];

const EXPRESSIONS: { id: CharacterExpression; label: string }[] = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'happy', label: 'Happy' },
  { id: 'surprised', label: 'Surprised' },
  { id: 'wink', label: 'Wink' },
  { id: 'determined', label: 'Determined' },
];

const POSES: { id: CharacterPose; label: string }[] = [
  { id: 'stand', label: 'Neutral Stand' },
  { id: 'wave', label: 'Wave' },
  { id: 'hips', label: 'Hands on Hips' },
];

const COLOR_FIELDS: { key: keyof CharacterColors; label: string }[] = [
  { key: 'hoodie', label: 'Hoodie' },
  { key: 'hair', label: 'Hair' },
  { key: 'skin', label: 'Skin' },
  { key: 'pants', label: 'Pants' },
  { key: 'sneaker', label: 'Sneakers' },
];

export function VectorStudioSection({
  colors,
  onChangeColor,
  onResetColors,
}: VectorStudioSectionProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [view, setView] = useState<CharacterView>('front');
  const [expression, setExpression] = useState<CharacterExpression>('neutral');
  const [pose, setPose] = useState<CharacterPose>('stand');
  const [strokeWidth, setStrokeWidth] = useState(8);
  const [showGuides, setShowGuides] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const isCustomized =
    Object.keys(DEFAULT_MAX_COLORS).some(
      (k) =>
        colors[k as keyof CharacterColors].toUpperCase() !==
        DEFAULT_MAX_COLORS[k as keyof CharacterColors].toUpperCase()
    ) || strokeWidth !== 8;

  const handleReset = () => {
    onResetColors();
    setStrokeWidth(8);
    setView('front');
    setExpression('neutral');
    setPose('stand');
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    exportSvgElement(svgRef.current, `max-${view}-${expression}.svg`);
  };

  const handleDownloadPng = async () => {
    if (!svgRef.current || isExporting) return;
    setIsExporting(true);
    try {
      await exportSvgAs9x16Png(svgRef.current, {
        colors,
        viewLabel: view,
        includeHeader: true,
        filename: `max-vector-${view}-9x16.png`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section id="vector-rig" className="py-20 border-t border-hairline">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-muted">Editable Turnaround Rig</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-ink">
            Interactive vector sheet
          </h2>
          <p className="mt-3 text-base text-muted leading-relaxed">
            Switch between front, side, and back orthographic views, test facial expressions and poses, adjust ink weight, and export crisp SVG or 9:16 PNG files.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Clean 9:16 SVG Artboard */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="w-full max-w-[380px] aspect-[9/16] bg-white border border-hairline rounded-2xl overflow-hidden">
              <MaxVectorCharacter
                ref={svgRef}
                colors={colors}
                view={view}
                expression={expression}
                pose={pose}
                strokeWidth={strokeWidth}
                showGuides={showGuides}
                className="w-full h-full block"
              />
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-muted">
              <span className="capitalize">{view} view</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{expression}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{strokeWidth}px ink</span>
            </div>
          </div>

          {/* Right: Clean open controls */}
          <div className="lg:col-span-7 divide-y divide-hairline border-y border-hairline">
            {/* Turnaround view */}
            <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-ink">Turnaround View</h3>
                <p className="text-xs text-muted mt-0.5">Orthographic angle</p>
              </div>
              <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-lg w-fit">
                {VIEWS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      view === item.id
                        ? 'bg-white text-ink shadow-xs'
                        : 'text-zinc-600 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Expression selector */}
            <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-ink">Expression</h3>
                <p className="text-xs text-muted mt-0.5">
                  {view === 'back' ? 'Visible in front and side views' : 'Eye and mouth swap'}
                </p>
              </div>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg w-fit">
                {EXPRESSIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={view === 'back'}
                    onClick={() => setExpression(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                      expression === item.id && view !== 'back'
                        ? 'bg-white text-ink shadow-xs'
                        : 'text-zinc-600 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Pose selector */}
            <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-ink">Pose</h3>
                <p className="text-xs text-muted mt-0.5">
                  {view === 'front' ? 'Front armature pose' : 'Neutral stance on side/back'}
                </p>
              </div>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg w-fit">
                {POSES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    disabled={view !== 'front'}
                    onClick={() => setPose(item.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 disabled:opacity-45 disabled:cursor-not-allowed ${
                      pose === item.id && view === 'front'
                        ? 'bg-white text-ink shadow-xs'
                        : 'text-zinc-600 hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Outline weight & Guides */}
            <div className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex-1 max-w-xs">
                <div className="flex items-center justify-between">
                  <label htmlFor="ink-weight" className="text-sm font-semibold text-ink">
                    Outline Thickness
                  </label>
                  <span className="font-mono text-xs tabular-nums text-muted">
                    {strokeWidth}px
                  </span>
                </div>
                <input
                  id="ink-weight"
                  type="range"
                  min={4}
                  max={12}
                  step={1}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="mt-2.5 w-full accent-ink cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowGuides((v) => !v)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 w-fit ${
                  showGuides
                    ? 'bg-hoodie text-ink border-ink/20'
                    : 'bg-white text-ink border-hairline hover:bg-zinc-50'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" />
                {showGuides ? 'Hide Head Guides' : 'Show Head Guides'}
              </button>
            </div>

            {/* Color overrides */}
            <div className="py-6">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-sm font-semibold text-ink">Flat Color Overrides</h3>
                  <p className="text-xs text-muted mt-0.5">
                    Click any swatch to recolor the vector rig
                  </p>
                </div>
                {isCustomized && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset to Max
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {COLOR_FIELDS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex flex-col gap-1.5 cursor-pointer group"
                  >
                    <div className="relative h-12 rounded-lg border border-hairline overflow-hidden transition-transform group-hover:scale-[1.02]">
                      <div
                        className="absolute inset-0"
                        style={{ backgroundColor: colors[key] }}
                      />
                      <input
                        type="color"
                        value={colors[key]}
                        onChange={(e) => onChangeColor(key, e.target.value)}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                        aria-label={`Choose ${label} color`}
                      />
                    </div>
                    <span className="text-xs font-medium text-ink">{label}</span>
                    <span className="font-mono text-[11px] uppercase tabular-nums text-muted -mt-1">
                      {colors[key]}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Export Actions */}
            <div className="py-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isExporting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-ink text-white rounded-lg hover:bg-zinc-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Exporting...' : 'Download 9:16 PNG'}
              </button>

              <button
                type="button"
                onClick={handleDownloadSvg}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-white text-ink border border-hairline rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                Download SVG
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

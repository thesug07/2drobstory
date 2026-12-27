import { useState } from 'react';
import { Contrast, Download, Grid3X3, Maximize2, Ruler } from 'lucide-react';
import {
  CONSTRUCTION_SPECS,
  CharacterColors,
  DEFAULT_MAX_COLORS,
  SUMMARY_METRICS,
} from './data/maxSpec';
import { ReferenceViewer } from './components/ReferenceViewer';
import { LightboxModal } from './components/LightboxModal';
import { VectorStudioSection } from './components/VectorStudioSection';
import { PaletteSection } from './components/PaletteSection';
import { exportReferenceSheetPng } from './utils/exportSheet';

import { VideoStudioView } from './components/VideoStudioView';

export default function App() {
  const [showGuides, setShowGuides] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [silhouetteMode, setSilhouetteMode] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [colors, setColors] = useState<CharacterColors>(DEFAULT_MAX_COLORS);

  const handleDownloadSheet = async (withGuides = false) => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await exportReferenceSheetPng({ withGuides });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleChangeColor = (key: keyof CharacterColors, hex: string) => {
    setColors((prev) => ({ ...prev, [key]: hex }));
  };

  const handleResetColors = () => {
    setColors(DEFAULT_MAX_COLORS);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark */}
          <a
            href="#video-studio"
            className="font-display text-xl font-bold tracking-tight text-ink whitespace-nowrap shrink-0"
          >
            Max Studio
          </a>

          {/* Zone 2: Clean single-line nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
          >
            <a
              href="#video-studio"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              Video Short
            </a>
            <a
              href="#reference"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              Reference
            </a>
            <a
              href="#vector-rig"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              Vector Rig
            </a>
            <a
              href="#palette"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              Palette
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => handleDownloadSheet(false)}
            disabled={isDownloading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-ink text-white rounded-lg hover:bg-zinc-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            {isDownloading ? 'Preparing...' : 'Download Sheet'}
          </button>
        </div>
      </header>

      <main className="flex-1">
        {/* Step 6 Animated Video Studio Player */}
        <VideoStudioView />

        {/* Hero Split Showcase */}
        <section id="reference" className="py-16 lg:py-20 border-t border-hairline">
          <div className="max-w-[1200px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            {/* Left column: editorial introduction & sheet inspection controls */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-medium text-muted">
                <span>Character Reference Sheet</span>
                <span aria-hidden="true">·</span>
                <span>Original 2D Avatar</span>
              </div>

              <h1
                className="mt-4 font-display font-bold tracking-tight text-ink leading-[1.06]"
                style={{ fontSize: 'clamp(2.5rem, 4.5vw, 3.75rem)', textWrap: 'balance' }}
              >
                Max — flat 2D cartoon avatar design
              </h1>

              <p className="mt-5 text-base sm:text-lg text-muted leading-relaxed max-w-[54ch]">
                A teenage Roblox-inspired character featuring a square blocky head, messy brown hair, expressive large eyes, bright yellow hoodie, black pants, and white sneakers. Cleanly staged on pure white with thick black ink outlines and zero-gradient animation colors.
              </p>

              {/* Character trait index (clean unboxed hairline list) */}
              <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-4 border-t border-hairline pt-6 text-sm max-w-lg">
                <div>
                  <dt className="text-xs text-muted">Head & Hair</dt>
                  <dd className="mt-0.5 font-medium text-ink">Square blocky, messy brown</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Eyes</dt>
                  <dd className="mt-0.5 font-medium text-ink">Large expressive cartoon</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Outfit</dt>
                  <dd className="mt-0.5 font-medium text-ink">Yellow hoodie, black pants</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Footwear</dt>
                  <dd className="mt-0.5 font-medium text-ink">White sneakers, grey sole</dd>
                </div>
              </dl>

              {/* Sheet overlay controls */}
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowGuides((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    showGuides
                      ? 'bg-hoodie text-ink border-ink/20'
                      : 'bg-white text-ink border-hairline hover:bg-zinc-50'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Head Guides
                </button>

                <button
                  type="button"
                  onClick={() => setShowGrid((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    showGrid
                      ? 'bg-hoodie text-ink border-ink/20'
                      : 'bg-white text-ink border-hairline hover:bg-zinc-50'
                  }`}
                >
                  <Grid3X3 className="w-3.5 h-3.5" />
                  Drafting Grid
                </button>

                <button
                  type="button"
                  onClick={() => setSilhouetteMode((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    silhouetteMode
                      ? 'bg-ink text-white border-ink'
                      : 'bg-white text-ink border-hairline hover:bg-zinc-50'
                  }`}
                >
                  <Contrast className="w-3.5 h-3.5" />
                  Silhouette
                </button>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-hairline bg-white text-ink hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Fullscreen
                </button>
              </div>

              {/* Primary export actions */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleDownloadSheet(false)}
                  disabled={isDownloading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-ink text-white rounded-lg hover:bg-zinc-800 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  Download Clean PNG
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadSheet(true)}
                  disabled={isDownloading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-white text-ink border border-hairline rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-60 whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  Export With Guides
                </button>
              </div>
            </div>

            {/* Right column: dominant 9:16 artwork anchor */}
            <div className="lg:col-span-6 flex items-center justify-center">
              <ReferenceViewer
                showGuides={showGuides}
                showGrid={showGrid}
                silhouetteMode={silhouetteMode}
                onOpenLightbox={() => setLightboxOpen(true)}
              />
            </div>
          </div>

          {/* Full-width summary strip below the hero split */}
          <div className="max-w-[1200px] mx-auto px-6 mt-14">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-hairline pt-8">
              {SUMMARY_METRICS.map((item) => (
                <div key={item.label}>
                  <p className="text-xs text-muted">{item.label}</p>
                  <p className="mt-1 font-display text-lg font-semibold text-ink tabular-nums">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive SVG Turnaround Rig Section */}
        <VectorStudioSection
          colors={colors}
          onChangeColor={handleChangeColor}
          onResetColors={handleResetColors}
        />

        {/* Sampled Color Palette Section */}
        <PaletteSection />

        {/* Construction Specs Section */}
        <section id="specs" className="py-20 border-t border-hairline">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-muted">Animation Design Notes</p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-ink">
                Model sheet construction notes
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 border-t border-hairline pt-10">
              {CONSTRUCTION_SPECS.map((spec, idx) => (
                <article key={spec.title} className="flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span className="font-mono tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{spec.subtitle}</span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold tracking-tight text-ink">
                    {spec.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-muted leading-relaxed">
                    {spec.notes}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Quiet studio footer */}
      <footer className="border-t border-hairline py-8">
        <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <span className="font-display font-semibold text-sm text-ink">
            Max Character Reference Sheet
          </span>

          <div className="flex items-center gap-6">
            <a href="#reference" className="hover:text-ink transition-colors">
              Reference
            </a>
            <a href="#vector-rig" className="hover:text-ink transition-colors">
              Vector Rig
            </a>
            <a href="#palette" className="hover:text-ink transition-colors">
              Palette
            </a>
            <a href="#specs" className="hover:text-ink transition-colors">
              Specs
            </a>
          </div>

          <span className="font-mono tabular-nums">9:16 · 1080×1920 PNG</span>
        </div>
      </footer>

      {/* Fullscreen Lightbox */}
      <LightboxModal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        initialGuides={showGuides}
      />
    </div>
  );
}

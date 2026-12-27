import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Pause,
  Play,
  RotateCcw,
  Subtitles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { renderVideoFrame } from '../video/renderFrame';
import { renderForgottenBoyFrame } from '../video/renderForgottenBoy';
import { renderLighthouseFrame } from '../video/renderLighthouse';
import { renderChaAddaFrame } from '../video/renderChaAdda';
import {
  CHA_ADDA_DURATION,
  CHA_ADDA_MIXED_AUDIO_URL,
  CHA_ADDA_VOICE_ONLY_URL,
  CHA_SCENES,
  getChaScene,
} from '../video/chaAddaTimeline';
import {
  FORGOTTEN_BOY_AUDIO_URL,
  FORGOTTEN_BOY_DURATION,
  FORGOTTEN_SCENES,
  getForgottenScene,
} from '../video/forgottenBoyTimeline';
import {
  getLighthouseScene,
  LIGHTHOUSE_DURATION,
  LIGHTHOUSE_MIXED_AUDIO_URL,
  LIGHTHOUSE_SCENES,
  LIGHTHOUSE_VOICE_ONLY_URL,
} from '../video/lighthouseTimeline';
import {
  formatTimecode,
  getActiveScene,
  MIXED_AUDIO_URL,
  SCENES,
  VIDEO_DURATION,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  VOICE_ONLY_URL,
} from '../video/timeline';
import {
  downloadBlob,
  exportAnimatedMp4,
  ExportProgress,
  StoryId,
} from '../video/exportMp4';

const STORY_TABS: { id: StoryId; label: string }[] = [
  { id: 'cha_adda', label: 'Cha-er Dokan (64s · Bengali)' },
  { id: 'lighthouse_mystery', label: 'Lighthouse (65s)' },
  { id: 'forgotten_boy', label: 'Forgotten Boy (60s)' },
  { id: 'no_sleep_town', label: 'No Sleep Town (80.6s)' },
];

export function VideoStudioView() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number>(0);
  const abortRef = useRef<AbortController | null>(null);

  const [story, setStory] = useState<StoryId>('cha_adda');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0.9);
  const [useHorrorMix, setUseHorrorMix] = useState(true);
  const [showCaptions, setShowCaptions] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  const [exportProgress, setExportProgress] = useState<ExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [lastExportName, setLastExportName] = useState<string | null>(null);

  const isCha = story === 'cha_adda';
  const isLighthouse = story === 'lighthouse_mystery';
  const isForgotten = story === 'forgotten_boy';

  const duration = isCha
    ? CHA_ADDA_DURATION
    : isLighthouse
    ? LIGHTHOUSE_DURATION
    : isForgotten
    ? FORGOTTEN_BOY_DURATION
    : VIDEO_DURATION;

  const scenes = isCha
    ? CHA_SCENES
    : isLighthouse
    ? LIGHTHOUSE_SCENES
    : isForgotten
    ? FORGOTTEN_SCENES
    : SCENES;

  const activeScene = isCha
    ? getChaScene(currentTime)
    : isLighthouse
    ? getLighthouseScene(currentTime)
    : isForgotten
    ? getForgottenScene(currentTime)
    : getActiveScene(currentTime);

  const audioSrc = isCha
    ? useHorrorMix
      ? CHA_ADDA_MIXED_AUDIO_URL
      : CHA_ADDA_VOICE_ONLY_URL
    : isLighthouse
    ? useHorrorMix
      ? LIGHTHOUSE_MIXED_AUDIO_URL
      : LIGHTHOUSE_VOICE_ONLY_URL
    : isForgotten
    ? FORGOTTEN_BOY_AUDIO_URL
    : useHorrorMix
    ? MIXED_AUDIO_URL
    : VOICE_ONLY_URL;

  const renderFrame = (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    if (isCha) {
      renderChaAddaFrame(ctx, w, h, t, { showCaptions });
    } else if (isLighthouse) {
      renderLighthouseFrame(ctx, w, h, t, { showCaptions });
    } else if (isForgotten) {
      renderForgottenBoyFrame(ctx, w, h, t, { showCaptions });
    } else {
      renderVideoFrame(ctx, w, h, t, { showCaptions });
    }
  };

  const switchStory = (next: StoryId) => {
    if (next === story) return;
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setLastExportName(null);
    setExportError(null);
    setStory(next);
    setCurrentTime(
      next === 'cha_adda' ? 0.9 : next === 'lighthouse_mystery' ? 1.2 : next === 'forgotten_boy' ? 1.6 : 1.8
    );
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderFrame(ctx, canvas.width, canvas.height, currentTime);
  }, [currentTime, showCaptions, story]);

  useEffect(() => {
    if (!isPlaying) {
      cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = () => {
      const audio = audioRef.current;
      const canvas = canvasRef.current;
      if (audio && canvas) {
        const t = audio.currentTime;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          renderFrame(ctx, canvas.width, canvas.height, t);
        }
        setCurrentTime(t);
        if (audio.ended || t >= duration) {
          setIsPlaying(false);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafRef.current);
  }, [isPlaying, showCaptions, story, duration]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const wasPlaying = !audio.paused;
    audio.src = audioSrc;
    audio.muted = isMuted;
    audio.currentTime = Math.min(currentTime, duration);
    if (wasPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [audioSrc]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.muted = isMuted;
  }, [isMuted]);

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (audio.currentTime >= duration - 0.1 || currentTime >= duration - 0.1) {
        audio.currentTime = 0;
        setCurrentTime(0);
      } else if (Math.abs(audio.currentTime - currentTime) > 0.25) {
        audio.currentTime = currentTime;
      }
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const seekTo = (timeSec: number) => {
    const clamped = Math.max(0, Math.min(duration, timeSec));
    if (audioRef.current) audioRef.current.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const handleExportMp4 = async () => {
    if (exportProgress && exportProgress.phase !== 'done') return;
    setExportError(null);
    setLastExportName(null);
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const result = await exportAnimatedMp4({
        story,
        useHorrorMix,
        showCaptions,
        onProgress: setExportProgress,
        signal: controller.signal,
      });
      downloadBlob(result.blob, result.filename);
      setLastExportName(result.filename);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setExportError(
          'Video export failed in this browser. Try Chrome or Edge for fast H.264 MP4 encoding.'
        );
      }
      setExportProgress(null);
    } finally {
      abortRef.current = null;
    }
  };

  const cancelExport = () => {
    abortRef.current?.abort();
    setExportProgress(null);
  };

  const isExporting = exportProgress !== null && exportProgress.phase !== 'done';
  const totalFrames = Math.ceil(duration * VIDEO_FPS);

  const heading = isCha
    ? 'Cha-er Dokan Adda — 64s comedy short'
    : isLighthouse
    ? 'Lighthouse Mystery — 65s horror short'
    : isForgotten
    ? 'The Forgotten Boy — 60s horror short'
    : 'No Sleep Town — animated short';

  const description = isCha
    ? 'Synced precisely to Sabbir’s upbeat Bengali voiceover (64.1s): SUG, Babu, Polash, Rakib, and strict Boro Bhai at the evening tea stall—complete with the ৳500 “manoshik support” gag, record-scratch arrival, cup/phone panic, dash escape, and Babu’s final bill punchline.'
    : isLighthouse
    ? 'Synced precisely to your uploaded Shardul K. Hindi/Hinglish voiceover (65.0s) with stormy ocean waves, foghorn, lightning, breathing door reveal, radar vs logbook clues, 1978 photo twist, and Darwaza vs Logbook end card.'
    : isForgotten
    ? 'A blue-hoodie Roblox-style boy wakes up in a town where nobody remembers him—from his confused mother and blank family album to the dusty 20-year-old missing-boy newspaper, ringing MOM call, and foggy cemetery grave reveal.'
    : 'Timed directly to your uploaded voiceover (80.6s) with measured pause detection, matching Max & Leo character rigs, parallax night scenes, kinetic captions, and custom horror sound design mixed under the narration.';

  const audioDownloadName = isCha
    ? useHorrorMix
      ? 'cha-adda-comedy-mix.mp3'
      : 'cha-adda-voiceover.mp3'
    : isLighthouse
    ? useHorrorMix
      ? 'lighthouse-horror-mix.mp3'
      : 'lighthouse-voiceover.mp3'
    : isForgotten
    ? 'forgotten-boy-sfx.mp3'
    : 'no-sleep-horror-mix.mp3';

  return (
    <section id="video-studio" className="py-12 lg:py-16">
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="auto"
        onEnded={() => setIsPlaying(false)}
      />

      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Stage */}
          <div className="lg:col-span-5 flex flex-col items-center">
            <div className="relative w-full max-w-[390px] aspect-[9/16] bg-[#09101D] rounded-2xl border border-hairline overflow-hidden shadow-sm">
              <canvas
                ref={canvasRef}
                width={540}
                height={960}
                onClick={togglePlay}
                className="w-full h-full block cursor-pointer"
                aria-label="9:16 animated video preview — click to play or pause"
              />

              {!isPlaying && !isExporting && (
                <button
                  type="button"
                  onClick={togglePlay}
                  className="absolute inset-0 flex items-center justify-center bg-black/20 hover:bg-black/30 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hoodie"
                  aria-label="Play animated video"
                >
                  <span className="w-16 h-16 rounded-full bg-hoodie text-ink flex items-center justify-center shadow-lg">
                    <Play className="w-7 h-7 ml-1 fill-current" />
                  </span>
                </button>
              )}
            </div>

            {/* Playback transport */}
            <div className="mt-4 w-full max-w-[390px]">
              <input
                type="range"
                min={0}
                max={duration}
                step={0.05}
                value={Math.min(currentTime, duration)}
                onChange={(e) => seekTo(Number(e.target.value))}
                className="w-full accent-ink cursor-pointer"
                aria-label="Video timeline scrubber"
              />

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={togglePlay}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-ink text-white rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>

                  <button
                    type="button"
                    onClick={() => seekTo(0)}
                    className="p-1.5 rounded-lg border border-hairline bg-white text-ink hover:bg-zinc-50 transition-colors shrink-0"
                    aria-label="Restart video"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    className="p-1.5 rounded-lg border border-hairline bg-white text-ink hover:bg-zinc-50 transition-colors shrink-0"
                    aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                  >
                    {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <span className="font-mono text-xs tabular-nums text-muted">
                  {formatTimecode(currentTime)} / {formatTimecode(duration)}
                </span>
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="lg:col-span-7 flex flex-col">
            {/* Story Switcher */}
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-zinc-100 rounded-lg w-fit mb-5">
              {STORY_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => switchStory(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    story === tab.id ? 'bg-white text-ink shadow-xs' : 'text-zinc-600 hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-muted">
              <span>{scenes.length} Animated Scenes</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">1080×1920 · 30 fps</span>
            </div>

            <h1
              className="mt-3 font-display font-bold tracking-tight text-ink leading-[1.08]"
              style={{ fontSize: 'clamp(2.1rem, 4vw, 3.2rem)', textWrap: 'balance' }}
            >
              {heading}
            </h1>

            <p className="mt-3 text-base text-muted leading-relaxed max-w-[58ch]">
              {description}
            </p>

            {/* Audio mix & caption controls */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              {!isForgotten && (
                <div className="inline-flex items-center gap-1 p-1 bg-zinc-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setUseHorrorMix(true)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      useHorrorMix ? 'bg-white text-ink shadow-xs' : 'text-zinc-600 hover:text-ink'
                    }`}
                  >
                    {isCha ? 'Voice + Comedy SFX' : 'Voice + Horror SFX'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setUseHorrorMix(false)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      !useHorrorMix ? 'bg-white text-ink shadow-xs' : 'text-zinc-600 hover:text-ink'
                    }`}
                  >
                    Original Voice
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowCaptions((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  showCaptions
                    ? 'bg-hoodie text-ink border-ink/20'
                    : 'bg-white text-ink border-hairline hover:bg-zinc-50'
                }`}
              >
                <Subtitles className="w-3.5 h-3.5" />
                Captions {showCaptions ? 'On' : 'Off'}
              </button>
            </div>

            {/* Download MP4 Export Action */}
            <div className="mt-6 pb-6 border-b border-hairline">
              {!isExporting ? (
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleExportMp4}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-ink text-white rounded-lg hover:bg-zinc-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    Export & Download MP4 (9:16)
                  </button>

                  <a
                    href={audioSrc}
                    download={audioDownloadName}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-white text-ink border border-hairline rounded-lg hover:bg-zinc-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" />
                    Download Audio MP3
                  </a>
                </div>
              ) : (
                <div className="bg-white border border-hairline rounded-xl p-4 max-w-lg">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-xs font-semibold text-ink capitalize">
                      {exportProgress.phase === 'preparing'
                        ? 'Preparing audio & canvas...'
                        : exportProgress.phase === 'encoding'
                        ? 'Finalizing MP4 container...'
                        : `Rendering frame ${exportProgress.frame} / ${exportProgress.totalFrames}`}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs tabular-nums text-ink font-semibold">
                        {exportProgress.percent}%
                      </span>
                      <button
                        type="button"
                        onClick={cancelExport}
                        className="text-muted hover:text-ink transition-colors"
                        aria-label="Cancel MP4 export"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-2.5 w-full h-2 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-ink transition-all duration-150"
                      style={{ width: `${exportProgress.percent}%` }}
                    />
                  </div>
                </div>
              )}

              {lastExportName && !isExporting && (
                <p className="mt-2.5 text-xs text-emerald-700 inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Saved {lastExportName} ({VIDEO_WIDTH}×{VIDEO_HEIGHT}, {VIDEO_FPS} fps)
                </p>
              )}
              {exportError && (
                <p className="mt-2.5 text-xs text-red-700">{exportError}</p>
              )}
            </div>

            {/* Scene Chapter Jump List */}
            <div className="py-6 border-b border-hairline">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-ink">Scene Timeline (Click to Jump)</h2>
                <span className="font-mono text-xs tabular-nums text-muted">
                  {scenes.length} scenes
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {scenes.map((scene) => {
                  const active = activeScene.id === scene.id;
                  const sfxNote = 'sfx' in scene ? (scene as { sfx: string }).sfx : undefined;
                  return (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => seekTo(scene.start + 0.05)}
                      className={`text-left p-2.5 rounded-lg border transition-colors ${
                        active
                          ? 'bg-hoodie/25 border-ink/30 text-ink'
                          : 'bg-white border-hairline hover:bg-zinc-50 text-ink'
                      }`}
                    >
                      <span className="text-xs font-semibold block truncate">{scene.label}</span>
                      <p className="mt-0.5 font-mono text-[10px] tabular-nums text-muted">
                        {formatTimecode(scene.start).slice(0, 5)}–{formatTimecode(scene.end).slice(0, 5)}
                        {sfxNote ? ` · ${sfxNote}` : ''}
                      </p>
                      <p className="mt-1 text-[11px] text-muted line-clamp-2 leading-snug">
                        {scene.summary}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Specs */}
            <div className="pt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div>
                <p className="text-muted">Duration</p>
                <p className="mt-0.5 font-semibold text-ink tabular-nums">
                  {duration.toFixed(1)}s Exact
                </p>
              </div>
              <div>
                <p className="text-muted">Resolution</p>
                <p className="mt-0.5 font-semibold text-ink font-mono tabular-nums">1080×1920</p>
              </div>
              <div>
                <p className="text-muted">Frame Rate</p>
                <p className="mt-0.5 font-semibold text-ink font-mono tabular-nums">
                  30 fps ({totalFrames.toLocaleString()})
                </p>
              </div>
              <div>
                <p className="text-muted">Sound Design</p>
                <p className="mt-0.5 font-semibold text-ink">
                  {isCha
                    ? 'Pluck Beat + Comedy SFX'
                    : isLighthouse
                    ? 'Storm + Foghorn SFX'
                    : isForgotten
                    ? '8-Scene Horror SFX'
                    : 'Voice + Horror Pad'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

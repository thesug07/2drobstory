import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { renderVideoFrame } from './renderFrame';
import { renderForgottenBoyFrame } from './renderForgottenBoy';
import { renderLighthouseFrame } from './renderLighthouse';
import { renderChaAddaFrame } from './renderChaAdda';
import {
  CHA_ADDA_DURATION,
  CHA_ADDA_MIXED_AUDIO_URL,
  CHA_ADDA_VOICE_ONLY_URL,
} from './chaAddaTimeline';
import {
  FORGOTTEN_BOY_AUDIO_URL,
  FORGOTTEN_BOY_DURATION,
} from './forgottenBoyTimeline';
import {
  LIGHTHOUSE_DURATION,
  LIGHTHOUSE_MIXED_AUDIO_URL,
  LIGHTHOUSE_VOICE_ONLY_URL,
} from './lighthouseTimeline';
import {
  MIXED_AUDIO_URL,
  VIDEO_DURATION,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  VOICE_ONLY_URL,
} from './timeline';

export type StoryId = 'cha_adda' | 'lighthouse_mystery' | 'forgotten_boy' | 'no_sleep_town';

export interface ExportProgress {
  phase: 'preparing' | 'rendering' | 'encoding' | 'done';
  frame: number;
  totalFrames: number;
  percent: number;
}

/**
 * Exports any animated short at 1080x1920 30fps as a genuine downloadable H.264/AAC MP4
 * using WebCodecs + mp4-muxer, falling back to MediaRecorder WebM if WebCodecs is unavailable.
 */
export async function exportAnimatedMp4(options: {
  story: StoryId;
  useHorrorMix: boolean;
  showCaptions: boolean;
  onProgress: (progress: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<{ blob: Blob; filename: string; format: 'mp4' | 'webm' }> {
  const { story, useHorrorMix, showCaptions, onProgress, signal } = options;

  const duration =
    story === 'cha_adda'
      ? CHA_ADDA_DURATION
      : story === 'lighthouse_mystery'
      ? LIGHTHOUSE_DURATION
      : story === 'forgotten_boy'
      ? FORGOTTEN_BOY_DURATION
      : VIDEO_DURATION;

  const audioUrl =
    story === 'cha_adda'
      ? useHorrorMix
        ? CHA_ADDA_MIXED_AUDIO_URL
        : CHA_ADDA_VOICE_ONLY_URL
      : story === 'lighthouse_mystery'
      ? useHorrorMix
        ? LIGHTHOUSE_MIXED_AUDIO_URL
        : LIGHTHOUSE_VOICE_ONLY_URL
      : story === 'forgotten_boy'
      ? FORGOTTEN_BOY_AUDIO_URL
      : useHorrorMix
      ? MIXED_AUDIO_URL
      : VOICE_ONLY_URL;

  const outName =
    story === 'cha_adda'
      ? 'cha-er-dokan-comedy-64s-9x16'
      : story === 'lighthouse_mystery'
      ? 'lighthouse-mystery-65s-9x16'
      : story === 'forgotten_boy'
      ? 'forgotten-boy-60s-9x16'
      : 'max-no-sleep-town-9x16';

  const renderFn =
    story === 'cha_adda'
      ? renderChaAddaFrame
      : story === 'lighthouse_mystery'
      ? renderLighthouseFrame
      : story === 'forgotten_boy'
      ? renderForgottenBoyFrame
      : renderVideoFrame;

  const totalFrames = Math.ceil(duration * VIDEO_FPS);

  onProgress({ phase: 'preparing', frame: 0, totalFrames, percent: 0 });

  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready.catch(() => {});
  }

  const resp = await fetch(audioUrl);
  const arrBuf = await resp.arrayBuffer();
  const audioCtx = new AudioContext();
  const audioBuffer = await audioCtx.decodeAudioData(arrBuf);
  await audioCtx.close();

  const canvas = document.createElement('canvas');
  canvas.width = VIDEO_WIDTH;
  canvas.height = VIDEO_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const canUseWebCodecs =
    typeof window !== 'undefined' &&
    'VideoEncoder' in window &&
    'AudioEncoder' in window &&
    'VideoFrame' in window &&
    'AudioData' in window;

  if (canUseWebCodecs) {
    try {
      const blob = await encodeWithWebCodecs({
        canvas,
        ctx,
        audioBuffer,
        totalFrames,
        showCaptions,
        renderFn,
        onProgress,
        signal,
      });
      onProgress({ phase: 'done', frame: totalFrames, totalFrames, percent: 100 });
      return { blob, filename: `${outName}.mp4`, format: 'mp4' };
    } catch (err) {
      if ((err as Error).name === 'AbortError') throw err;
    }
  }

  const blob = await recordWithMediaRecorder({
    canvas,
    ctx,
    audioUrl,
    duration,
    totalFrames,
    showCaptions,
    renderFn,
    onProgress,
    signal,
  });
  const isMp4 = blob.type.includes('mp4');
  onProgress({ phase: 'done', frame: totalFrames, totalFrames, percent: 100 });
  return {
    blob,
    filename: `${outName}.${isMp4 ? 'mp4' : 'webm'}`,
    format: isMp4 ? 'mp4' : 'webm',
  };
}

type FrameRenderer = (
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  options?: { showCaptions?: boolean }
) => void;

async function encodeWithWebCodecs(params: {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  audioBuffer: AudioBuffer;
  totalFrames: number;
  showCaptions: boolean;
  renderFn: FrameRenderer;
  onProgress: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<Blob> {
  const { canvas, ctx, audioBuffer, totalFrames, showCaptions, renderFn, onProgress, signal } =
    params;

  const sampleRate = audioBuffer.sampleRate;
  const numChannels = Math.min(2, audioBuffer.numberOfChannels);

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: 'avc', width: VIDEO_WIDTH, height: VIDEO_HEIGHT },
    audio: { codec: 'aac', numberOfChannels: numChannels, sampleRate },
    fastStart: 'in-memory',
  });

  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => {
      throw e;
    },
  });

  videoEncoder.configure({
    codec: 'avc1.640028',
    width: VIDEO_WIDTH,
    height: VIDEO_HEIGHT,
    bitrate: 6_500_000,
    framerate: VIDEO_FPS,
  });

  const audioEncoder = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: (e) => {
      throw e;
    },
  });

  audioEncoder.configure({
    codec: 'mp4a.40.2',
    numberOfChannels: numChannels,
    sampleRate,
    bitrate: 160_000,
  });

  const chunkSize = sampleRate;
  for (let offset = 0; offset < audioBuffer.length; offset += chunkSize) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    const frames = Math.min(chunkSize, audioBuffer.length - offset);
    const planar = new Float32Array(frames * numChannels);
    for (let ch = 0; ch < numChannels; ch++) {
      planar.set(audioBuffer.getChannelData(ch).subarray(offset, offset + frames), ch * frames);
    }
    const audioData = new AudioData({
      format: 'f32-planar',
      sampleRate,
      numberOfFrames: frames,
      numberOfChannels: numChannels,
      timestamp: Math.round((offset / sampleRate) * 1_000_000),
      data: planar,
    });
    audioEncoder.encode(audioData);
    audioData.close();
  }

  for (let f = 0; f < totalFrames; f++) {
    if (signal?.aborted) {
      videoEncoder.close();
      audioEncoder.close();
      throw new DOMException('Aborted', 'AbortError');
    }
    const t = f / VIDEO_FPS;
    renderFn(ctx, VIDEO_WIDTH, VIDEO_HEIGHT, t, { showCaptions });

    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(t * 1_000_000),
      duration: Math.round(1_000_000 / VIDEO_FPS),
    });
    videoEncoder.encode(frame, { keyFrame: f % (VIDEO_FPS * 2) === 0 });
    frame.close();

    if (f % 6 === 0) {
      while (videoEncoder.encodeQueueSize > 12) {
        await new Promise((r) => setTimeout(r, 8));
      }
      onProgress({
        phase: 'rendering',
        frame: f + 1,
        totalFrames,
        percent: Math.round(((f + 1) / totalFrames) * 94),
      });
      await new Promise((r) => setTimeout(r, 0));
    }
  }

  onProgress({ phase: 'encoding', frame: totalFrames, totalFrames, percent: 97 });
  await videoEncoder.flush();
  await audioEncoder.flush();
  videoEncoder.close();
  audioEncoder.close();
  muxer.finalize();

  return new Blob([target.buffer], { type: 'video/mp4' });
}

async function recordWithMediaRecorder(params: {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  audioUrl: string;
  duration: number;
  totalFrames: number;
  showCaptions: boolean;
  renderFn: FrameRenderer;
  onProgress: (p: ExportProgress) => void;
  signal?: AbortSignal;
}): Promise<Blob> {
  const { canvas, ctx, audioUrl, duration, totalFrames, showCaptions, renderFn, onProgress, signal } =
    params;

  const audio = new Audio(audioUrl);
  audio.crossOrigin = 'anonymous';
  const actx = new AudioContext();
  const src = actx.createMediaElementSource(audio);
  const dest = actx.createMediaStreamDestination();
  src.connect(dest);

  const stream = canvas.captureStream(VIDEO_FPS);
  dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));

  const mimeType = MediaRecorder.isTypeSupported('video/mp4;codecs=avc1')
    ? 'video/mp4;codecs=avc1'
    : 'video/webm;codecs=vp9,opus';

  const recorder = new MediaRecorder(stream, {
    mimeType: MediaRecorder.isTypeSupported(mimeType) ? mimeType : undefined,
    videoBitsPerSecond: 6_000_000,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  return new Promise<Blob>((resolve, reject) => {
    let rafId = 0;
    const cleanup = () => {
      cancelAnimationFrame(rafId);
      audio.pause();
      actx.close().catch(() => {});
    };

    if (signal) {
      signal.addEventListener('abort', () => {
        if (recorder.state !== 'inactive') recorder.stop();
        cleanup();
        reject(new DOMException('Aborted', 'AbortError'));
      });
    }

    recorder.onstop = () => {
      cleanup();
      resolve(new Blob(chunks, { type: recorder.mimeType || 'video/webm' }));
    };

    recorder.start(250);
    audio.play().catch(reject);

    const drawLoop = () => {
      const t = audio.currentTime;
      renderFn(ctx, VIDEO_WIDTH, VIDEO_HEIGHT, t, { showCaptions });
      onProgress({
        phase: 'rendering',
        frame: Math.min(totalFrames, Math.floor(t * VIDEO_FPS)),
        totalFrames,
        percent: Math.min(99, Math.round((t / duration) * 100)),
      });
      if (audio.ended || t >= duration) {
        if (recorder.state !== 'inactive') recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(drawLoop);
    };
    rafId = requestAnimationFrame(drawLoop);
  });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

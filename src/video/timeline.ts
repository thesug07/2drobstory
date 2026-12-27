export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const VIDEO_FPS = 30;
export const VIDEO_DURATION = 80.58775;

export const MIXED_AUDIO_URL = '/assets/no-sleep-horror-mix.mp3';
export const VOICE_ONLY_URL =
  '/assets/aistudio/ElevenLabs_2026-12-27T06_59_12_George_-_Warm__Captivating_Storyteller_pre_s50_sim75_v4_a7638ded.mp3';

export type SceneId =
  | 'hook_town'
  | 'speaker_warning'
  | 'max_exhausted'
  | 'leo_warning'
  | 'forgotten_photo'
  | 'empty_bedrooms'
  | 'clock_stops'
  | 'mirror_twist'
  | 'part_two';

export interface SceneSegment {
  id: SceneId;
  label: string;
  start: number;
  end: number;
  summary: string;
}

export const SCENES: SceneSegment[] = [
  {
    id: 'hook_town',
    label: 'Hook · Town',
    start: 0,
    end: 10.75,
    summary: 'Midnight skyline zoom, clock hits 12:00, every window snaps on.',
  },
  {
    id: 'speaker_warning',
    label: 'Speaker Warning',
    start: 10.75,
    end: 19.25,
    summary: 'Crimson warning waves broadcast from town loudspeaker.',
  },
  {
    id: 'max_exhausted',
    label: 'Max Exhausted',
    start: 19.25,
    end: 27.35,
    summary: 'Everyone obeys except exhausted Max fighting sleep.',
  },
  {
    id: 'leo_warning',
    label: 'Leo Warns Max',
    start: 27.35,
    end: 40.7,
    summary: 'Leo panics about his sister who vanished when she slept.',
  },
  {
    id: 'forgotten_photo',
    label: 'The Photo',
    start: 40.7,
    end: 49.65,
    summary: 'Max spots a strange fading girl inside a dusty frame.',
  },
  {
    id: 'empty_bedrooms',
    label: 'Empty Rooms',
    start: 49.65,
    end: 53.45,
    summary: 'Every house hides an untouched empty bedroom.',
  },
  {
    id: 'clock_stops',
    label: 'Clock Stops',
    start: 53.45,
    end: 61.15,
    summary: 'Town clock freezes dead; a whisper brushes past Max.',
  },
  {
    id: 'mirror_twist',
    label: 'Mirror Twist',
    start: 61.15,
    end: 78.4,
    summary: 'Max turns around—his reflection is smiling back.',
  },
  {
    id: 'part_two',
    label: 'Part 2?',
    start: 78.4,
    end: VIDEO_DURATION,
    summary: 'Final cliffhanger end card.',
  },
];

export type CaptionAccent = 'yellow' | 'crimson' | 'none';
export type SpeakerTag = 'NARRATOR' | 'SPEAKER' | 'MAX' | 'LEO' | 'REFLECTION';

export interface CaptionCue {
  start: number;
  end: number;
  text: string;
  highlight?: string;
  accent?: CaptionAccent;
  speaker?: SpeakerTag;
  isTalking?: boolean;
}

/**
 * Timed directly to ffmpeg silencedetect measurements of the user's uploaded voiceover.
 * Keeps 2–4 punchy words per beat for clean mobile 9:16 readability.
 */
export const CAPTION_CUES: CaptionCue[] = [
  // Opening hook (1.27 – 5.66)
  { start: 1.25, end: 2.35, text: 'Imagine living in', speaker: 'NARRATOR' },
  { start: 2.35, end: 3.15, text: 'a TOWN', highlight: 'TOWN', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 3.25, end: 4.3, text: 'where SLEEPING', highlight: 'SLEEPING', accent: 'crimson', speaker: 'NARRATOR' },
  { start: 4.4, end: 5.9, text: 'is AGAINST THE LAW', highlight: 'AGAINST', accent: 'crimson', speaker: 'NARRATOR' },

  // Midnight lights (6.52 – 10.29)
  { start: 6.45, end: 7.9, text: 'At exactly MIDNIGHT,', highlight: 'MIDNIGHT,', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 8.15, end: 9.25, text: 'EVERY LIGHT in', highlight: 'EVERY LIGHT', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 9.25, end: 10.55, text: 'the town turned ON.', highlight: 'ON.', accent: 'yellow', speaker: 'NARRATOR' },

  // Speaker line (12.17 – 18.67)
  { start: 12.1, end: 14.1, text: 'A voice came from the SPEAKERS', highlight: 'SPEAKERS', accent: 'crimson', speaker: 'NARRATOR' },
  { start: 15.65, end: 16.45, text: 'WARNING!', highlight: 'WARNING!', accent: 'crimson', speaker: 'SPEAKER', isTalking: true },
  { start: 16.55, end: 17.65, text: 'NOBODY is allowed', highlight: 'NOBODY', accent: 'crimson', speaker: 'SPEAKER', isTalking: true },
  { start: 17.65, end: 18.95, text: 'to SLEEP tonight.', highlight: 'SLEEP', accent: 'yellow', speaker: 'SPEAKER', isTalking: true },

  // Everyone obeyed (20.63 – 26.89)
  { start: 20.55, end: 21.85, text: 'Everyone OBEYED.', highlight: 'OBEYED.', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 22.15, end: 24.2, text: 'Everyone… except MAX.', highlight: 'MAX.', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 25.7, end: 27.15, text: 'He was EXHAUSTED.', highlight: 'EXHAUSTED.', accent: 'yellow', speaker: 'NARRATOR' },

  // Max line (28.79 – 30.55)
  { start: 28.7, end: 30.75, text: "I can't stay awake FOREVER.", highlight: 'FOREVER.', accent: 'yellow', speaker: 'MAX', isTalking: true },

  // Leo warning (32.08 – 37.42)
  { start: 32.0, end: 33.45, text: "DON'T close your eyes!", highlight: "DON'T", accent: 'crimson', speaker: 'LEO', isTalking: true },
  { start: 34.65, end: 35.85, text: 'My SISTER did,', highlight: 'SISTER', accent: 'yellow', speaker: 'LEO', isTalking: true },
  { start: 36.05, end: 37.65, text: 'and NOBODY remembers her.', highlight: 'NOBODY', accent: 'crimson', speaker: 'LEO', isTalking: true },

  // Max skeptical (39.09 – 40.12)
  { start: 39.0, end: 40.35, text: 'What are you talking about?', highlight: 'talking', accent: 'yellow', speaker: 'MAX', isTalking: true },

  // Max laughs / notices (41.86 – 45.50)
  { start: 41.78, end: 42.95, text: 'Max LAUGHED.', highlight: 'LAUGHED.', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 43.18, end: 44.3, text: 'But then he noticed', highlight: 'noticed', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 44.3, end: 45.7, text: 'something STRANGE.', highlight: 'STRANGE.', accent: 'crimson', speaker: 'NARRATOR' },

  // Max photo (47.19 – 49.14)
  { start: 47.1, end: 47.85, text: 'WAIT…', highlight: 'WAIT…', accent: 'yellow', speaker: 'MAX', isTalking: true },
  { start: 48.05, end: 49.35, text: 'WHO is this girl?', highlight: 'WHO', accent: 'crimson', speaker: 'MAX', isTalking: true },

  // Empty bedroom (50.92 – 52.98)
  { start: 50.85, end: 52.0, text: 'Every house had an', speaker: 'NARRATOR' },
  { start: 52.0, end: 53.25, text: 'EMPTY BEDROOM.', highlight: 'EMPTY', accent: 'crimson', speaker: 'NARRATOR' },

  // Clock stopped (54.81 – 57.05)
  { start: 54.75, end: 55.5, text: 'SUDDENLY,', highlight: 'SUDDENLY,', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 55.55, end: 57.25, text: "the town's clock STOPPED.", highlight: 'STOPPED.', accent: 'crimson', speaker: 'NARRATOR' },

  // Whisper behind (59.01 – 60.71)
  { start: 58.95, end: 60.95, text: 'Max heard a WHISPER behind him.', highlight: 'WHISPER', accent: 'crimson', speaker: 'NARRATOR' },

  // Reflection speaks (62.79 – 65.75)
  { start: 62.7, end: 63.65, text: 'FINALLY…', highlight: 'FINALLY…', accent: 'crimson', speaker: 'REFLECTION', isTalking: true },
  { start: 63.78, end: 65.95, text: 'someone is awake enough to SEE me.', highlight: 'SEE me.', accent: 'crimson', speaker: 'REFLECTION', isTalking: true },

  // Reveal (67.56 – 74.67)
  { start: 67.48, end: 68.65, text: 'He TURNED around.', highlight: 'TURNED', accent: 'yellow', speaker: 'NARRATOR' },
  { start: 68.85, end: 70.55, text: 'It was his own REFLECTION.', highlight: 'REFLECTION.', accent: 'crimson', speaker: 'NARRATOR' },
  { start: 72.02, end: 73.25, text: 'But it was SMILING.', highlight: 'SMILING.', accent: 'crimson', speaker: 'NARRATOR' },
  { start: 73.55, end: 74.9, text: "And Max WASN'T.", highlight: "WASN'T.", accent: 'yellow', speaker: 'NARRATOR' },

  // Final whisper (76.51 – 77.97)
  { start: 76.42, end: 78.2, text: 'See you when you SLEEP.', highlight: 'SLEEP.', accent: 'crimson', speaker: 'REFLECTION', isTalking: true },

  // End hook (79.84 – 80.58)
  { start: 79.72, end: 80.58, text: 'PART 2?', highlight: 'PART 2?', accent: 'yellow', speaker: 'NARRATOR' },
];

export function getActiveScene(t: number): SceneSegment {
  for (let i = SCENES.length - 1; i >= 0; i--) {
    if (t >= SCENES[i].start) return SCENES[i];
  }
  return SCENES[0];
}

export function getActiveCaption(t: number): CaptionCue | null {
  for (const cue of CAPTION_CUES) {
    if (t >= cue.start && t <= cue.end) return cue;
  }
  return null;
}

export function formatTimecode(sec: number): string {
  const clamped = Math.max(0, Math.min(VIDEO_DURATION, sec));
  const m = Math.floor(clamped / 60);
  const s = Math.floor(clamped % 60);
  const d = Math.floor((clamped % 1) * 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
}

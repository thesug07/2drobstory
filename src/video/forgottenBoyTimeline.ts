export const FORGOTTEN_BOY_DURATION = 60.0;
export const FORGOTTEN_BOY_AUDIO_URL = '/assets/forgotten-boy-sfx.mp3';

export type ForgottenSceneId =
  | 'scene1_wake'
  | 'scene2_kitchen'
  | 'scene3_album'
  | 'scene4_school'
  | 'scene5_library'
  | 'scene6_newspaper'
  | 'scene7_phone'
  | 'scene8_cemetery';

export interface ForgottenScene {
  id: ForgottenSceneId;
  label: string;
  start: number;
  end: number;
  sfx: string;
  summary: string;
}

export const FORGOTTEN_SCENES: ForgottenScene[] = [
  {
    id: 'scene1_wake',
    label: '1 · Bedroom & Street',
    start: 0,
    end: 8,
    sfx: 'Dark boom, wind',
    summary: 'Boy in blue hoodie wakes up, sees an empty town, walks onto the street.',
  },
  {
    id: 'scene2_kitchen',
    label: '2 · Kitchen',
    start: 8,
    end: 15,
    sfx: 'Suspense piano',
    summary: 'He runs to Mom; she looks confused and steps backward.',
  },
  {
    id: 'scene3_album',
    label: '3 · Photo Album',
    start: 15,
    end: 22,
    sfx: 'Heartbeat',
    summary: 'Every family photo is missing him. Zoom into his shocked face.',
  },
  {
    id: 'scene4_school',
    label: '4 · School Hallway',
    start: 22,
    end: 29,
    sfx: 'Dark ambient',
    summary: 'Friends walk past; teacher checks student list and shakes head.',
  },
  {
    id: 'scene5_library',
    label: '5 · Abandoned Library',
    start: 29,
    end: 37,
    sfx: 'Door creak, paper',
    summary: 'Dusty shelves, old newspaper covered in dust, eerie photo appears.',
  },
  {
    id: 'scene6_newspaper',
    label: '6 · Missing Boy',
    start: 37,
    end: 45,
    sfx: 'Rising horror',
    summary: '20-year-old headline shows his exact face; boy steps back in terror.',
  },
  {
    id: 'scene7_phone',
    label: '7 · Phone Call',
    start: 45,
    end: 53,
    sfx: 'Old ringtone',
    summary: 'Phone rings showing MOM; he answers with trembling hands.',
  },
  {
    id: 'scene8_cemetery',
    label: '8 · Cemetery',
    start: 53,
    end: 60,
    sfx: 'Deep impact → silence',
    summary: 'Foggy gravestone twist, terrified face, cut to pure black.',
  },
];

export interface ForgottenCaption {
  start: number;
  end: number;
  text: string;
  highlight?: string;
  accent?: 'blue' | 'crimson' | 'yellow';
  speaker?: string;
}

export const FORGOTTEN_CAPTIONS: ForgottenCaption[] = [
  // Scene 1 (0–8s)
  { start: 0.4, end: 2.8, text: 'One morning, a boy WOKE UP', highlight: 'WOKE UP', accent: 'blue' },
  { start: 2.8, end: 5.1, text: 'and discovered something TERRIFYING.', highlight: 'TERRIFYING.', accent: 'crimson' },
  { start: 5.1, end: 7.8, text: 'NOBODY in town remembered him.', highlight: 'NOBODY', accent: 'crimson' },

  // Scene 2 (8–15s)
  { start: 8.6, end: 11.4, text: "Mom, it's ME!", highlight: 'ME!', accent: 'blue', speaker: 'BOY' },
  { start: 11.7, end: 14.7, text: 'WHO are you?', highlight: 'WHO', accent: 'crimson', speaker: 'MOTHER' },

  // Scene 3 (15–22s)
  { start: 15.3, end: 18.4, text: 'He checked every family PHOTO...', highlight: 'PHOTO...', accent: 'yellow' },
  { start: 18.5, end: 21.8, text: 'but he was MISSING from all of them.', highlight: 'MISSING', accent: 'crimson' },

  // Scene 4 (22–29s)
  { start: 22.3, end: 25.4, text: 'Even his best FRIENDS and teachers', highlight: 'FRIENDS', accent: 'blue' },
  { start: 25.4, end: 28.8, text: 'acted like he had NEVER EXISTED.', highlight: 'NEVER EXISTED.', accent: 'crimson' },

  // Scene 5 (29–37s)
  { start: 29.4, end: 33.1, text: 'Inside an abandoned LIBRARY,', highlight: 'LIBRARY,', accent: 'yellow' },
  { start: 33.1, end: 36.8, text: 'he found a newspaper about a MISSING BOY.', highlight: 'MISSING BOY.', accent: 'crimson' },

  // Scene 6 (37–45s)
  { start: 37.3, end: 41.0, text: 'The newspaper was from 20 YEARS AGO.', highlight: '20 YEARS AGO.', accent: 'yellow' },
  { start: 41.0, end: 44.8, text: 'The missing boy looked EXACTLY like him.', highlight: 'EXACTLY', accent: 'crimson' },

  // Scene 7 (45–53s)
  { start: 48.2, end: 52.6, text: 'Mom? Is that YOU?', highlight: 'YOU?', accent: 'blue', speaker: 'BOY' },

  // Scene 8 (53–60s)
  { start: 53.6, end: 56.3, text: "Don't come home, sweetheart...", highlight: "Don't come home,", accent: 'crimson', speaker: "MOTHER'S VOICE" },
  { start: 56.3, end: 58.85, text: 'We just found your GRAVE.', highlight: 'GRAVE.', accent: 'crimson', speaker: "MOTHER'S VOICE" },
];

export function getForgottenScene(t: number): ForgottenScene {
  for (let i = FORGOTTEN_SCENES.length - 1; i >= 0; i--) {
    if (t >= FORGOTTEN_SCENES[i].start) return FORGOTTEN_SCENES[i];
  }
  return FORGOTTEN_SCENES[0];
}

export function getForgottenCaption(t: number): ForgottenCaption | null {
  for (const c of FORGOTTEN_CAPTIONS) {
    if (t >= c.start && t <= c.end) return c;
  }
  return null;
}

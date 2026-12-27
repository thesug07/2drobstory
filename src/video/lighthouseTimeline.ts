export const LIGHTHOUSE_DURATION = 64.992625;
export const LIGHTHOUSE_MIXED_AUDIO_URL = '/assets/lighthouse-horror-mix.mp3';
export const LIGHTHOUSE_VOICE_ONLY_URL =
  '/assets/aistudio/ElevenLabs_2026-12-27T07_17_32_Shardul_K_-_Deep_Horror_Storyteller_pvc_s50_sim75_v4_4ae497cc.mp3';

export type LighthouseSceneId =
  | 'lh_opening'
  | 'lh_rescue'
  | 'lh_vikram_storm'
  | 'lh_diary_door'
  | 'lh_radar_logbook'
  | 'lh_1978_photo'
  | 'lh_twist_guilt'
  | 'lh_ending_choice';

export interface LighthouseScene {
  id: LighthouseSceneId;
  label: string;
  start: number;
  end: number;
  sfx: string;
  summary: string;
}

export const LIGHTHOUSE_SCENES: LighthouseScene[] = [
  {
    id: 'lh_opening',
    label: '1 · Lighthouse',
    start: 0,
    end: 5.0,
    sfx: 'Foghorn, waves',
    summary: 'Stormy ocean lighthouse sweeping its beam; two figures enter.',
  },
  {
    id: 'lh_rescue',
    label: '2 · Rescue Boat',
    start: 5.0,
    end: 13.4,
    sfx: 'Boom, rain',
    summary: 'Rescue boat arrives to find only one survivor; blank logbook line.',
  },
  {
    id: 'lh_vikram_storm',
    label: '3 · Storm & Meera',
    start: 13.4,
    end: 21.9,
    sfx: 'Lightning, foghorn',
    summary: 'Keeper Vikram introduced; storm strikes as Meera arrives with files.',
  },
  {
    id: 'lh_diary_door',
    label: '4 · The Door',
    start: 21.9,
    end: 32.1,
    sfx: 'Paper, breathing',
    summary: 'Detective Aarav reads the chilling diary line beside a breathing door.',
  },
  {
    id: 'lh_radar_logbook',
    label: '5 · Radar vs Logbook',
    start: 32.1,
    end: 38.0,
    sfx: 'Radar sonar pings',
    summary: 'Two shifts in logbook, but radar shows only Vikram.',
  },
  {
    id: 'lh_1978_photo',
    label: '6 · 1978 Photo',
    start: 38.0,
    end: 43.3,
    sfx: 'Paper rustle',
    summary: 'Meera discovers a 1978 newspaper photograph revealing the truth.',
  },
  {
    id: 'lh_twist_guilt',
    label: '7 · Guilt Twist',
    start: 43.3,
    end: 57.2,
    sfx: 'Twist boom',
    summary: 'Not a ghost—Vikram lived his lost partner’s shifts in guilt.',
  },
  {
    id: 'lh_ending_choice',
    label: '8 · Final Choice',
    start: 57.2,
    end: LIGHTHOUSE_DURATION,
    sfx: 'Foghorn, boom',
    summary: 'Darwaza ya Logbook? Comment prompt end card.',
  },
];

export interface LighthouseCaption {
  start: number;
  end: number;
  text: string;
  highlight?: string;
  accent?: 'amber' | 'crimson' | 'cyan';
}

export const LIGHTHOUSE_CAPTIONS: LighthouseCaption[] = [
  { start: 0.0, end: 2.3, text: 'Samundar ke beech ek LIGHTHOUSE', highlight: 'LIGHTHOUSE', accent: 'amber' },
  { start: 2.3, end: 4.3, text: 'do log duty pe GAYE.', highlight: 'GAYE.', accent: 'cyan' },
  { start: 5.1, end: 6.8, text: 'Par jab RESCUE BOAT pahunchi,', highlight: 'RESCUE BOAT', accent: 'amber' },
  { start: 7.2, end: 9.3, text: 'sirf EK aadmi zinda tha.', highlight: 'EK', accent: 'crimson' },
  { start: 9.6, end: 13.0, text: 'Doosre ka naam KABHI likha nahi gaya.', highlight: 'KABHI', accent: 'crimson' },
  { start: 13.6, end: 16.8, text: 'VIKRAM 15 saal se keeper tha.', highlight: 'VIKRAM', accent: 'amber' },
  { start: 17.1, end: 19.2, text: 'Us raat STORM aaya…', highlight: 'STORM', accent: 'cyan' },
  { start: 19.2, end: 21.8, text: 'MEERA purani files check karne aayi.', highlight: 'MEERA', accent: 'amber' },
  { start: 22.1, end: 25.5, text: 'Detective AARAV ne purani diary kholi,', highlight: 'AARAV', accent: 'amber' },
  { start: 25.7, end: 28.6, text: 'har page ke aakhir mein EK HI line:', highlight: 'EK HI', accent: 'crimson' },
  { start: 28.9, end: 32.0, text: '"Door ke peeche koi SAANS le raha hai."', highlight: 'SAANS', accent: 'crimson' },
  { start: 32.2, end: 34.5, text: 'Logbook mein shifts DOUBLE thi,', highlight: 'DOUBLE', accent: 'amber' },
  { start: 34.6, end: 38.0, text: 'par RADAR mein sirf Vikram tha.', highlight: 'RADAR', accent: 'cyan' },
  { start: 38.1, end: 41.2, text: 'Meera ko 1978 ki ek PHOTO mili.', highlight: '1978', accent: 'amber' },
  { start: 41.3, end: 43.3, text: 'Woh doosra insaan…', highlight: 'doosra', accent: 'cyan' },
  { start: 43.4, end: 46.5, text: 'koi GHOST nahi tha!', highlight: 'GHOST', accent: 'crimson' },
  { start: 46.6, end: 52.4, text: 'Vikram apne partner ke GUILT mein ji raha tha.', highlight: 'GUILT', accent: 'crimson' },
  { start: 52.6, end: 57.1, text: 'Aakhiri entry uske RESIGNATION ki thi.', highlight: 'RESIGNATION', accent: 'amber' },
  { start: 57.4, end: 61.1, text: 'Agar aap lighthouse mein PHANS jao…', highlight: 'PHANS', accent: 'cyan' },
  { start: 61.2, end: 63.0, text: 'pehle kya check karoge?', highlight: 'kya', accent: 'amber' },
  { start: 63.1, end: 64.95, text: 'DARWAZA… ya LOGBOOK?', highlight: 'DARWAZA…', accent: 'crimson' },
];

export function getLighthouseScene(t: number): LighthouseScene {
  for (let i = LIGHTHOUSE_SCENES.length - 1; i >= 0; i--) {
    if (t >= LIGHTHOUSE_SCENES[i].start) return LIGHTHOUSE_SCENES[i];
  }
  return LIGHTHOUSE_SCENES[0];
}

export function getLighthouseCaption(t: number): LighthouseCaption | null {
  for (const c of LIGHTHOUSE_CAPTIONS) {
    if (t >= c.start && t <= c.end) return c;
  }
  return null;
}

export const CHA_ADDA_DURATION = 64.130563;
export const CHA_ADDA_MIXED_AUDIO_URL = '/assets/cha-adda-comedy-mix.mp3';
export const CHA_ADDA_VOICE_ONLY_URL =
  '/assets/aistudio/ElevenLabs_2026-12-27T07_36_07_Sabbir_-_Lively_and_Upbeat_pvc_s50_sim75_v4_3b5c1186.mp3';

export type ChaSceneId =
  | 'ca_intro'
  | 'ca_bill_question'
  | 'ca_500_taka'
  | 'ca_boro_bhai_entry'
  | 'ca_scold_roast'
  | 'ca_escape_punchline'
  | 'ca_end_screen';

export interface ChaScene {
  id: ChaSceneId;
  label: string;
  start: number;
  end: number;
  sfx: string;
  summary: string;
}

export const CHA_SCENES: ChaScene[] = [
  {
    id: 'ca_intro',
    label: '1 · Cha-er Dokan',
    start: 0,
    end: 7.4,
    sfx: 'Upbeat pluck groove',
    summary: 'Evening tea-stall adda — SUG sets up the golden rule of friends.',
  },
  {
    id: 'ca_bill_question',
    label: '2 · Bill Tension',
    start: 7.4,
    end: 16.2,
    sfx: 'Playful bounce',
    summary: 'Babu asks who pays the cha-nasta bill; SUG claims broke pocket.',
  },
  {
    id: 'ca_500_taka',
    label: '3 · ৳500 Reveal',
    start: 16.2,
    end: 27.2,
    sfx: 'Pop & cash ding',
    summary: 'Polash spots the ৳500 note — SUG calls it "Manoshik Support"!',
  },
  {
    id: 'ca_boro_bhai_entry',
    label: '4 · Boro Bhai!',
    start: 27.2,
    end: 37.8,
    sfx: 'Record scratch, sting',
    summary: 'Strict older brother arrives behind them; Babu hides cup, Rakib hides phone.',
  },
  {
    id: 'ca_scold_roast',
    label: '5 · Study Excuse',
    start: 37.8,
    end: 50.2,
    sfx: 'Comedy bounce',
    summary: 'Boro Bhai scolds them; SUG replies they are saving him from studying.',
  },
  {
    id: 'ca_escape_punchline',
    label: '6 · Run & Bill!',
    start: 50.2,
    end: 60.6,
    sfx: 'Dash zip, bill ding',
    summary: 'Everyone bolts away; calm Babu asks Boro Bhai to pay the nasta bill.',
  },
  {
    id: 'ca_end_screen',
    label: '7 · Group Question',
    start: 60.6,
    end: CHA_ADDA_DURATION,
    sfx: 'Pop end chord',
    summary: 'Final Bengali screen question for comments.',
  },
];

export interface ChaCaption {
  start: number;
  end: number;
  text: string;
  speaker?: string;
  accent?: 'yellow' | 'orange' | 'crimson' | 'teal';
}

export const CHA_CAPTIONS: ChaCaption[] = [
  { start: 0.2, end: 3.9, text: 'বন্ধুদের আড্ডায় একটা নিয়ম আছে...', speaker: 'SUG', accent: 'yellow' },
  { start: 4.0, end: 7.2, text: 'যে সবচেয়ে নিরীহ, শয়তানিটা সেই করে!', speaker: 'SUG', accent: 'orange' },
  { start: 8.4, end: 11.2, text: 'ভাই, আজকে চা-নাস্তার বিল কে দিবি?', speaker: 'BABU', accent: 'teal' },
  { start: 12.2, end: 16.0, text: 'আজকে আমার পকেটের অবস্থা খুব খারাপ!', speaker: 'SUG', accent: 'yellow' },
  { start: 17.2, end: 21.0, text: 'তোর পকেটে তো ৫০০ টাকা দেখলাম!', speaker: 'POLASH', accent: 'orange' },
  { start: 21.3, end: 26.8, text: 'ওটা টাকা না ভাই... ওটা মানসিক সাপোর্ট!', speaker: 'SUG', accent: 'yellow' },
  { start: 27.3, end: 31.4, text: 'এই যে! তোরা এখানে কী করিস?', speaker: 'BORO BHAI', accent: 'crimson' },
  { start: 31.7, end: 37.6, text: 'বাবু কাপ লুকায়, রাকিব ফোন বন্ধ করে!', accent: 'orange' },
  { start: 38.8, end: 41.3, text: 'আমার ছোট ভাইকে পড়াশোনা করতে দিস না?', speaker: 'BORO BHAI', accent: 'crimson' },
  { start: 41.5, end: 46.0, text: 'ভাই, আমরা তো পড়াশোনা থেকেই বাঁচাচ্ছি!', speaker: 'SUG', accent: 'yellow' },
  { start: 47.2, end: 50.1, text: 'সবাইকে আজ আমার সাথে বাসায় যেতে হবে!', speaker: 'BORO BHAI', accent: 'crimson' },
  { start: 51.0, end: 54.0, text: 'বন্ধুরা... বন্ধুত্ব এখানেই শেষ!', speaker: 'SUG', accent: 'yellow' },
  { start: 54.3, end: 57.6, text: 'সবাই পালায়... শুধু বাবু বসে বলে:', accent: 'orange' },
  { start: 57.7, end: 60.4, text: 'ভাই, যাওয়ার আগে নাস্তার বিলটা দিয়ে যান!', speaker: 'BABU', accent: 'teal' },
  { start: 60.7, end: 64.1, text: 'তোমাদের গ্রুপেও এমন বন্ধু আছে?', accent: 'yellow' },
];

export function getChaScene(t: number): ChaScene {
  for (let i = CHA_SCENES.length - 1; i >= 0; i--) {
    if (t >= CHA_SCENES[i].start) return CHA_SCENES[i];
  }
  return CHA_SCENES[0];
}

export function getChaCaption(t: number): ChaCaption | null {
  for (const c of CHA_CAPTIONS) {
    if (t >= c.start && t <= c.end) return c;
  }
  return null;
}

export const MAX_REFERENCE_IMAGE =
  '/src/assets/images/max_reference_sheet_1798354034559.jpg';

export interface PaletteSwatch {
  id: 'hoodie' | 'hair' | 'skin' | 'iris' | 'pants' | 'sneaker' | 'sole' | 'ink';
  name: string;
  hex: string;
  usage: string;
  /** Normalized (x, y) sample point inside the generated 9:16 image */
  sampleAt?: { x: number; y: number };
}

export const CANONICAL_PALETTE: PaletteSwatch[] = [
  {
    id: 'hoodie',
    name: 'Hoodie Yellow',
    hex: '#F8D826',
    usage: 'Pullover body, folded hood, sleeves, cuffs, hem',
    sampleAt: { x: 0.5, y: 0.42 },
  },
  {
    id: 'hair',
    name: 'Chestnut Hair',
    hex: '#7A4620',
    usage: 'Messy crown tufts, bangs, sideburns, eyebrows',
    sampleAt: { x: 0.5, y: 0.09 },
  },
  {
    id: 'skin',
    name: 'Warm Peach Skin',
    hex: '#FFB67E',
    usage: 'Square blocky head, neck, blocky hands',
    sampleAt: { x: 0.41, y: 0.25 },
  },
  {
    id: 'iris',
    name: 'Espresso Iris',
    hex: '#5A2E11',
    usage: 'Large expressive cartoon eyes',
  },
  {
    id: 'pants',
    name: 'Flat Black Pants',
    hex: '#1E1E1E',
    usage: 'Straight-cut blocky trousers',
    sampleAt: { x: 0.4, y: 0.72 },
  },
  {
    id: 'sneaker',
    name: 'Sneaker White',
    hex: '#F6F7F8',
    usage: 'Chunky upper sneakers and hoodie drawstrings',
    sampleAt: { x: 0.37, y: 0.9 },
  },
  {
    id: 'sole',
    name: 'Sole Grey',
    hex: '#C4C9CE',
    usage: 'Flat rubber sneaker outsoles',
    sampleAt: { x: 0.37, y: 0.945 },
  },
  {
    id: 'ink',
    name: 'Ink Outline',
    hex: '#141414',
    usage: 'Uniform bold outer contours and line details',
  },
];

export interface CharacterColors {
  hoodie: string;
  hair: string;
  skin: string;
  pants: string;
  sneaker: string;
  sole: string;
  ink: string;
  iris: string;
}

export const DEFAULT_MAX_COLORS: CharacterColors = {
  hoodie: '#F8D826',
  hair: '#7A4620',
  skin: '#FFB67E',
  pants: '#1E1E1E',
  sneaker: '#F6F7F8',
  sole: '#C4C9CE',
  ink: '#141414',
  iris: '#5A2E11',
};

export interface SpecRule {
  title: string;
  subtitle: string;
  notes: string;
}

export const CONSTRUCTION_SPECS: SpecRule[] = [
  {
    title: 'Head & Hair Silhouette',
    subtitle: 'Square Blocky Proportions',
    notes:
      'Broad square head with gently rounded corners sits roughly 1/4 of full height. Thick messy chestnut hair sweeps right with crisp pointed crown tufts, jagged forehead bangs, and short sideburns framing both cheeks.',
  },
  {
    title: 'Facial Readability',
    subtitle: 'Large Expressive Eyes',
    notes:
      'Wide oval cartoon eyes sit centered below sturdy arched eyebrows, each carrying a dark espresso iris, centered black pupil, and single clean white catchlight. A subtle curved nose arc and warm open smile anchor the lower face.',
  },
  {
    title: 'Wardrobe Construction',
    subtitle: 'Signature Yellow Hoodie',
    notes:
      'Boxy pullover hoodie features a rounded collar fold, twin vertical white drawstrings with flat tips, trapezoid front kangaroo pocket, and straight ribbed sleeve cuffs and waistband. Paired with straight black pants and chunky white sneakers with flat grey soles.',
  },
  {
    title: 'Ink & Flat Color Discipline',
    subtitle: 'Zero-Gradient Model Sheet',
    notes:
      'Every contour uses consistent thick near-black ink with rounded joins and caps. All fills are pure flat animation colors without airbrushing, glossy highlights, or cast shadows so the character stays crisp at thumbnail or poster scale.',
  },
];

export const SUMMARY_METRICS = [
  { label: 'Proportion Ratio', value: '4 Heads Tall' },
  { label: 'Aspect Format', value: '9:16 Vertical' },
  { label: 'Background', value: 'Pure White #FFFFFF' },
  { label: 'Color Style', value: 'Flat 2D Vector Ink' },
];

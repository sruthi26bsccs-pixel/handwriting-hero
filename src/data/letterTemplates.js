/**
 * Handwriting Hero — Letter, Number & Short Word Templates (Prompts 10 & 12)
 *
 * Guide strokes are normalized inside a 0..100 coordinate box where:
 *   y = 14  -> top line (ascender)
 *   y = 48  -> midline (x-height top)
 *   y = 82  -> baseline
 *   y = 96  -> descender line (below baseline)
 *
 * Each stroke is an ordered array of [x, y] points from start to end,
 * used to draw the green starting dot (1, 2, 3...) and directional arrows.
 */

export const GUIDE_LINES = {
  top: 14,
  mid: 48,
  base: 82,
  descender: 96,
};

export const DIFFICULTY_LEVELS = [
  {
    id: 'starter',
    label: 'Starter',
    ageLabel: 'Ages 4–5',
    description: 'Tracing guides and start dots ON',
    defaultShowGuide: true,
    defaultShowArrows: true,
    icon: 'sunny-outline',
    color: '#16A34A',
    softColor: '#DCFCE7',
  },
  {
    id: 'growing',
    label: 'Growing',
    ageLabel: 'Ages 6–7',
    description: 'Faint letter guide with helpful hints',
    defaultShowGuide: true,
    defaultShowArrows: false,
    icon: 'leaf-outline',
    color: '#2563EB',
    softColor: '#DBEAFE',
  },
  {
    id: 'confident',
    label: 'Confident',
    ageLabel: 'Ages 8+',
    description: 'Free write on your own (guides optional)',
    defaultShowGuide: false,
    defaultShowArrows: false,
    icon: 'star-outline',
    color: '#8B5CF6',
    softColor: '#EDE9FE',
  },
];

export const CATEGORIES = [
  { id: 'letters', label: 'Letters', icon: 'text-outline' },
  { id: 'numbers', label: 'Numbers', icon: 'calculator-outline' },
  { id: 'words', label: 'Short Words', icon: 'book-outline' },
];

export const SHORT_WORDS = {
  starter: ['at', 'in', 'up', 'go', 'cat', 'dog', 'sun', 'hat'],
  growing: ['cup', 'bed', 'fox', 'bird', 'star', 'book', 'tree', 'fish'],
  confident: ['smile', 'happy', 'write', 'magic', 'brave', 'spark', 'cloud'],
};

export const UPPERCASE_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
export const LOWERCASE_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');
export const NUMBERS = '0123456789'.split('');

/**
 * Normalized guide strokes for A–Z, a–z, and 0–9.
 * Ordered in standard early-literacy teaching sequence (top-to-bottom, left-to-right).
 */
export const STROKE_TEMPLATES = {
  // ---- Uppercase A–Z ----
  A: [
    [[50, 14], [24, 82]],
    [[50, 14], [76, 82]],
    [[34, 56], [66, 56]],
  ],
  B: [
    [[30, 14], [30, 82]],
    [[30, 14], [58, 14], [68, 22], [68, 36], [56, 46], [30, 46]],
    [[30, 46], [60, 46], [72, 56], [72, 72], [58, 82], [30, 82]],
  ],
  C: [
    [[72, 26], [58, 14], [40, 16], [28, 30], [26, 50], [30, 68], [44, 82], [60, 80], [74, 70]],
  ],
  D: [
    [[30, 14], [30, 82]],
    [[30, 14], [54, 14], [70, 28], [72, 48], [70, 68], [54, 82], [30, 82]],
  ],
  E: [
    [[32, 14], [32, 82]],
    [[32, 14], [70, 14]],
    [[32, 48], [62, 48]],
    [[32, 82], [70, 82]],
  ],
  F: [
    [[32, 14], [32, 82]],
    [[32, 14], [70, 14]],
    [[32, 48], [62, 48]],
  ],
  G: [
    [[72, 26], [58, 14], [38, 16], [26, 32], [26, 52], [32, 72], [48, 82], [66, 78], [74, 62], [74, 50], [54, 50]],
  ],
  H: [
    [[30, 14], [30, 82]],
    [[70, 14], [70, 82]],
    [[30, 48], [70, 48]],
  ],
  I: [
    [[34, 14], [66, 14]],
    [[50, 14], [50, 82]],
    [[34, 82], [66, 82]],
  ],
  J: [
    [[36, 14], [70, 14]],
    [[58, 14], [58, 66], [50, 78], [38, 82], [26, 74]],
  ],
  K: [
    [[30, 14], [30, 82]],
    [[70, 14], [30, 50]],
    [[44, 38], [72, 82]],
  ],
  L: [
    [[32, 14], [32, 82], [70, 82]],
  ],
  M: [
    [[24, 82], [24, 14], [50, 56], [76, 14], [76, 82]],
  ],
  N: [
    [[28, 82], [28, 14], [72, 82], [72, 14]],
  ],
  O: [
    [[50, 14], [32, 22], [24, 48], [32, 74], [50, 82], [68, 74], [76, 48], [68, 22], [50, 14]],
  ],
  P: [
    [[30, 14], [30, 82]],
    [[30, 14], [58, 14], [70, 24], [70, 38], [58, 48], [30, 48]],
  ],
  Q: [
    [[50, 14], [32, 22], [24, 48], [32, 74], [50, 82], [68, 74], [76, 48], [68, 22], [50, 14]],
    [[56, 62], [78, 84]],
  ],
  R: [
    [[30, 14], [30, 82]],
    [[30, 14], [58, 14], [70, 24], [70, 38], [58, 48], [30, 48]],
    [[48, 48], [72, 82]],
  ],
  S: [
    [[70, 24], [56, 14], [38, 16], [28, 28], [32, 42], [50, 48], [68, 56], [72, 70], [58, 82], [38, 80], [26, 70]],
  ],
  T: [
    [[24, 14], [76, 14]],
    [[50, 14], [50, 82]],
  ],
  U: [
    [[28, 14], [28, 60], [34, 76], [50, 82], [66, 76], [72, 60], [72, 14]],
  ],
  V: [
    [[24, 14], [50, 82], [76, 14]],
  ],
  W: [
    [[18, 14], [34, 82], [50, 38], [66, 82], [82, 14]],
  ],
  X: [
    [[26, 14], [74, 82]],
    [[74, 14], [26, 82]],
  ],
  Y: [
    [[26, 14], [50, 48], [74, 14]],
    [[50, 48], [50, 82]],
  ],
  Z: [
    [[26, 14], [74, 14], [26, 82], [74, 82]],
  ],

  // ---- Lowercase a–z ----
  a: [
    [[66, 56], [54, 48], [38, 50], [30, 64], [34, 78], [48, 82], [62, 74], [66, 62]],
    [[66, 48], [66, 82]],
  ],
  b: [
    [[32, 14], [32, 82]],
    [[32, 58], [44, 48], [60, 50], [68, 64], [62, 78], [46, 82], [32, 74]],
  ],
  c: [
    [[68, 56], [56, 48], [40, 50], [30, 64], [34, 78], [50, 82], [66, 76]],
  ],
  d: [
    [[66, 58], [54, 48], [38, 50], [30, 64], [36, 78], [50, 82], [66, 74]],
    [[66, 14], [66, 82]],
  ],
  e: [
    [[30, 65], [68, 65], [64, 52], [48, 48], [34, 54], [30, 68], [38, 80], [56, 82], [68, 76]],
  ],
  f: [
    [[66, 20], [56, 14], [46, 18], [44, 34], [44, 82]],
    [[28, 48], [62, 48]],
  ],
  g: [
    [[66, 56], [52, 48], [36, 50], [30, 64], [36, 78], [52, 82], [66, 72]],
    [[66, 48], [66, 84], [58, 94], [42, 95], [32, 88]],
  ],
  h: [
    [[32, 14], [32, 82]],
    [[32, 60], [42, 50], [56, 48], [66, 58], [66, 82]],
  ],
  i: [
    [[50, 48], [50, 82]],
    [[50, 30], [50, 34]],
  ],
  j: [
    [[54, 48], [54, 84], [46, 94], [34, 92]],
    [[54, 30], [54, 34]],
  ],
  k: [
    [[32, 14], [32, 82]],
    [[64, 48], [32, 66]],
    [[44, 60], [66, 82]],
  ],
  l: [
    [[50, 14], [50, 82]],
  ],
  m: [
    [[20, 48], [20, 82]],
    [[20, 58], [30, 48], [42, 48], [48, 58], [48, 82]],
    [[48, 58], [58, 48], [70, 48], [78, 58], [78, 82]],
  ],
  n: [
    [[32, 48], [32, 82]],
    [[32, 58], [42, 48], [58, 48], [68, 58], [68, 82]],
  ],
  o: [
    [[50, 48], [34, 54], [30, 66], [36, 78], [50, 82], [64, 78], [70, 66], [64, 54], [50, 48]],
  ],
  p: [
    [[32, 48], [32, 95]],
    [[32, 56], [44, 48], [60, 50], [68, 64], [62, 78], [46, 82], [32, 74]],
  ],
  q: [
    [[66, 56], [52, 48], [36, 50], [30, 64], [36, 78], [52, 82], [66, 74]],
    [[66, 48], [66, 95]],
  ],
  r: [
    [[36, 48], [36, 82]],
    [[36, 60], [46, 50], [60, 48], [68, 54]],
  ],
  s: [
    [[64, 54], [52, 48], [36, 52], [34, 60], [50, 66], [66, 72], [62, 80], [46, 82], [32, 76]],
  ],
  t: [
    [[48, 22], [48, 72], [54, 82], [66, 78]],
    [[32, 48], [64, 48]],
  ],
  u: [
    [[32, 48], [32, 70], [40, 80], [54, 82], [66, 72]],
    [[66, 48], [66, 82]],
  ],
  v: [
    [[30, 48], [50, 82], [70, 48]],
  ],
  w: [
    [[20, 48], [34, 82], [50, 56], [66, 82], [80, 48]],
  ],
  x: [
    [[32, 48], [68, 82]],
    [[68, 48], [32, 82]],
  ],
  y: [
    [[30, 48], [50, 80]],
    [[70, 48], [40, 95]],
  ],
  z: [
    [[32, 48], [68, 48], [32, 82], [68, 82]],
  ],

  // ---- Digits 0–9 ----
  '0': [
    [[50, 16], [34, 26], [28, 48], [34, 72], [50, 82], [66, 72], [72, 48], [66, 26], [50, 16]],
  ],
  '1': [
    [[38, 28], [52, 16], [52, 82]],
    [[36, 82], [68, 82]],
  ],
  '2': [
    [[30, 30], [44, 16], [62, 18], [70, 30], [64, 46], [30, 82], [72, 82]],
  ],
  '3': [
    [[30, 24], [46, 16], [64, 22], [66, 36], [52, 46], [42, 46]],
    [[52, 46], [68, 56], [68, 72], [54, 82], [36, 80], [28, 72]],
  ],
  '4': [
    [[60, 82], [60, 16], [26, 58], [74, 58]],
  ],
  '5': [
    [[68, 16], [34, 16], [32, 46], [50, 42], [66, 48], [70, 64], [60, 78], [42, 82], [30, 74]],
  ],
  '6': [
    [[64, 22], [50, 16], [34, 26], [28, 48], [32, 72], [48, 82], [66, 74], [68, 56], [54, 48], [36, 52], [28, 62]],
  ],
  '7': [
    [[28, 16], [72, 16], [40, 82]],
  ],
  '8': [
    [[50, 46], [34, 36], [36, 20], [50, 16], [64, 20], [66, 36], [50, 46], [30, 58], [32, 76], [50, 82], [68, 76], [70, 58], [50, 46]],
  ],
  '9': [
    [[66, 36], [54, 18], [38, 18], [30, 32], [36, 46], [52, 48], [66, 38]],
    [[66, 26], [66, 82]],
  ],
};

/**
 * Returns a short, encouraging instruction tailored to the activity.
 */
export function getPracticeInstruction({ target, category, difficulty }) {
  const isWord = category === 'words';
  const strokeCount = isWord ? null : STROKE_TEMPLATES[target]?.length || 1;

  if (isWord) {
    if (difficulty === 'starter') {
      return `Slowly trace "${target}" from left to right. Leave a tiny finger space between letters!`;
    }
    if (difficulty === 'growing') {
      return `Write "${target}" smoothly on the lines and keep every letter evenly spaced.`;
    }
    return `Try writing "${target}" neatly on your own. Keep letters sitting nicely on the blue line.`;
  }

  const label = category === 'numbers' ? `number ${target}` : `letter ${target}`;
  const stepText =
    strokeCount === 1 ? 'in 1 smooth stroke' : `in ${strokeCount} gentle strokes`;

  if (difficulty === 'starter') {
    return `Start at the green dot and follow the arrows to write the ${label} ${stepText}.`;
  }
  if (difficulty === 'growing') {
    return `Trace over the faint ${label} ${stepText}, keeping it on the blue line.`;
  }
  return `Write the ${label} on your own ${stepText}. Tap "Show Guide" anytime if you want a peek!`;
}

export function getDifficultyMeta(difficultyId) {
  return (
    DIFFICULTY_LEVELS.find((item) => item.id === difficultyId) ||
    DIFFICULTY_LEVELS[0]
  );
}

export function getTemplateStrokes(target) {
  if (!target || target.length !== 1) return [];
  return STROKE_TEMPLATES[target] || [];
}

// Procedural pixel-art characters.
//
// Every character is a 16x24 body drawn inside a 20x28 cell (2px padding so the
// outline fits). A sprite sheet is 4 columns (frames) x 4 rows (directions):
//   rows:   0 = down, 1 = left, 2 = right, 3 = up
//   frames: 0 = idle, 1 = step A, 2 = idle (breathing), 3 = step B
import { makeCanvas, rect, px, outline } from './canvas.js';

export const CELL_W = 20;
export const CELL_H = 28;
export const DIRS = ['down', 'left', 'right', 'up'];
export const FEET_Y = 26; // y of the feet inside a cell (used as sprite origin)

const SKIN = '#f6d3b3';
const SKIN_SHADE = '#e3b58f';

/** Character definitions. Colours are the only thing that changes between them. */
export const CHARACTER_SPECS = {
  maomao: {
    label: 'Maomao',
    hair: '#1e4f55', hairLight: '#2f7a7a', hairShadow: '#143a40',
    robe: '#4f9a62', robeLight: '#7cc487', robeDark: '#356e47',
    trim: '#f2e6b8', sash: '#e8d38c', shoes: '#3b2c30',
    style: 'bob', accessory: 'ribbon', freckles: true, eye: '#1d2b33',
  },
  jinshi: {
    label: 'Jinshi',
    hair: '#2b2350', hairLight: '#463a80', hairShadow: '#1a1538',
    robe: '#4a3f86', robeLight: '#6f63b4', robeDark: '#2f2758',
    trim: '#e9c25a', sash: '#e9c25a', shoes: '#241d3d',
    style: 'long', accessory: 'pin', freckles: false, eye: '#1a1538',
  },
  // ---- wardrobe outfit variants (same hair/identity, different clothes) ----
  maomao_o2: { // palace lady-in-waiting
    label: 'Maomao', hair: '#1e4f55', hairLight: '#2f7a7a', hairShadow: '#143a40',
    robe: '#a8c9d9', robeLight: '#d2e6ee', robeDark: '#7fa8ba',
    trim: '#ffffff', sash: '#e8d38c', shoes: '#3b2c30',
    style: 'bob', accessory: 'ribbon', freckles: true, eye: '#1d2b33',
  },
  maomao_o3: { // festival formal
    label: 'Maomao', hair: '#1e4f55', hairLight: '#2f7a7a', hairShadow: '#143a40',
    robe: '#a8324a', robeLight: '#d65f78', robeDark: '#7a1f32',
    trim: '#f2d16a', sash: '#f2d16a', shoes: '#3b2c30',
    style: 'bob', accessory: 'ribbon', freckles: true, eye: '#1d2b33',
  },
  jinshi_o2: { // off-duty casual
    label: 'Jinshi', hair: '#2b2350', hairLight: '#463a80', hairShadow: '#1a1538',
    robe: '#e3ddc8', robeLight: '#f5f0dd', robeDark: '#c2baa0',
    trim: '#8fa8c9', sash: '#8fa8c9', shoes: '#4a4332',
    style: 'long', accessory: 'none', freckles: false, eye: '#1a1538',
  },
  jinshi_o3: { // formal court ensemble
    label: 'Jinshi', hair: '#2b2350', hairLight: '#463a80', hairShadow: '#1a1538',
    robe: '#1c1a26', robeLight: '#3a3650', robeDark: '#100f16',
    trim: '#f2d16a', sash: '#f2d16a', shoes: '#0c0b10',
    style: 'long', accessory: 'pin', freckles: false, eye: '#1a1538',
  },
  guard: {
    label: 'Guard',
    hair: '#3a2a26', hairLight: '#54403a', hairShadow: '#241a18',
    robe: '#8b95a5', robeLight: '#b5bfcc', robeDark: '#5f6878',
    trim: '#c8483b', sash: '#c8483b', shoes: '#2f2a33',
    style: 'short', accessory: 'helmet', freckles: false, eye: '#1d1d22',
  },
  merchant: {
    label: 'Merchant',
    hair: '#4a3021', hairLight: '#6a4a33', hairShadow: '#2f1e15',
    robe: '#d9823a', robeLight: '#f0a55c', robeDark: '#a95d24',
    trim: '#f6e2a0', sash: '#7a3b2b', shoes: '#4a3021',
    style: 'short', accessory: 'cap', freckles: false, eye: '#2a1a12',
  },
  gardener: {
    label: 'Gardener',
    hair: '#6b5a48', hairLight: '#8b7a66', hairShadow: '#4a3d31',
    robe: '#8dab55', robeLight: '#b3cf7b', robeDark: '#617a38',
    trim: '#e6d8a0', sash: '#8a5a34', shoes: '#5a3f2b',
    style: 'short', accessory: 'straw', freckles: false, eye: '#2a2118',
  },
  villager: {
    label: 'Villager',
    hair: '#5a2f26', hairLight: '#7d4a3c', hairShadow: '#3d1f19',
    robe: '#b5694a', robeLight: '#d68d69', robeDark: '#874a31',
    trim: '#f0dcc0', sash: '#f0dcc0', shoes: '#3f2a22',
    style: 'short', accessory: 'none', freckles: false, eye: '#2a1712',
  },
  servant: {
    label: 'Servant',
    hair: '#26232f', hairLight: '#3e3a4d', hairShadow: '#17151d',
    robe: '#8fc1d9', robeLight: '#b9dcec', robeDark: '#5f93ad',
    trim: '#ffffff', sash: '#e68aa6', shoes: '#3a3550',
    style: 'bun', accessory: 'scarf', freckles: false, eye: '#1b1a24',
  },
  emperor: { // short black hair and a full, splendid beard; imperial yellow robes
    label: 'The Emperor',
    hair: '#1a1620', hairLight: '#2e283a', hairShadow: '#100d15',
    robe: '#e0aa2a', robeLight: '#f4d066', robeDark: '#a87a14',
    trim: '#b8302a', sash: '#b8302a', shoes: '#1c1424',
    style: 'short', accessory: 'crown', freckles: false, eye: '#7a3a4a', beard: 'full', brows: true,
  },
  empress_dowager: {
    label: 'Empress Dowager',
    hair: '#5a5560', hairLight: '#78727e', hairShadow: '#3d3944',
    robe: '#6b2f4a', robeLight: '#96496b', robeDark: '#471d31',
    trim: '#f2d16a', sash: '#f2d16a', shoes: '#2a1e26',
    style: 'bun', accessory: 'pin', freckles: false, eye: '#332633',
  },
  gyokuyou: {
    label: 'Gyokuyou',
    hair: '#b8442a', hairLight: '#d8664a', hairShadow: '#86301c',
    robe: '#c8382f', robeLight: '#e8604e', robeDark: '#902420',
    trim: '#fbe8b0', sash: '#f2d16a', shoes: '#4a2a1c',
    style: 'long', accessory: 'pin', freckles: false, eye: '#2f8a4a',
  },
  lihua: {
    label: 'Lihua',
    hair: '#22283a', hairLight: '#3a4258', hairShadow: '#151a26',
    robe: '#2f5f8a', robeLight: '#4d86b5', robeDark: '#1e3f5c',
    trim: '#e8e3d0', sash: '#e8e3d0', shoes: '#1c2432',
    style: 'long', accessory: 'pin', freckles: false, eye: '#141824',
  },
  lishu: {
    label: 'Lishu',
    hair: '#4a2e3a', hairLight: '#6b4658', hairShadow: '#301c26',
    robe: '#e9a3bd', robeLight: '#f6c6d8', robeDark: '#c67b98',
    trim: '#ffffff', sash: '#f2d16a', shoes: '#4a2e3a',
    style: 'bob', accessory: 'ribbon', freckles: false, eye: '#3a2430',
  },
  ah_duo: {
    label: 'Ah Duo',
    hair: '#2a2420', hairLight: '#453a32', hairShadow: '#181410',
    robe: '#3f6b4a', robeLight: '#5f9268', robeDark: '#2a4a33',
    trim: '#dcd0a8', sash: '#dcd0a8', shoes: '#241f1c',
    style: 'short', accessory: 'none', freckles: false, eye: '#1c1a16',
  },
  // ---- more of the cast (original pixel designs, colours only loosely inspired) ----
  xiaolan: { // Maomao's cheerful maid friend
    label: 'Xiaolan', hair: '#8a5634', hairLight: '#a8704a', hairShadow: '#5f3a22',
    robe: '#f0b3c2', robeLight: '#f9d4dd', robeDark: '#cf8598',
    trim: '#ffffff', sash: '#d0607e', shoes: '#5a3a30',
    style: 'buns', accessory: 'none', freckles: false, eye: '#3a2418',
  },
  gaoshun: { // Jinshi's steady attendant
    label: 'Gaoshun', hair: '#24221f', hairLight: '#3d3a35', hairShadow: '#141311',
    robe: '#34515c', robeLight: '#4f7480', robeDark: '#22363e',
    trim: '#cdb47a', sash: '#cdb47a', shoes: '#1a1a1c',
    style: 'short', accessory: 'guan', freckles: false, eye: '#141414', brows: true,
  },
  lihaku: { // big-hearted soldier
    label: 'Lihaku', hair: '#3a281c', hairLight: '#5a4030', hairShadow: '#22170f',
    robe: '#8a5c3a', robeLight: '#b07a50', robeDark: '#603e26',
    trim: '#c8483b', sash: '#3a3030', shoes: '#2a2020',
    style: 'short', accessory: 'headband', freckles: false, eye: '#1a120c', brows: true,
  },
  suiren: { // Jinshi's elderly lady-in-waiting
    label: 'Suiren', hair: '#b9b4bd', hairLight: '#d8d4dc', hairShadow: '#8d8892',
    robe: '#6b5a80', robeLight: '#8c7aa4', robeDark: '#4a3d5c',
    trim: '#e8e0c8', sash: '#e8e0c8', shoes: '#3a3040',
    style: 'bun', accessory: 'pin', freckles: false, eye: '#2a2430',
  },
  court_lady: {
    label: 'Court Lady', hair: '#22202a', hairLight: '#3a3646', hairShadow: '#15131a',
    robe: '#e8a0b8', robeLight: '#f6c8d6', robeDark: '#c47290',
    trim: '#fff4e0', sash: '#a8c97a', shoes: '#4a3040',
    style: 'bun', accessory: 'flower', freckles: false, eye: '#1d1a22',
  },
  court_lady2: {
    label: 'Court Lady', hair: '#2a2220', hairLight: '#463a34', hairShadow: '#181412',
    robe: '#f0d27a', robeLight: '#f8e6a8', robeDark: '#c8a850',
    trim: '#ffffff', sash: '#d0607e', shoes: '#4a3a30',
    style: 'bun', accessory: 'flower', freckles: false, eye: '#1d1a22',
  },
  court_lady3: {
    label: 'Court Lady', hair: '#1c1c26', hairLight: '#34344a', hairShadow: '#101018',
    robe: '#9fd0c0', robeLight: '#c8e8dc', robeDark: '#6fa898',
    trim: '#ffffff', sash: '#e8a0b8', shoes: '#30404a',
    style: 'long', accessory: 'flower', freckles: false, eye: '#1d1a22',
  },
  eunuch: {
    label: 'Eunuch', hair: '#2a2622', hairLight: '#403a34', hairShadow: '#181512',
    robe: '#4f6f96', robeLight: '#7393ba', robeDark: '#344c6a',
    trim: '#e8e0c8', sash: '#2a2a30', shoes: '#1a1a20',
    style: 'short', accessory: 'futou', freckles: false, eye: '#141418',
  },
  eunuch2: {
    label: 'Eunuch', hair: '#2a2622', hairLight: '#403a34', hairShadow: '#181512',
    robe: '#7a4f8c', robeLight: '#9c72ae', robeDark: '#55356a',
    trim: '#e8e0c8', sash: '#2a2a30', shoes: '#1a1a20',
    style: 'short', accessory: 'futou', freckles: false, eye: '#141418',
  },
  minister: {
    label: 'Minister', hair: '#2a2622', hairLight: '#403a34', hairShadow: '#181512',
    robe: '#a8302c', robeLight: '#cc5448', robeDark: '#7a1f1c',
    trim: '#f2d16a', sash: '#f2d16a', shoes: '#1a1418',
    style: 'short', accessory: 'futou', freckles: false, eye: '#141418', beard: 'goatee',
  },
  minister2: {
    label: 'Minister', hair: '#5a5650', hairLight: '#77736c', hairShadow: '#3d3a35',
    robe: '#2f6a4a', robeLight: '#4f9068', robeDark: '#1f4a33',
    trim: '#f2d16a', sash: '#f2d16a', shoes: '#1a1418',
    style: 'short', accessory: 'futou', freckles: false, eye: '#141418', beard: 'goatee',
  },
  musician: {
    label: 'Musician', hair: '#24202a', hairLight: '#3c3646', hairShadow: '#15121a',
    robe: '#d9b45a', robeLight: '#f0d890', robeDark: '#a8843a',
    trim: '#ffffff', sash: '#b8382f', shoes: '#3a2a20',
    style: 'bun', accessory: 'pin', freckles: false, eye: '#1d1a22',
  },
  dancer: {
    label: 'Dancer', hair: '#1e1a26', hairLight: '#363046', hairShadow: '#120f18',
    robe: '#e8586f', robeLight: '#f8909e', robeDark: '#b83a50',
    trim: '#f2d16a', sash: '#f2d16a', shoes: '#5a2030',
    style: 'long', accessory: 'flower', freckles: false, eye: '#1d1a22',
  },
  palace_guard: {
    label: 'Guard', hair: '#2a2220', hairLight: '#463a34', hairShadow: '#181412',
    robe: '#8c2a24', robeLight: '#b8443a', robeDark: '#5e1a16',
    trim: '#e2b43c', sash: '#2a2020', shoes: '#1a1414',
    style: 'short', accessory: 'helmet', freckles: false, eye: '#141418', brows: true,
  },
  shopper: {
    label: 'Shopper', hair: '#3a2a2a', hairLight: '#5a4242', hairShadow: '#241818',
    robe: '#6f8fc0', robeLight: '#98b4dc', robeDark: '#4c6a96',
    trim: '#f4ecd8', sash: '#e8c24a', shoes: '#3a3040',
    style: 'bun', accessory: 'none', freckles: false, eye: '#201a20',
  },
  fisher: {
    label: 'Fisher', hair: '#4a3a30', hairLight: '#6a5446', hairShadow: '#2e241e',
    robe: '#7d8f9c', robeLight: '#a4b4be', robeDark: '#566670',
    trim: '#e6d8b8', sash: '#5a4232', shoes: '#3a2c22',
    style: 'short', accessory: 'straw', freckles: false, eye: '#201814', beard: 'goatee',
  },
  porter: {
    label: 'Porter', hair: '#2e2018', hairLight: '#4a3426', hairShadow: '#1c130e',
    robe: '#a88a5c', robeLight: '#c8aa7a', robeDark: '#7c6440',
    trim: '#efe2c0', sash: '#4a6a8a', shoes: '#3a2a1e',
    style: 'short', accessory: 'headband', freckles: false, eye: '#1a120c',
  },
};

/** Wardrobe outfit options for the two playable characters, in display order. */
export const OUTFITS = {
  maomao: [
    { key: 'maomao', name: 'Apothecary Robes' },
    { key: 'maomao_o2', name: "Lady-in-Waiting" },
    { key: 'maomao_o3', name: 'Festival Red' },
  ],
  jinshi: [
    { key: 'jinshi', name: 'Official Robes' },
    { key: 'jinshi_o2', name: 'Off-Duty' },
    { key: 'jinshi_o3', name: 'Court Formal' },
  ],
};

/** Texture key for a base character ('maomao' | 'jinshi') wearing outfit `index` (0-2). */
export function outfitKey(character, index) {
  return OUTFITS[character]?.[index]?.key || character;
}

// ---------------------------------------------------------------------------

/**
 * Draw one 16x24 body into ctx (origin 0,0), facing 'down' | 'left' | 'up'.
 * opts: { arms: false } leaves the arms off (hug / dance art draws its own),
 *       { eyes: 'closed' | 'happy' } changes the eyes, { blush: true } adds rosy cheeks.
 */
export function drawBody(ctx, s, dir, frame, opts = {}) {
  const bob = frame === 2 ? 1 : 0; // breathing: upper body drops 1px
  const stepA = frame === 1;
  const stepB = frame === 3;
  const walking = stepA || stepB;
  const H = (x, y, w, h, c) => rect(ctx, x, y + bob, w, h, c); // shifted with the body

  // ----- feet / legs (not bobbing) -----
  const foot = (x, y, w = 3) => rect(ctx, x, y, w, 2, s.shoes);
  if (dir === 'down' || dir === 'up') {
    if (stepA) { foot(5, 22); foot(9, 21); }
    else if (stepB) { foot(5, 21); foot(9, 22); }
    else { foot(5, 22); foot(9, 22); }
  } else {
    if (stepA) { foot(3, 22); foot(9, 21); }
    else if (stepB) { foot(4, 21); foot(9, 22); }
    else { foot(5, 22); foot(8, 22); }
  }

  // ----- hair behind the body (long styles) -----
  if (s.style === 'long') {
    if (dir === 'down') { H(3, 5, 10, 13, s.hairShadow); }
    if (dir === 'up') { H(3, 3, 10, 16, s.hair); H(5, 8, 1, 9, s.hairLight); H(9, 6, 1, 10, s.hairLight); }
    if (dir === 'left') { H(8, 4, 5, 15, s.hair); H(9, 8, 1, 8, s.hairLight); }
  }

  // ----- skirt / robe hem (the breathing frame keeps the hem on the ground line) -----
  const hemY = 18, hemH = bob ? 3 : 4;
  if (dir === 'left') {
    H(5, hemY, 6, hemH, s.robe); H(5, 21 - bob, 6, 1, s.robeDark); H(5, hemY, 1, hemH - 1, s.robeLight);
  } else {
    H(4, hemY, 8, hemH, s.robe); H(4, 21 - bob, 8, 1, s.robeDark);
    H(4, hemY, 1, hemH - 1, s.robeLight); H(7, 19, 2, 2 - bob, s.robeDark);
  }

  // ----- torso -----
  if (dir === 'left') {
    H(5, 12, 6, 7, s.robe); H(5, 12, 1, 6, s.robeLight); H(10, 13, 1, 5, s.robeDark);
    H(5, 16, 6, 2, s.sash);
    px(ctx, 5, 12 + bob, s.trim); px(ctx, 6, 13 + bob, s.trim); // collar edge
  } else if (dir === 'up') {
    H(4, 12, 8, 7, s.robe); H(4, 12, 1, 6, s.robeLight); H(11, 13, 1, 5, s.robeDark);
    H(4, 16, 8, 2, s.sash);
    H(7, 16, 2, 3, s.trim); // sash bow at the back
  } else {
    H(4, 12, 8, 7, s.robe); H(4, 12, 1, 6, s.robeLight); H(11, 13, 1, 5, s.robeDark);
    H(4, 16, 8, 2, s.sash);
    // crossed collar (hanfu style): left panel over right, meeting at the sash
    px(ctx, 6, 12 + bob, s.trim); px(ctx, 7, 13 + bob, s.trim); px(ctx, 8, 14 + bob, s.trim); px(ctx, 9, 15 + bob, s.trim);
    px(ctx, 9, 12 + bob, s.trim); px(ctx, 8, 13 + bob, s.trim);
    px(ctx, 7, 12 + bob, SKIN_SHADE); px(ctx, 8, 12 + bob, SKIN_SHADE);
    // guard armour plates
    if (s.accessory === 'helmet') { H(5, 13, 6, 1, s.robeLight); H(5, 15, 6, 1, s.robeDark); }
  }

  // ----- arms (wide sleeves) -----
  if (opts.arms !== false) {
    const swing = walking ? (stepA ? 1 : -1) : 0;
    if (dir === 'left') {
      const ax = 6 + (walking ? (stepA ? -1 : 1) : 0);
      H(ax, 13, 4, 5, s.robeLight); H(ax, 17, 4, 1, s.robeDark);
      H(ax + 1, 18, 2, 2, SKIN);
    } else {
      H(2, 13 + swing, 3, 5, s.robeLight); H(2, 17 + swing, 3, 1, s.robeDark); H(3, 18 + swing, 2, 2, SKIN);
      H(11, 13 - swing, 3, 5, s.robe); H(11, 17 - swing, 3, 1, s.robeDark); H(11, 18 - swing, 2, 2, SKIN);
      if (s.accessory === 'fan' && dir === 'down') { H(12, 15 - swing, 3, 3, '#f6ecd6'); H(12, 15 - swing, 3, 1, '#d0607e'); }
    }
  }

  // ----- head -----
  drawHead(ctx, s, dir, bob, opts);
}

function drawHead(ctx, s, dir, bob, opts = {}) {
  const H = (x, y, w, h, c) => rect(ctx, x, y + bob, w, h, c);
  const P = (x, y, c) => px(ctx, x, y + bob, c);
  const bobStyle = s.style === 'bob';
  const shortStyle = s.style === 'short' || s.style === 'bun' || s.style === 'buns';
  const eyes = opts.eyes || 'open';
  const blushC = opts.blush ? '#ec8a96' : '#f0a0a0';

  if (dir === 'down') {
    H(5, 5, 6, 6, SKIN);                                   // face
    H(6, 11, 4, 1, SKIN_SHADE);                            // neck
    // hair cap + fringe
    H(5, 1, 6, 1, s.hair); H(4, 2, 8, 1, s.hair); H(3, 3, 10, 3, s.hair);
    H(4, 2, 3, 1, s.hairLight); H(5, 3, 2, 1, s.hairLight);
    H(4, 6, 3, 1, s.hair); H(9, 6, 3, 1, s.hair);
    if (shortStyle) { H(3, 6, 1, 2, s.hair); H(12, 6, 1, 2, s.hair); H(5, 6, 1, 1, s.hair); H(10, 6, 1, 1, s.hair); }
    else { H(3, 6, 2, bobStyle ? 6 : 9, s.hair); H(11, 6, 2, bobStyle ? 6 : 9, s.hair); }
    if (bobStyle) { H(4, 12, 2, 1, s.hairShadow); H(11, 12, 2, 1, s.hairShadow); }
    if (s.style === 'bun') { H(6, 0, 4, 2, s.hair); P(7, 0, s.hairLight); }
    if (s.style === 'buns') { H(2, 1, 3, 3, s.hair); H(11, 1, 3, 3, s.hair); P(3, 1, s.hairLight); P(12, 1, s.hairLight); H(3, 6, 1, 3, s.hair); H(12, 6, 1, 3, s.hair); }
    if (s.brows) { H(6, 7, 1, 1, s.hairShadow); H(9, 7, 1, 1, s.hairShadow); }
    // eyes, blush
    if (eyes === 'closed') { H(6, 9, 1, 1, s.eye); H(9, 9, 1, 1, s.eye); P(5, 9, s.eye); P(10, 9, s.eye); }
    else if (eyes === 'happy') { P(5, 9, s.eye); P(6, 8, s.eye); P(7, 9, s.eye); P(8, 9, s.eye); P(9, 8, s.eye); P(10, 9, s.eye); }
    else { H(6, 8, 1, 2, s.eye); H(9, 8, 1, 2, s.eye); P(6, 8, '#ffffff'); P(9, 8, '#ffffff'); }
    P(5, 10, blushC); P(10, 10, blushC);
    if (s.freckles) { P(5, 9, eyes === 'open' ? '#c9865e' : s.eye); P(10, 9, eyes === 'open' ? '#c9865e' : s.eye); }
    P(7, 10, '#c98070'); P(8, 10, '#c98070');                // mouth
    if (s.beard === 'full') { H(6, 10, 4, 1, s.hair); H(5, 11, 6, 2, s.hair); H(6, 13, 4, 1, s.hair); P(7, 14, s.hair); P(8, 14, s.hair); P(6, 11, s.hairLight); P(7, 10, '#c98070'); P(8, 10, '#c98070'); }
    if (s.beard === 'goatee') { P(6, 10, s.hair); P(9, 10, s.hair); H(7, 11, 2, 2, s.hair); }
  } else if (dir === 'up') {
    H(3, 2, 10, 9, s.hair); H(4, 1, 8, 1, s.hair); H(5, 0, 6, 1, s.hair);
    H(5, 3, 3, 1, s.hairLight); H(4, 4, 1, 3, s.hairLight); H(10, 5, 1, 4, s.hairShadow);
    if (bobStyle) { H(3, 11, 3, 1, s.hairShadow); H(10, 11, 3, 1, s.hairShadow); }
    if (!bobStyle && !shortStyle) H(6, 9, 4, 2, s.hairShadow);
    if (s.style === 'bun') { H(6, 0, 4, 3, s.hairShadow); H(6, 0, 4, 1, s.hair); }
    if (s.style === 'buns') { H(2, 1, 3, 3, s.hair); H(11, 1, 3, 3, s.hair); }
    P(6, 10, SKIN_SHADE); P(9, 10, SKIN_SHADE);
    if (s.beard === 'full') { P(4, 10, s.hair); P(11, 10, s.hair); }
  } else {
    // side view, facing left
    H(4, 5, 5, 6, SKIN);
    H(5, 11, 3, 1, SKIN_SHADE);                             // neck
    H(5, 1, 6, 1, s.hair); H(4, 2, 8, 1, s.hair); H(4, 3, 9, 3, s.hair);
    H(5, 2, 3, 1, s.hairLight); H(4, 3, 2, 1, s.hairLight);
    H(4, 5, 3, 1, s.hair);                                  // fringe
    H(9, 6, 4, bobStyle ? 6 : 4, s.hair);                   // hair behind ear
    H(11, 6, 1, 3, s.hairShadow);
    if (s.style === 'bun') { H(10, 0, 3, 3, s.hair); P(11, 0, s.hairLight); }
    if (s.style === 'buns') { H(10, 0, 4, 3, s.hair); P(11, 0, s.hairLight); }
    if (s.brows) P(5, 7, s.hairShadow);
    if (eyes === 'open') { P(5, 8, s.eye); P(5, 9, s.eye); P(4, 8, SKIN_SHADE); }
    else if (eyes === 'happy') { P(4, 9, s.eye); P(5, 8, s.eye); P(6, 9, s.eye); }
    else { P(4, 9, s.eye); P(5, 9, s.eye); }
    P(4, 10, blushC);
    if (s.freckles) { P(6, 9, '#c9865e'); P(5, 10, '#c9865e'); }
    if (shortStyle) { H(9, 6, 3, 2, s.hair); }
    if (s.beard === 'full') { H(4, 10, 4, 3, s.hair); H(5, 13, 2, 1, s.hair); P(4, 10, '#c98070'); }
    if (s.beard === 'goatee') { H(4, 11, 2, 2, s.hair); }
  }

  drawAccessory(ctx, s, dir, bob);
}

function drawAccessory(ctx, s, dir, bob) {
  const H = (x, y, w, h, c) => rect(ctx, x, y + bob, w, h, c);
  const P = (x, y, c) => px(ctx, x, y + bob, c);
  switch (s.accessory) {
    case 'ribbon': // Maomao's blue hair ornament
      if (dir === 'down') { H(3, 1, 3, 2, '#5b8fe0'); P(4, 0, '#8fb6f5'); P(2, 2, '#3f68b0'); P(6, 2, '#3f68b0'); }
      else if (dir === 'up') { H(10, 1, 3, 2, '#5b8fe0'); P(11, 0, '#8fb6f5'); }
      else { H(6, 0, 3, 2, '#5b8fe0'); P(7, 0, '#8fb6f5'); }
      break;
    case 'pin': // golden hairpin + topknot
      if (dir === 'down' || dir === 'up') { H(7, -1, 2, 2, s.hair); P(7, -1, s.hairLight); H(9, 0, 3, 1, '#f2d16a'); P(11, 1, '#f2d16a'); }
      else { H(8, -1, 2, 2, s.hair); H(6, 0, 5, 1, '#f2d16a'); }
      break;
    case 'flower': // a little silk flower tucked in the hair
      if (dir === 'down') { H(10, 1, 2, 2, '#f27aa5'); P(11, 1, '#ffd0e0'); P(12, 2, '#f27aa5'); }
      else if (dir === 'up') { H(4, 1, 2, 2, '#f27aa5'); P(4, 1, '#ffd0e0'); }
      else { H(9, 1, 2, 2, '#f27aa5'); P(9, 1, '#ffd0e0'); }
      break;
    case 'guan': // small black cap over a topknot
      if (dir === 'down' || dir === 'up') { H(6, -1, 4, 3, '#1c1a20'); H(6, -1, 4, 1, '#3a3640'); P(5, 1, '#cdb47a'); P(10, 1, '#cdb47a'); }
      else { H(7, -1, 4, 3, '#1c1a20'); H(7, -1, 4, 1, '#3a3640'); P(6, 1, '#cdb47a'); }
      break;
    case 'futou': // official's black hat with stiff side wings
      if (dir === 'down' || dir === 'up') { H(4, -1, 8, 4, '#1c1a20'); H(5, -2, 6, 1, '#1c1a20'); H(5, -1, 6, 1, '#34303c'); H(1, 1, 3, 1, '#1c1a20'); H(12, 1, 3, 1, '#1c1a20'); }
      else { H(4, -1, 8, 4, '#1c1a20'); H(5, -2, 6, 1, '#1c1a20'); H(5, -1, 6, 1, '#34303c'); H(12, 1, 3, 1, '#1c1a20'); }
      break;
    case 'headband':
      if (dir === 'down' || dir === 'up') { H(3, 4, 10, 1, s.trim); if (dir === 'up') { P(7, 5, s.trim); P(8, 6, s.trim); } }
      else { H(4, 4, 9, 1, s.trim); P(12, 5, s.trim); P(13, 6, s.trim); }
      break;
    case 'helmet':
      if (dir === 'down' || dir === 'up') { H(3, 0, 10, 3, '#8b95a5'); H(4, 0, 4, 1, '#b5bfcc'); H(3, 3, 10, 1, '#5f6878'); P(7, -1, '#c8483b'); P(8, -1, '#c8483b'); P(7, -2, '#c8483b'); P(8, -2, '#c8483b'); }
      else { H(4, 0, 9, 3, '#8b95a5'); H(4, 0, 4, 1, '#b5bfcc'); H(4, 3, 9, 1, '#5f6878'); P(8, -1, '#c8483b'); P(8, -2, '#c8483b'); }
      break;
    case 'cap': // merchant's round cap
      H(4, 0, 8, 3, '#b8382f'); H(4, 3, 8, 1, '#f0c95a'); H(5, 0, 3, 1, '#d9574a');
      if (dir === 'down' || dir === 'up') { P(7, -1, '#f0c95a'); P(8, -1, '#f0c95a'); }
      break;
    case 'straw': // wide straw hat
      H(1, 2, 14, 2, '#d8b56a'); H(4, 0, 8, 2, '#e8c97e'); H(1, 3, 14, 1, '#b8924a'); H(4, 1, 8, 1, '#f0d692');
      break;
    case 'scarf':
      H(3, 2, 10, 2, '#ffffff'); H(3, 4, 10, 1, '#dfe8f0'); if (dir === 'down') { P(12, 4, '#ffffff'); P(12, 5, '#dfe8f0'); }
      break;
    case 'crown': // the emperor's flat-topped mian crown with strings of beads at front and back
      if (dir === 'down' || dir === 'up') {
        H(2, -2, 12, 1, '#141018'); H(2, -1, 12, 1, '#f2d16a');
        H(5, 0, 6, 2, '#141018'); P(7, 0, '#f2d16a'); P(8, 0, '#f2d16a');
        [2, 4, 11, 13].forEach((bx) => { P(bx, 0, '#f2d16a'); P(bx, 1, '#e8536b'); P(bx, 2, '#f2d16a'); });
      } else {
        H(2, -2, 12, 1, '#141018'); H(2, -1, 12, 1, '#f2d16a'); H(5, 0, 6, 2, '#141018');
        [2, 13].forEach((bx) => { P(bx, 0, '#f2d16a'); P(bx, 1, '#e8536b'); P(bx, 2, '#f2d16a'); });
      }
      break;
    default:
      break;
  }
}


// ---------------------------------------------------------------------------

/** Returns a 80x112 canvas containing the full 4x4 sprite sheet for one character. */
export function makeCharacterSheet(key) {
  const spec = CHARACTER_SPECS[key];
  const sheet = makeCanvas(CELL_W * 4, CELL_H * 4);
  const sctx = sheet.getContext('2d');

  const body = makeCanvas(16, 26);
  const cell = makeCanvas(CELL_W, CELL_H);
  DIRS.forEach((dir, row) => {
    for (let frame = 0; frame < 4; frame++) {
      const bctx = body.getContext('2d');
      bctx.clearRect(0, 0, 16, 26);
      bctx.translate(0, 2); // room for hats / plumes above the head
      drawBody(bctx, spec, dir === 'right' ? 'left' : dir, frame);
      bctx.setTransform(1, 0, 0, 1, 0, 0);

      const cctx = cell.getContext('2d');
      cctx.clearRect(0, 0, CELL_W, CELL_H);
      cctx.save();
      if (dir === 'right') {
        cctx.translate(2 + 16, 0);
        cctx.scale(-1, 1);
        cctx.drawImage(body, 0, 0);
      } else {
        cctx.drawImage(body, 2, 0);
      }
      cctx.restore();
      outline(cell);
      sctx.drawImage(cell, frame * CELL_W, row * CELL_H);
    }
  });
  return sheet;
}

/** Small oval shadow that sits under every character. */
export function makeShadow() {
  const c = makeCanvas(16, 6);
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(30,20,40,0.28)';
  ctx.fillRect(3, 0, 10, 1);
  ctx.fillRect(1, 1, 14, 4);
  ctx.fillRect(3, 5, 10, 1);
  return c;
}

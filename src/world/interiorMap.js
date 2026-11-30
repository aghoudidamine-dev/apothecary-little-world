// The palace throne hall: a fixed layout, built around one centre line. The hall is an odd
// number of tiles wide so the door, the red carpet, the dais, the throne and every pair of
// pillars mirror exactly about the centre column (CX).
import { TILE } from './mapData.js';

export const W = 49; // tiles (784px)
export const H = 36; // tiles (576px)
export const CX = Math.floor(W / 2); // centre column: 24  (pixel centre = CX*16 + 8 = 392)
export const CENTER_X = CX * TILE + TILE / 2;

export const PFLOOR = { FLOOR: 0, RUG: 1, WALL: 2, SIDEWALL: 3, DAIS: 4, DAIS_FRONT: 5, STEPS: 6, AUDIENCE: 7 };
export const FLOOR = PFLOOR; // older name

export const DOOR_SPOT = { x: CENTER_X, y: (H - 1) * TILE - 2 }; // walk here (or press E) to leave
export const ENTRY_SPAWN = { x: CENTER_X, y: (H - 3) * TILE };
export const THRONE_SEAT = { x: CENTER_X, y: 7 * TILE - 7 };       // where the Emperor sits
export const AUDIENCE_SPOT = { x: CENTER_X, y: 10 * TILE + 8 };    // stand here to address the throne

const RUG_HALF = 3;            // the red carpet is 7 tiles wide (CX-3 .. CX+3)
const DAIS = { x0: CX - 7, x1: CX + 7, y0: 3, y1: 7 }; // 15 tiles wide, rows 3..7 (row 7 is the carved front)
const STEPS_HALF = 2;

export function buildInteriorMap() {
  const ground = new Uint8Array(W * H).fill(PFLOOR.FLOOR);
  const blocked = new Uint8Array(W * H);
  const objects = [];
  const idx = (x, y) => y * W + x;
  const inMap = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const block = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (inMap(x, y)) blocked[idx(x, y)] = 1; };
  const kind = (x0, y0, w, h, k) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (inMap(x, y)) ground[idx(x, y)] = k; };
  /** Add an object; `w` tiles wide centred on its tiles; blocks its footprint unless noBlock. */
  const add = (frame, tx, ty, w = 1, h = 1, extra = {}) => { objects.push({ frame, tx, ty, w, h, ...extra }); if (!extra.noBlock) block(tx, ty, w, h); };
  /** Add a pair mirrored about the centre column. */
  const pair = (frame, tx, ty, w = 1, h = 1, extra = {}) => { add(frame, tx, ty, w, h, extra); add(frame, 2 * CX - tx - (w - 1), ty, w, h, extra); };

  // walls: three-tile-tall back wall, side walls, front wall with the door gap
  kind(0, 0, W, 3, PFLOOR.WALL); block(0, 0, W, 3);
  kind(0, 3, 1, H - 3, PFLOOR.SIDEWALL); kind(W - 1, 3, 1, H - 3, PFLOOR.SIDEWALL);
  block(0, 0, 1, H); block(W - 1, 0, 1, H); block(0, H - 1, W, 1);
  kind(0, H - 1, W, 1, PFLOOR.SIDEWALL);
  for (let d = -1; d <= 1; d++) { blocked[idx(CX + d, H - 1)] = 0; ground[idx(CX + d, H - 1)] = PFLOOR.RUG; }

  // carpets: the long red carpet from the door to the dais steps, and a wide audience carpet
  kind(CX - 6, 8, 13, 5, PFLOOR.AUDIENCE);
  kind(CX - RUG_HALF, 13, RUG_HALF * 2 + 1, H - 14, PFLOOR.RUG);

  // the dais: raised platform, carved front face and a flight of steps in the middle
  kind(DAIS.x0, DAIS.y0, DAIS.x1 - DAIS.x0 + 1, DAIS.y1 - DAIS.y0, PFLOOR.DAIS);
  kind(DAIS.x0, DAIS.y1, DAIS.x1 - DAIS.x0 + 1, 1, PFLOOR.DAIS_FRONT);
  kind(CX - STEPS_HALF, DAIS.y1, STEPS_HALF * 2 + 1, 1, PFLOOR.STEPS);
  block(DAIS.x0, DAIS.y0, DAIS.x1 - DAIS.x0 + 1, DAIS.y1 - DAIS.y0 + 1);

  // on the dais: golden screen, the throne dead centre, incense burners and bronze cranes
  add('p_screen', CX - 2, 3, 5, 1, { noBlock: true, depth: 40 });
  add('p_throne', CX - 1, 4, 3, 2, { noBlock: true });
  pair('p_crane', CX - 4, 5, 1, 1, { noBlock: true });
  pair('p_ding', CX - 6, 6, 1, 1, { noBlock: true });
  pair('p_lantern', DAIS.x0, 4, 1, 1, { noBlock: true });

  // banners on the back wall (pairs) and pillars down the hall (pairs)
  for (let k = 0; k < 4; k++) pair('p_banner', 2 + k * 5, 1, 1, 1, { noBlock: true });
  for (let y = 9; y < H - 3; y += 5) pair('p_pillar', CX - RUG_HALF - 4, y);
  for (let y = 6; y < H - 3; y += 6) pair('p_pillar', 4, y);

  // left wing: the court musicians on silk cushions with their zithers and a drum
  [[7, 14], [11, 14], [7, 19], [11, 19]].forEach(([x, y]) => add('p_zither', x, y, 2, 1));
  add('p_drum', 14, 17);
  // right wing: banquet tables
  [[34, 14], [39, 14], [34, 19], [39, 19]].forEach(([x, y]) => add('p_banquet', x, y, 3, 1));
  // peony vases and standing lanterns along the walls, mirrored
  for (let y = 5; y < H - 3; y += 6) pair('p_vase', 1, y + 2);
  pair('p_lantern', CX - RUG_HALF - 1, 28, 1, 1);
  pair('p_lantern', CX - RUG_HALF - 1, 32, 1, 1);
  // the Empress Dowager's chair, by the left of the dais
  add('p_chair', CX - 10, 6, 2, 1);

  return { W, H, ground, blocked, objects, npcs: [], spawn: ENTRY_SPAWN, door: DOOR_SPOT };
}

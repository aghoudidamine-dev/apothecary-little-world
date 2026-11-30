// Maomao's apothecary workshop (the east house). Small, crammed with medicine, and patrolled
// by Maomao the cat. 27 tiles wide so the door and the mat sit on the centre column.
import { TILE } from './mapData.js';

export const W = 27;
export const H = 16;
const DOOR = 13;
export const DOOR_SPOT = { x: DOOR * TILE + 8, y: (H - 1) * TILE - 2 };
export const ENTRY_SPAWN = { x: DOOR * TILE + 8, y: (H - 3) * TILE };

// things you can use, as rectangles (pixels) you stand next to
export const SPOTS = {
  cabinet: { x: 2 * TILE, y: 2 * TILE, w: 4 * TILE, h: TILE },
  cabinet2: { x: 21 * TILE, y: 2 * TILE, w: 4 * TILE, h: TILE },
  table: { x: 11 * TILE, y: 5 * TILE, w: 5 * TILE, h: TILE },
  stove: { x: 24 * TILE, y: 6 * TILE, w: 2 * TILE, h: TILE },
  poison: { x: 17 * TILE, y: 2 * TILE, w: 2 * TILE, h: TILE },
  scrolls: { x: 8 * TILE, y: 2 * TILE, w: 2 * TILE, h: TILE },
  desk: { x: 2 * TILE, y: 11 * TILE, w: 2 * TILE, h: TILE },
};
// where each of you stands to grind herbs at the work table (facing it)
export const GRIND_SPOT = { maomao: { x: 12 * TILE + 8, y: 6 * TILE + 10 }, jinshi: { x: 14 * TILE + 8, y: 6 * TILE + 10 } };
export const CAT_BED = { x: 23 * TILE + 8, y: 12 * TILE + 10 };
export const MOUSE_HOLES = [{ x: 1 * TILE + 4, y: 13 * TILE + 14 }, { x: (W - 2) * TILE + 12, y: 4 * TILE + 14 }];

export function buildApothecaryMap() {
  const ground = new Uint8Array(W * H);
  const blocked = new Uint8Array(W * H);
  const objects = [];
  const idx = (x, y) => y * W + x;
  const block = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (x >= 0 && y >= 0 && x < W && y < H) blocked[idx(x, y)] = 1; };
  const add = (frame, tx, ty, w = 1, h = 1, extra = {}) => { objects.push({ frame, tx, ty, w, h, ...extra }); if (!extra.noBlock) block(tx, ty, w, h); };

  block(0, 0, W, 2); block(0, 0, 1, H); block(W - 1, 0, 1, H); block(0, H - 1, W, 1);
  for (let d = -1; d <= 1; d++) blocked[idx(DOOR + d, H - 1)] = 0;

  // along the back wall
  add('a_cabinet', 2, 2, 4, 1);
  add('a_jars', 6, 2, 2, 1);
  add('a_scrolls', 8, 2, 2, 1);
  add('window', 11, 0, 2, 2, { noBlock: true }); add('window', 14, 0, 2, 2, { noBlock: true });
  add('a_poison', 17, 2, 2, 1);
  add('a_jars2', 19, 2, 2, 1);
  add('a_cabinet', 21, 2, 4, 1);
  add('plant', 25, 2); add('plant', 1, 2);
  // the work table in the middle, the stove on the right, racks on the left
  add('a_table', 11, 5, 5, 1);
  add('a_stove', 24, 6, 2, 1);
  add('herbrack', 1, 6, 2, 1); add('herbrack', 1, 8, 2, 1);
  add('a_desk', 2, 11, 2, 1);
  add('cushion', 3, 12, 1, 1, { noBlock: true });
  // baskets and pots on the floor
  add('a_roots', 6, 6); add('a_mush', 7, 6); add('a_flowers', 18, 6);
  add('a_roots', 21, 9); add('herbpots', 19, 13, 2, 1);
  add('lantern', 9, 13); add('lantern', 17, 13);
  // Maomao the cat's corner: her cushion and her bowl
  add('a_catbed', 23, 12, 1, 1, { noBlock: true, depth: 1 });
  add('a_bowl', 21, 12, 1, 1, { noBlock: true, depth: 1 });

  return { W, H, ground, blocked, objects, door: DOOR_SPOT, spawn: ENTRY_SPAWN, doorCol: DOOR };
}

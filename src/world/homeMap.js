// The cozy house interior (west house): living room, bedroom (top-left, with the stove),
// bathroom (bottom-left, stone walls + pool) and a small two-stall toilet room (right).
import { TILE } from './mapData.js';

export const W = 34; // tiles (544px)
export const H = 22; // tiles (352px)
export const FLOOR = { WOOD: 0, RUG: 1, WALL: 2, STONE: 3, WATER: 4, STONEWALL: 5 };

const DOOR_CX = 20;
export const DOOR_SPOT = { x: DOOR_CX * TILE, y: (H - 1) * TILE - 2 };
export const ENTRY_SPAWN = { x: DOOR_CX * TILE, y: (H - 3) * TILE };
// wardrobe: 2 tiles wide at tx 4-5 on the bedroom's back wall -> stand just below it
export const WARDROBE_SPOT = { x: 5 * TILE, y: 3 * TILE + 14 };
// where you stand to reach the bathroom towels / the bathroom sink
export const TOWEL_SPOT = { x: 3 * TILE, y: 12 * TILE + 8 };
export const SINK_SPOT = { x: 29 * TILE, y: 16 * TILE + 8 };
// the bed (footprint) and the bath pool, as pixel rectangles
export const BED_RECT = { x: 6 * TILE, y: 2 * TILE, w: 3 * TILE, h: 2 * TILE };
export const POOL_RECT = { x: 2 * TILE, y: 13 * TILE, w: 5 * TILE, h: 5 * TILE };
// where each character lies (head on its own pillow) / sits in the bath, and where they step out
export const SLEEP_SPOT = { maomao: { x: 109, y: 51 }, jinshi: { x: 131, y: 51 } };
export const WAKE_SPOT = { maomao: { x: 104, y: 78 }, jinshi: { x: 136, y: 78 } };
export const BATH_SEAT = { maomao: { x: 56, y: 260 }, jinshi: { x: 88, y: 260 } };
export const BATH_EXIT = { maomao: { x: 56, y: 300 }, jinshi: { x: 88, y: 300 } };
// the TV corner: a TV on the back wall, a couch facing it; stand below the couch and press E
export const TV_RECT = { x: 28 * TILE, y: 6 * TILE, w: 3 * TILE, h: TILE };   // the couch
export const TV_SEAT = { maomao: { x: 28 * TILE + 9, y: 6 * TILE - 2 }, jinshi: { x: 30 * TILE + 7, y: 6 * TILE - 2 } };
export const TV_EXIT = { maomao: { x: 28 * TILE + 10, y: 8 * TILE + 4 }, jinshi: { x: 30 * TILE + 6, y: 8 * TILE + 4 } };
export const TV_SCREEN = { x: 28 * TILE + 6, y: 3 * TILE - 40 + 2, w: 36, h: 18 }; // the picture, top-left (matches the TV sprite)
// spots inside each side room (used by the world check to prove they're reachable)
export const ROOM_SPOTS = {
  bedroom: { x: 3 * TILE + 8, y: 7 * TILE },
  bathroom: { x: 7 * TILE + 8, y: 15 * TILE },
  toilet: { x: 30 * TILE + 8, y: 17 * TILE + 8 },
};

export function buildHomeMap() {
  const ground = new Uint8Array(W * H).fill(FLOOR.WOOD);
  const blocked = new Uint8Array(W * H);
  const objects = [];
  const idx = (x, y) => y * W + x;
  const inMap = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const block = (x0, y0, w, h) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (inMap(x, y)) blocked[idx(x, y)] = 1;
  };
  const kind = (x0, y0, w, h, k) => {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (inMap(x, y)) ground[idx(x, y)] = k;
  };
  const wall = (x0, y0, w, h, k = FLOOR.WALL) => { kind(x0, y0, w, h, k); block(x0, y0, w, h); };
  const add = (frame, tx, ty, w = 1, h = 1) => { objects.push({ frame, tx, ty, w, h }); block(tx, ty, w, h); };

  // outer shell: two-tile back wall, side walls, bottom wall with the front door gap
  block(0, 0, W, 2);
  wall(0, 2, 1, H - 2); wall(W - 1, 2, 1, H - 2); wall(0, H - 1, W, 1);

  // left block: bedroom (top), bathroom (bottom), separated from the living room by tx 9
  wall(9, 2, 1, 4); wall(9, 8, 1, 2);            // bedroom side, doorway at ty 6-7
  wall(1, 10, 9, 1);                              // bedroom / bathroom divider
  wall(9, 11, 1, 4); wall(9, 17, 1, 4);           // bathroom side, doorway at ty 15-16
  // the bathroom is stone-walled
  kind(1, 10, 9, 1, FLOOR.STONEWALL); kind(9, 11, 1, 10, FLOOR.STONEWALL);
  kind(0, 10, 1, 12, FLOOR.STONEWALL); kind(1, H - 1, 9, 1, FLOOR.STONEWALL);

  // toilet room, bottom-right
  wall(27, 13, 7, 1); wall(27, 14, 1, 4); wall(27, 20, 1, 1); // doorway at ty 18-19

  // front door gap
  [-1, 0, 1].forEach((d) => { blocked[idx(DOOR_CX + d, H - 1)] = 0; ground[idx(DOOR_CX + d, H - 1)] = FLOOR.WOOD; });

  // floors
  kind(1, 11, 8, 10, FLOOR.STONE); kind(9, 15, 1, 2, FLOOR.STONE);
  kind(2, 13, 5, 5, FLOOR.WATER); block(2, 13, 5, 5);             // the bath pool
  kind(3, 5, 5, 4, FLOOR.RUG);                                     // bedroom rug
  kind(12, 6, 13, 9, FLOOR.RUG);                                   // living room rug (centred on the tea table)

  // ---- bedroom (top-left) ----
  add('stove', 2, 2, 2, 1);
  add('wardrobe', 4, 2, 2, 1);
  add('bed', 6, 2, 3, 2);
  add('chest', 1, 8, 2, 1);
  add('cushion', 5, 6);
  add('lantern', 1, 4); add('plant', 8, 9);

  // ---- living room ----
  add('window', 11, 0, 2, 2); add('plant', 11, 2);
  add('cabinet', 14, 2, 2, 1);
  add('bookshelf', 17, 2, 2, 1);
  add('window', 21, 0, 2, 2); add('plant', 22, 2);
  add('bookshelf', 24, 2, 2, 1);
  add('table', 17, 9, 3, 2);
  add('cushion', 16, 11); add('cushion', 20, 11); add('cushion', 18, 12);
  add('lantern', 10, 4); add('lantern', 32, 6);

  // ---- the TV corner ----
  add('tv', 28, 2, 3, 1);
  add('couch', 28, 6, 3, 1);
  add('cushion', 27, 9);
  add('plant', 32, 2); add('plant', 32, 11); add('plant', 10, 20); add('plant', 26, 20);

  // ---- bathroom (bottom-left) ----
  add('towelrack', 2, 11, 2, 1);
  add('stool', 8, 19); add('bucket', 7, 19);
  add('lantern', 1, 15); add('lantern', 1, 19);

  // ---- toilet room (bottom-right): a sink and two toilets ----
  add('sink', 28, 15, 2, 1);
  add('toilet', 30, 15); add('divider', 31, 15, 1, 2); add('toilet', 32, 15);
  add('plant', 32, 19);

  return { W, H, ground, blocked, objects, npcs: [], spawn: ENTRY_SPAWN, door: DOOR_SPOT };
}

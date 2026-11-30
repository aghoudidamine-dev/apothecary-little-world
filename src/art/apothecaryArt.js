// Pixel art for Maomao's apothecary workshop: the hundred-drawer medicine cabinet, shelves of
// jars and gourds, the work table with mortar, pestle and scales, a brewing stove, baskets of
// roots, a scroll rack, her "do not touch" shelf, the cat's cushion, and the floor/wall bake.
import { makeCanvas, rect, px, disc, ellipse, rng, outline } from './canvas.js';
import { TILE } from '../world/mapData.js';

const DARK = [43, 30, 46];
const WOOD = '#6b4530', WOOD_LIGHT = '#8a5c3f', WOOD_DARK = '#4a2f20', GOLD = '#e2b43c';
const sprite = (w, h) => { const canvas = makeCanvas(w, h); return { canvas, ctx: canvas.getContext('2d') }; };

/** The tall medicine cabinet: a grid of little labelled drawers with brass pulls. */
function drawDrawerCabinet() {
  const { canvas, ctx } = sprite(64, 56);
  ellipse(ctx, 31.5, 54, 30, 1, 'rgba(20,10,10,0.3)');
  rect(ctx, 0, 2, 64, 52, WOOD_DARK); rect(ctx, 0, 0, 64, 3, WOOD_LIGHT); rect(ctx, 0, 2, 64, 1, '#a8784f');
  const labels = ['#f2e3c8', '#f6ecd6', '#efe0bb'];
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
    const x = 2 + c * 9, y = 5 + r * 8;
    rect(ctx, x, y, 8, 7, '#8a5a38'); rect(ctx, x, y, 8, 1, '#a8744a'); rect(ctx, x, y + 6, 8, 1, '#5a3a24');
    rect(ctx, x + 2, y + 1, 4, 2, labels[(r + c) % 3]); px(ctx, x + 3, y + 2, '#5a3a28');
    px(ctx, x + 3, y + 4, GOLD); px(ctx, x + 4, y + 4, GOLD);
  }
  rect(ctx, 2, 53, 4, 3, WOOD_DARK); rect(ctx, 58, 53, 4, 3, WOOD_DARK);
  return outline(canvas, DARK);
}

/** Open shelves of jars, bottles and gourds. */
function drawJarShelf(seed = 3) {
  const { canvas, ctx } = sprite(32, 48);
  ellipse(ctx, 15.5, 46, 15, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 0, 0, 32, 47, WOOD); rect(ctx, 2, 2, 28, 43, WOOD_DARK);
  const rand = rng(seed);
  [3, 17, 31].forEach((y) => {
    rect(ctx, 2, y + 12, 28, 2, WOOD_LIGHT);
    let x = 3;
    while (x < 27) {
      const t = rand();
      if (t < 0.35) { // jar with a lid
        const c = ['#c8d8d0', '#d8c098', '#a8b8c8', '#e8d0a8'][Math.floor(rand() * 4)];
        rect(ctx, x, y + 5, 5, 7, c); rect(ctx, x, y + 4, 5, 1, '#8a5a38'); rect(ctx, x + 1, y + 3, 3, 1, '#8a5a38'); px(ctx, x + 1, y + 7, '#ffffff');
        rect(ctx, x + 1, y + 8, 3, 2, ['#5fae4d', '#c8402f', '#e8c24a', '#8a5aa6'][Math.floor(rand() * 4)]);
        x += 6;
      } else if (t < 0.6) { // medicine gourd
        disc(ctx, x + 2, y + 9, 2, '#d8a84a'); disc(ctx, x + 2, y + 5, 1, '#d8a84a'); px(ctx, x + 2, y + 3, '#8a5a38'); px(ctx, x + 1, y + 8, '#f0d080');
        x += 6;
      } else if (t < 0.85) { // little bottles
        rect(ctx, x, y + 7, 2, 5, '#6a9ad0'); px(ctx, x, y + 6, '#3a3a3a'); rect(ctx, x + 3, y + 8, 2, 4, '#8ad0a0'); px(ctx, x + 3, y + 7, '#3a3a3a');
        x += 6;
      } else { // a folded paper packet
        rect(ctx, x, y + 9, 5, 3, '#f2e3c8'); px(ctx, x + 2, y + 9, '#c8402f');
        x += 6;
      }
    }
  });
  return outline(canvas, DARK);
}

/** Scroll rack: pigeonholes of rolled scrolls and stacked books. */
function drawScrollRack() {
  const { canvas, ctx } = sprite(32, 48);
  ellipse(ctx, 15.5, 46, 15, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 0, 0, 32, 47, WOOD); rect(ctx, 2, 2, 28, 43, WOOD_DARK);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const x = 3 + c * 9, y = 3 + r * 11;
    rect(ctx, x, y, 8, 10, '#3a2418');
    if ((r + c) % 3 === 2) { rect(ctx, x + 1, y + 6, 6, 1, '#c4566f'); rect(ctx, x + 1, y + 7, 6, 1, '#4f7a9a'); rect(ctx, x + 1, y + 8, 6, 1, '#e8e2d0'); rect(ctx, x + 1, y + 9, 6, 1, '#6b9a5a'); }
    else { disc(ctx, x + 2, y + 7, 1, '#f2e3c8'); disc(ctx, x + 5, y + 7, 1, '#efe0bb'); disc(ctx, x + 3, y + 4, 1, '#f6ecd6'); px(ctx, x + 2, y + 7, '#c8402f'); }
  }
  return outline(canvas, DARK);
}

/** The work table: mortar and pestle, a balance scale, an open book, herbs being sorted. */
function drawWorkTable() {
  const { canvas, ctx } = sprite(64, 32);
  ellipse(ctx, 31.5, 30, 30, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 3, 18, 4, 12, WOOD_DARK); rect(ctx, 57, 18, 4, 12, WOOD_DARK);
  rect(ctx, 0, 8, 64, 12, '#a87650'); rect(ctx, 0, 8, 64, 2, '#c99a6e'); rect(ctx, 0, 18, 64, 2, '#7a5238');
  // mortar + pestle
  ellipse(ctx, 12, 10, 6, 3, '#8a8a90'); ellipse(ctx, 12, 9, 4, 2, '#5a5a60'); ellipse(ctx, 12, 9, 2, 1, '#6faa4a');
  rect(ctx, 14, 2, 2, 8, '#a8a8b0'); rect(ctx, 14, 2, 2, 1, '#d0d0d8');
  // balance scale
  rect(ctx, 31, 2, 2, 10, '#c8a050'); rect(ctx, 24, 3, 16, 1, '#c8a050');
  rect(ctx, 23, 4, 1, 3, '#8a6a30'); rect(ctx, 40, 4, 1, 3, '#8a6a30');
  ellipse(ctx, 23.5, 7, 3, 1, '#c8a050'); ellipse(ctx, 40.5, 7, 3, 1, '#c8a050'); px(ctx, 23, 6, '#b8442a'); px(ctx, 40, 6, '#5fae4d');
  rect(ctx, 29, 11, 6, 1, '#8a6a30');
  // open book with notes
  rect(ctx, 45, 10, 14, 7, '#f6ecd6'); rect(ctx, 51, 10, 2, 7, '#d9ccb0');
  for (let y = 11; y < 16; y += 2) { rect(ctx, 46, y, 4, 1, '#8a7a68'); rect(ctx, 54, y, 4, 1, '#8a7a68'); }
  px(ctx, 56, 15, '#c8402f');
  // little heaps of herbs
  rect(ctx, 2, 12, 4, 2, '#8ccb6c'); rect(ctx, 20, 14, 4, 2, '#d8a84a'); rect(ctx, 37, 14, 3, 2, '#b8442a');
  return outline(canvas, DARK);
}

/** Clay brewing stove with a medicine pot. */
function drawStove() {
  const { canvas, ctx } = sprite(32, 40);
  ellipse(ctx, 15.5, 38, 14, 1, 'rgba(20,10,10,0.3)');
  rect(ctx, 3, 18, 26, 20, '#9a6a4a'); rect(ctx, 3, 18, 26, 2, '#b8866a'); rect(ctx, 1, 16, 30, 4, '#7a4a32');
  rect(ctx, 10, 26, 12, 10, '#2b1a14'); disc(ctx, 15.5, 31, 3, '#f28c38'); disc(ctx, 15.5, 31, 1, '#ffd27a');
  rect(ctx, 9, 25, 14, 2, '#7a4a32');
  // the pot
  ellipse(ctx, 15.5, 11, 9, 6, '#5a3a2a'); ellipse(ctx, 15.5, 10, 8, 4, '#7a4a32'); rect(ctx, 7, 5, 18, 2, '#4a2a1c');
  ellipse(ctx, 15.5, 5, 6, 1, '#6faa4a'); px(ctx, 13, 5, '#a8e07a');
  rect(ctx, 25, 8, 5, 2, '#5a3a2a'); // handle
  return outline(canvas, DARK);
}

/** Baskets of roots, mushrooms or dried flowers. */
function drawBasket(kind) {
  const { canvas, ctx } = sprite(16, 16);
  ellipse(ctx, 7.5, 14, 7, 1, 'rgba(20,10,10,0.2)');
  rect(ctx, 1, 7, 14, 7, '#c9a35a'); rect(ctx, 1, 7, 14, 1, '#e6c880');
  for (let x = 2; x < 15; x += 3) rect(ctx, x, 8, 1, 6, '#a8843a');
  const goods = { roots: ['#c8a068', '#a87a48'], mush: ['#c8402f', '#f2ece0'], flowers: ['#f2d16a', '#f08a3a'] }[kind];
  for (let i = 0; i < 5; i++) { disc(ctx, 3 + i * 2.5 | 0, 6, 2, goods[i % 2]); }
  if (kind === 'mush') { px(ctx, 4, 5, '#ffffff'); px(ctx, 9, 5, '#ffffff'); }
  return outline(canvas, DARK);
}

/** The "do not touch" shelf: Maomao's poison samples, neatly labelled. */
function drawPoisonShelf() {
  const { canvas, ctx } = sprite(32, 32);
  ellipse(ctx, 15.5, 30, 14, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 0, 6, 32, 24, WOOD_DARK); rect(ctx, 0, 6, 32, 2, WOOD_LIGHT); rect(ctx, 2, 9, 28, 19, '#2e1e16');
  rect(ctx, 2, 18, 28, 2, WOOD_LIGHT);
  [[4, '#8a5aa6'], [11, '#4a8a5a'], [18, '#b8442a'], [24, '#4a6ab0']].forEach(([x, c], i) => {
    rect(ctx, x, 11, 4, 7, c); px(ctx, x + 1, 12, '#ffffff'); rect(ctx, x, 10, 4, 1, '#3a3a3a');
    rect(ctx, x + (i % 2), 22, 4, 6, i % 2 ? '#c8d8d0' : '#d8c098'); rect(ctx, x + (i % 2), 21, 4, 1, '#8a5a38');
  });
  // a hanging sign: "do not touch" (a red X on paper)
  rect(ctx, 11, 0, 10, 7, '#f6ecd6'); rect(ctx, 11, 0, 10, 1, '#d9ccb0');
  px(ctx, 14, 2, '#c8402f'); px(ctx, 15, 3, '#c8402f'); px(ctx, 16, 3, '#c8402f'); px(ctx, 17, 2, '#c8402f'); px(ctx, 14, 4, '#c8402f'); px(ctx, 17, 4, '#c8402f');
  return outline(canvas, DARK);
}

/** Low writing desk with brush, ink stone and a stack of notes. */
function drawDesk() {
  const { canvas, ctx } = sprite(32, 20);
  ellipse(ctx, 15.5, 18, 14, 1, 'rgba(20,10,10,0.2)');
  rect(ctx, 2, 12, 3, 6, WOOD_DARK); rect(ctx, 27, 12, 3, 6, WOOD_DARK);
  rect(ctx, 0, 6, 32, 7, '#7a5238'); rect(ctx, 0, 6, 32, 2, '#a87650');
  rect(ctx, 4, 4, 10, 4, '#f6ecd6'); rect(ctx, 5, 3, 8, 1, '#efe0bb'); rect(ctx, 6, 5, 6, 1, '#8a7a68');
  rect(ctx, 18, 5, 5, 3, '#2a2a30'); px(ctx, 19, 6, '#4a4a58');
  rect(ctx, 25, 2, 1, 6, '#c8a068'); px(ctx, 25, 8, '#1a1a1a');
  return outline(canvas, DARK);
}

/** The cat's round cushion. */
function drawCatBed() {
  const { canvas, ctx } = sprite(24, 14);
  ellipse(ctx, 11.5, 12, 11, 1, 'rgba(20,10,10,0.2)');
  ellipse(ctx, 11.5, 8, 10, 4, '#4a6ab0'); ellipse(ctx, 11.5, 7, 7, 2, '#6a8ad0'); px(ctx, 6, 5, '#f2d16a'); px(ctx, 17, 5, '#f2d16a');
  return outline(canvas, DARK);
}

/** A small food bowl (with a fish). */
function drawBowl() {
  const { canvas, ctx } = sprite(12, 8);
  ellipse(ctx, 5.5, 5, 5, 2, '#e8e2d0'); ellipse(ctx, 5.5, 4, 4, 1, '#c8c0b0'); rect(ctx, 3, 3, 4, 1, '#a8b8c8'); px(ctx, 7, 3, '#a8b8c8');
  return outline(canvas, DARK);
}

export function buildApothecarySprites() {
  return {
    a_cabinet: drawDrawerCabinet(), a_jars: drawJarShelf(3), a_jars2: drawJarShelf(17), a_scrolls: drawScrollRack(),
    a_table: drawWorkTable(), a_stove: drawStove(), a_roots: drawBasket('roots'), a_mush: drawBasket('mush'),
    a_flowers: drawBasket('flowers'), a_poison: drawPoisonShelf(), a_desk: drawDesk(), a_catbed: drawCatBed(), a_bowl: drawBowl(),
  };
}

/** Plaster back wall with bundles of herbs hanging from a beam, and a plank floor. */
export function bakeApothecaryGround(map) {
  const canvas = makeCanvas(map.W * TILE, map.H * TILE);
  const ctx = canvas.getContext('2d');
  const rand = rng(41);
  for (let ty = 0; ty < map.H; ty++) for (let tx = 0; tx < map.W; tx++) {
    const x = tx * TILE, y = ty * TILE;
    const wall = ty < 2, side = tx === 0 || tx === map.W - 1 || ty === map.H - 1;
    if (wall) {
      rect(ctx, x, y, TILE, TILE, rand() < 0.5 ? '#e8d6b4' : '#e2cfac');
      if (ty === 0) { rect(ctx, x, y, TILE, 4, '#4a2f20'); rect(ctx, x, y + 4, TILE, 2, WOOD_LIGHT); }
      if (tx % 6 === 0) rect(ctx, x + 6, y, 4, TILE, WOOD);
      if (ty === 1) { rect(ctx, x, y + 13, TILE, 3, WOOD); rect(ctx, x, y + 13, TILE, 1, WOOD_LIGHT); }
      // herb bundles hanging from the beam
      if (ty === 0 && tx % 2 === 1 && tx > 0 && tx < map.W - 1) {
        const c = ['#5fae4d', '#8aa850', '#c8a050', '#b8442a', '#a8c870'][tx % 5];
        rect(ctx, x + 7, y + 6, 1, 3, '#5a3a28'); rect(ctx, x + 5, y + 9, 5, 6, c); rect(ctx, x + 6, y + 15, 3, 2, c); rect(ctx, x + 5, y + 9, 5, 1, '#3f6a3a');
        px(ctx, x + 6, y + 11, '#e8f0b0');
      }
    } else if (side && !(ty === map.H - 1 && Math.abs(tx - map.doorCol) <= 1)) {
      rect(ctx, x, y, TILE, TILE, '#5a3a28'); rect(ctx, x, y, TILE, 2, WOOD_LIGHT);
    } else { // planks, a little worn
      rect(ctx, x, y, TILE, 8, (tx + ty) % 2 ? '#b08a60' : '#a88258');
      rect(ctx, x, y + 8, TILE, 8, (tx + ty) % 2 ? '#a88258' : '#b08a60');
      rect(ctx, x, y + 7, TILE, 1, '#82603e'); rect(ctx, x, y + 15, TILE, 1, '#82603e');
      rect(ctx, x + ((ty % 2) ? 5 : 11), y, 1, 8, '#82603e');
      if (rand() < 0.08) px(ctx, x + 3 + Math.floor(rand() * 10), y + 3 + Math.floor(rand() * 10), '#6faa4a'); // a stray leaf
    }
  }
  // a woven mat in the middle of the room
  const mx = (map.doorCol - 4) * TILE, my = 9 * TILE;
  rect(ctx, mx, my, 9 * TILE, 4 * TILE, '#c8b070');
  for (let i = 0; i < 9 * TILE; i += 4) rect(ctx, mx + i, my, 1, 4 * TILE, '#b49a5a');
  rect(ctx, mx, my, 9 * TILE, 2, '#6b8a4a'); rect(ctx, mx, my + 4 * TILE - 2, 9 * TILE, 2, '#6b8a4a');
  rect(ctx, mx, my, 2, 4 * TILE, '#6b8a4a'); rect(ctx, mx + 9 * TILE - 2, my, 2, 4 * TILE, '#6b8a4a');
  // mouse holes at the foot of the walls
  [[1, 13], [map.W - 2, 4]].forEach(([hx, hy]) => { ellipse(ctx, hx * TILE + (hx === 1 ? 2 : 13), hy * TILE + 12, 2, 2, '#1a120c'); });
  return canvas;
}

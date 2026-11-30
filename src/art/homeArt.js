// Pixel art for the cozy house interior: furniture sprites + the floor/wall bake.
import { makeCanvas, rect, px, disc, ellipse, rng, outline } from './canvas.js';
import { TILE } from '../world/mapData.js';
import { FLOOR } from '../world/homeMap.js';

const DARK = [43, 30, 46];
const sprite = (w, h) => { const canvas = makeCanvas(w, h); return { canvas, ctx: canvas.getContext('2d') }; };
const WOOD = '#6b4530', WOOD_LIGHT = '#8a5c3f', WOOD_DARK = '#4a2f20', GOLD = '#e2b43c';

function drawBed() {
  const { canvas, ctx } = sprite(48, 48);
  ellipse(ctx, 23.5, 45, 22, 2, 'rgba(20,10,10,0.25)');
  rect(ctx, 2, 40, 4, 6, WOOD_DARK); rect(ctx, 42, 40, 4, 6, WOOD_DARK);
  rect(ctx, 0, 0, 48, 16, WOOD_DARK); rect(ctx, 0, 0, 48, 3, WOOD_LIGHT); rect(ctx, 3, 4, 42, 10, WOOD);
  rect(ctx, 5, 12, 17, 9, '#f6ecd6'); rect(ctx, 26, 12, 17, 9, '#f6ecd6');
  rect(ctx, 5, 12, 17, 2, '#ffffff'); rect(ctx, 26, 12, 17, 2, '#ffffff');
  rect(ctx, 5, 19, 17, 2, '#d9ccb0'); rect(ctx, 26, 19, 17, 2, '#d9ccb0');
  rect(ctx, 2, 20, 44, 22, '#c4566f'); rect(ctx, 2, 20, 44, 5, '#f2e3c8');
  rect(ctx, 2, 30, 44, 2, '#a63f58'); rect(ctx, 2, 36, 44, 2, '#a63f58');
  for (let x = 8; x < 44; x += 10) { px(ctx, x, 33, '#f2d16a'); px(ctx, x - 1, 33, '#f2d16a'); px(ctx, x + 1, 33, '#f2d16a'); px(ctx, x, 32, '#f2d16a'); px(ctx, x, 34, '#f2d16a'); }
  rect(ctx, 0, 40, 48, 6, WOOD_DARK); rect(ctx, 0, 40, 48, 1, WOOD_LIGHT);
  return outline(canvas, DARK);
}

function drawTable() {
  const { canvas, ctx } = sprite(48, 32);
  ellipse(ctx, 24, 30, 22, 2, 'rgba(20,10,10,0.2)');
  rect(ctx, 4, 22, 4, 9, WOOD_DARK); rect(ctx, 40, 22, 4, 9, WOOD_DARK);
  rect(ctx, 2, 18, 44, 6, WOOD); rect(ctx, 0, 6, 48, 14, '#a87650'); rect(ctx, 0, 6, 48, 2, '#c99a6e'); rect(ctx, 0, 18, 48, 2, '#7a5238');
  ellipse(ctx, 22, 12, 5, 3, '#f2ece0'); rect(ctx, 20, 8, 5, 2, '#d0c8b0'); rect(ctx, 26, 10, 4, 1, '#f2ece0'); px(ctx, 17, 11, '#d0c8b0');
  ellipse(ctx, 35, 13, 2, 1, '#f2ece0'); ellipse(ctx, 10, 13, 2, 1, '#f2ece0');
  rect(ctx, 41, 9, 1, 4, '#4f9a45'); px(ctx, 41, 8, '#f27aa5'); px(ctx, 40, 8, '#ffb3cf'); px(ctx, 42, 8, '#ffb3cf');
  return outline(canvas, DARK);
}

function drawCushion() {
  const { canvas, ctx } = sprite(16, 16);
  ellipse(ctx, 8, 13, 6, 2, 'rgba(20,10,10,0.2)');
  ellipse(ctx, 8, 9, 7, 5, '#d9902f'); ellipse(ctx, 8, 8, 5, 3, '#f0c560');
  px(ctx, 1, 10, '#c47a2a'); px(ctx, 14, 10, '#c47a2a'); px(ctx, 8, 7, '#fbe3a0');
  return outline(canvas, DARK);
}

function drawBookshelf() {
  const { canvas, ctx } = sprite(32, 48);
  rect(ctx, 0, 0, 32, 48, WOOD); rect(ctx, 2, 2, 28, 44, WOOD_DARK);
  const rand = rng(11);
  const cols = ['#c4566f', '#4f7a9a', '#6b9a5a', '#d9a441', '#8a5aa6', '#e8e2d0', '#b5694a'];
  [4, 18, 32].forEach((y) => {
    rect(ctx, 2, y + 11, 28, 2, WOOD_LIGHT);
    let x = 3;
    while (x < 28) { const w = 2 + Math.floor(rand() * 3), h = 7 + Math.floor(rand() * 4); rect(ctx, x, y + 11 - h, w, h, cols[Math.floor(rand() * cols.length)]); x += w + 1; }
  });
  rect(ctx, 0, 0, 32, 2, WOOD_LIGHT);
  return outline(canvas, DARK);
}

function drawCabinet() {
  const { canvas, ctx } = sprite(32, 48);
  rect(ctx, 1, 14, 30, 33, '#7a5238'); rect(ctx, 1, 14, 30, 2, WOOD_LIGHT);
  [['#7fb069', 3], ['#d9a441', 12], ['#c9748b', 21]].forEach(([c, x]) => {
    rect(ctx, x, 5, 8, 9, c); rect(ctx, x, 3, 8, 2, '#c9a35a'); rect(ctx, x + 1, 6, 2, 5, 'rgba(255,255,255,0.35)');
  });
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const x = 3 + c * 9, y = 18 + r * 7;
    rect(ctx, x, y, 8, 6, WOOD_LIGHT); rect(ctx, x, y + 5, 8, 1, WOOD_DARK);
    rect(ctx, x + 2, y + 1, 4, 2, '#f2e3c8'); px(ctx, x + 3, y + 4, GOLD); px(ctx, x + 4, y + 4, GOLD);
  }
  return outline(canvas, DARK);
}

function drawStove() {
  const { canvas, ctx } = sprite(32, 32);
  rect(ctx, 24, 0, 5, 9, '#7a6454');
  rect(ctx, 2, 10, 28, 20, '#9a7a62'); rect(ctx, 2, 10, 28, 2, '#b5967c'); rect(ctx, 0, 8, 32, 4, '#6b5646');
  rect(ctx, 6, 2, 10, 7, '#4a4a52'); rect(ctx, 5, 1, 12, 2, '#6a6a74'); px(ctx, 9, 0, '#e8e2d0'); px(ctx, 11, -1, '#e8e2d0');
  rect(ctx, 9, 16, 14, 11, '#2b1a14'); disc(ctx, 16, 23, 4, '#f28c38'); disc(ctx, 16, 23, 2, '#ffd27a');
  rect(ctx, 8, 15, 16, 2, '#6b5646');
  return outline(canvas, DARK);
}

function drawWindow() {
  const { canvas, ctx } = sprite(32, 32);
  rect(ctx, 0, 0, 32, 32, WOOD); rect(ctx, 3, 3, 26, 26, '#bfe3f2'); rect(ctx, 3, 3, 26, 9, '#e6f4f8');
  rect(ctx, 15, 3, 2, 26, WOOD); rect(ctx, 3, 15, 26, 2, WOOD);
  rect(ctx, 3, 3, 6, 26, '#d9a0b0'); rect(ctx, 23, 3, 6, 26, '#d9a0b0');
  for (let y = 3; y < 29; y += 5) { rect(ctx, 5, y, 1, 4, '#c0808f'); rect(ctx, 25, y, 1, 4, '#c0808f'); }
  rect(ctx, 0, 29, 32, 3, WOOD_LIGHT);
  return outline(canvas, DARK);
}

function drawPlant() {
  const { canvas, ctx } = sprite(16, 24);
  ellipse(ctx, 7.5, 22, 6, 1, 'rgba(20,10,10,0.2)');
  ellipse(ctx, 3.5, 10, 2, 5, '#62b45a'); ellipse(ctx, 11.5, 10, 2, 5, '#3f8a3f');
  ellipse(ctx, 7.5, 9, 3, 6, '#4f9a45'); ellipse(ctx, 7.5, 5, 1, 4, '#7acb6c');
  rect(ctx, 2, 14, 12, 3, '#c9805f'); rect(ctx, 3, 17, 10, 6, '#b5694a'); rect(ctx, 3, 17, 2, 6, '#d18a68');
  return outline(canvas, [33, 58, 40]);
}

function drawChest() {
  const { canvas, ctx } = sprite(32, 24);
  ellipse(ctx, 16, 22, 14, 2, 'rgba(20,10,10,0.2)');
  rect(ctx, 1, 8, 30, 14, WOOD_LIGHT); rect(ctx, 0, 3, 32, 7, '#a87650'); rect(ctx, 0, 3, 32, 1, '#c99a6e');
  rect(ctx, 4, 3, 3, 19, '#4a3a34'); rect(ctx, 25, 3, 3, 19, '#4a3a34');
  rect(ctx, 14, 8, 4, 5, GOLD); px(ctx, 15, 10, '#f6db7a');
  return outline(canvas, DARK);
}


function drawToilet() {
  const { canvas, ctx } = sprite(16, 28);
  const white = '#f4f1ea', shade = '#d9d4c8', water = '#a8d4e6';
  ellipse(ctx, 7.5, 26, 6, 1, 'rgba(20,10,10,0.2)');
  rect(ctx, 2, 1, 12, 9, white); rect(ctx, 2, 1, 12, 2, '#ffffff'); rect(ctx, 2, 8, 12, 2, shade);
  px(ctx, 12, 3, '#b9bfc2'); px(ctx, 13, 3, '#b9bfc2');
  rect(ctx, 4, 10, 8, 4, shade);
  ellipse(ctx, 7.5, 18, 6, 6, white); ellipse(ctx, 7.5, 17, 5, 5, shade);
  ellipse(ctx, 7.5, 17, 4, 4, white); ellipse(ctx, 7.5, 17, 2, 2, water);
  rect(ctx, 5, 23, 6, 3, shade);
  return outline(canvas, DARK);
}
function drawSink() {
  const { canvas, ctx } = sprite(32, 32);
  const white = '#f4f1ea', shade = '#d9d4c8';
  rect(ctx, 8, 0, 16, 12, '#8a5c3f'); rect(ctx, 10, 2, 12, 8, '#cfe3ea'); px(ctx, 12, 3, '#ffffff'); px(ctx, 13, 4, '#ffffff'); rect(ctx, 11, 6, 3, 1, '#e8f4f8');
  rect(ctx, 14, 12, 4, 4, '#b9bfc2'); rect(ctx, 14, 12, 4, 1, '#e8ecee'); px(ctx, 12, 14, '#b9bfc2'); px(ctx, 19, 14, '#b9bfc2');
  rect(ctx, 3, 15, 26, 5, white); rect(ctx, 3, 15, 26, 1, '#ffffff');
  rect(ctx, 5, 19, 22, 5, shade); ellipse(ctx, 15.5, 17, 9, 2, '#bfe3f2');
  rect(ctx, 12, 24, 8, 8, white); rect(ctx, 12, 24, 2, 8, '#ffffff'); rect(ctx, 18, 24, 2, 8, shade);
  return outline(canvas, DARK);
}
function drawDivider() {
  const { canvas, ctx } = sprite(16, 32);
  rect(ctx, 5, 2, 6, 28, '#e9e4d8'); rect(ctx, 5, 2, 2, 28, '#ffffff'); rect(ctx, 9, 2, 2, 28, '#c9c3b4');
  rect(ctx, 4, 0, 8, 3, WOOD); rect(ctx, 4, 29, 8, 3, WOOD);
  return outline(canvas, DARK);
}
function drawBucket() {
  const { canvas, ctx } = sprite(16, 16);
  ellipse(ctx, 8, 14, 6, 2, 'rgba(20,10,10,0.2)');
  rect(ctx, 3, 6, 10, 9, '#a87650'); rect(ctx, 3, 6, 2, 9, '#c99a6e');
  rect(ctx, 3, 8, 10, 1, '#4a3a34'); rect(ctx, 3, 12, 10, 1, '#4a3a34');
  ellipse(ctx, 8, 6, 5, 2, '#a9c765'); px(ctx, 3, 3, '#4a3a34'); px(ctx, 13, 3, '#4a3a34'); rect(ctx, 4, 2, 8, 1, '#4a3a34');
  return outline(canvas, DARK);
}
function drawBasin() {
  const { canvas, ctx } = sprite(16, 24);
  ellipse(ctx, 8, 22, 6, 2, 'rgba(20,10,10,0.2)');
  rect(ctx, 3, 12, 2, 11, WOOD); rect(ctx, 11, 12, 2, 11, WOOD);
  ellipse(ctx, 8, 11, 7, 3, '#e8e2d0'); ellipse(ctx, 8, 10, 6, 2, '#bfe3f2');
  rect(ctx, 13, 11, 3, 8, '#f6ecd6'); rect(ctx, 13, 11, 3, 1, '#d9ccb0');
  return outline(canvas, DARK);
}
function drawStool() {
  const { canvas, ctx } = sprite(16, 16);
  ellipse(ctx, 8, 14, 5, 1, 'rgba(20,10,10,0.2)');
  rect(ctx, 3, 9, 2, 6, WOOD_DARK); rect(ctx, 11, 9, 2, 6, WOOD_DARK);
  ellipse(ctx, 8, 8, 6, 3, '#a87650'); ellipse(ctx, 8, 7, 5, 2, '#c99a6e');
  return outline(canvas, DARK);
}
function drawTowelRack() {
  const { canvas, ctx } = sprite(32, 24);
  rect(ctx, 1, 2, 3, 22, WOOD); rect(ctx, 28, 2, 3, 22, WOOD); rect(ctx, 1, 3, 30, 2, WOOD_LIGHT);
  rect(ctx, 5, 5, 9, 12, '#f6ecd6'); rect(ctx, 5, 12, 9, 2, '#d9ccb0');
  rect(ctx, 17, 5, 9, 10, '#e0eef2'); rect(ctx, 17, 11, 9, 2, '#bcd4dc');
  return outline(canvas, DARK);
}

/** A wooden TV cabinet. The picture itself is drawn live on top (see ui/tvScreen.js). */
function drawTV() {
  const { canvas, ctx } = sprite(48, 40);
  ellipse(ctx, 23.5, 38, 22, 1, 'rgba(20,10,10,0.25)');
  // low cabinet with two doors and a game console on top
  rect(ctx, 2, 26, 44, 12, WOOD); rect(ctx, 2, 26, 44, 2, WOOD_LIGHT); rect(ctx, 23, 28, 2, 10, WOOD_DARK);
  rect(ctx, 5, 29, 16, 7, WOOD_DARK); rect(ctx, 27, 29, 16, 7, WOOD_DARK); px(ctx, 20, 32, GOLD); px(ctx, 27, 32, GOLD);
  rect(ctx, 4, 37, 3, 2, WOOD_DARK); rect(ctx, 41, 37, 3, 2, WOOD_DARK);
  rect(ctx, 30, 23, 12, 3, '#d8d4cc'); rect(ctx, 30, 23, 12, 1, '#f0ece4'); px(ctx, 32, 24, '#e8536b'); px(ctx, 34, 24, '#5b8fe0');
  // the set: dark bezel round the screen, a little stand
  rect(ctx, 20, 21, 8, 5, '#2a2430');
  rect(ctx, 4, 0, 40, 22, '#2a2430'); rect(ctx, 4, 0, 40, 1, '#4a4450');
  rect(ctx, 6, 2, 36, 18, '#14121a');
  px(ctx, 41, 20, '#7fe07a');
  return outline(canvas, DARK);
}

/** A two-seater couch seen from behind (you sit on it facing the TV). */
function drawCouch() {
  const { canvas, ctx } = sprite(48, 24);
  ellipse(ctx, 23.5, 22, 22, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 0, 4, 6, 18, '#7a3f4f'); rect(ctx, 42, 4, 6, 18, '#7a3f4f'); // arms
  rect(ctx, 0, 4, 6, 2, '#a85a6c'); rect(ctx, 42, 4, 6, 2, '#a85a6c');
  rect(ctx, 4, 8, 40, 14, '#94485c'); rect(ctx, 4, 8, 40, 2, '#b8687c'); // back rest
  rect(ctx, 23, 10, 2, 11, '#7a3f4f');                                    // seam between the cushions
  for (let x = 9; x < 40; x += 8) px(ctx, x, 15, '#c8788c');
  rect(ctx, 2, 20, 4, 3, WOOD_DARK); rect(ctx, 42, 20, 4, 3, WOOD_DARK);
  return outline(canvas, DARK);
}

export function buildHomeSprites() {
  return {
    bed: drawBed(), table: drawTable(), cushion: drawCushion(), bookshelf: drawBookshelf(),
    cabinet: drawCabinet(), stove: drawStove(), window: drawWindow(), plant: drawPlant(), chest: drawChest(),
    tv: drawTV(), couch: drawCouch(),
    toilet: drawToilet(), sink: drawSink(), divider: drawDivider(), bucket: drawBucket(), stool: drawStool(), towelrack: drawTowelRack(),
  };
}

/** Bakes the back wall, plank/stone floors, partition walls, the bath water and the rugs. */
export function bakeHomeGround(map) {
  const canvas = makeCanvas(map.W * TILE, map.H * TILE);
  const ctx = canvas.getContext('2d');
  const rand = rng(5);
  const at = (x, y) => (x >= 0 && y >= 0 && x < map.W && y < map.H ? map.ground[y * map.W + x] : -1);
  const isRug = (x, y) => at(x, y) === FLOOR.RUG;
  const isWater = (x, y) => at(x, y) === FLOOR.WATER;
  for (let ty = 0; ty < map.H; ty++) {
    for (let tx = 0; tx < map.W; tx++) {
      const x = tx * TILE, y = ty * TILE, k = at(tx, ty);
      if (ty < 2) { // plaster back wall with timber posts
        rect(ctx, x, y, TILE, TILE, rand() < 0.5 ? '#efdcc0' : '#ead6b8');
        if (ty === 0) rect(ctx, x, y, TILE, 3, '#5a3a28');
        if (tx % 7 === 0) rect(ctx, x + 6, y, 4, TILE, WOOD);
        if (ty === 1) { rect(ctx, x, y + 13, TILE, 3, WOOD); rect(ctx, x, y + 13, TILE, 1, WOOD_LIGHT); }
      } else if (k === FLOOR.WALL || k === FLOOR.STONEWALL) {
        const stone = k === FLOOR.STONEWALL;
        const south = at(tx, ty + 1);
        const wallBelow = south === FLOOR.WALL || south === FLOOR.STONEWALL || south === -1;
        const cap = stone ? '#6a6f75' : '#6b4530', capHi = stone ? '#8a9096' : WOOD_LIGHT;
        if (wallBelow) { // solid top of a wall running on
          rect(ctx, x, y, TILE, TILE, cap); rect(ctx, x, y, TILE, 2, capHi); rect(ctx, x + 7, y, 2, TILE, 'rgba(0,0,0,0.12)');
        } else { // wall end/face: cap, then the visible front face
          rect(ctx, x, y, TILE, 6, cap); rect(ctx, x, y, TILE, 2, capHi);
          if (stone) {
            rect(ctx, x, y + 6, TILE, 10, '#8b9097');
            for (let r = 0; r < 2; r++) { const yy = y + 10 + r * 4; rect(ctx, x, yy, TILE, 1, '#6b7076'); rect(ctx, x + ((r + tx) % 2 ? 4 : 10), yy - 4, 1, 4, '#6b7076'); }
            rect(ctx, x, y + 6, TILE, 1, '#6b7076');
          } else {
            rect(ctx, x, y + 6, TILE, 10, '#e2cfae'); rect(ctx, x, y + 13, TILE, 3, '#6b4530');
          }
        }
      } else if (k === FLOOR.WATER) {
        rect(ctx, x, y, TILE, TILE, (tx + ty) % 2 ? '#a9c765' : '#a2c05f');
        for (let i = 0; i < 2; i++) rect(ctx, x + 1 + Math.floor(rand() * 9), y + 3 + Math.floor(rand() * 9), 4, 1, '#c4dc82');
        if (!isWater(tx, ty - 1)) rect(ctx, x, y, TILE, 2, '#8aa850');
        if (!isWater(tx - 1, ty)) rect(ctx, x, y, 2, TILE, '#8aa850');
      } else if (k === FLOOR.STONE) {
        rect(ctx, x, y, TILE, TILE, (tx + ty) % 2 ? '#9da3a6' : '#969ca0');
        rect(ctx, x, y + 7, TILE, 1, '#7d8386'); rect(ctx, x + 7, y, 1, TILE, '#7d8386');
        if (isWater(tx, ty + 1)) rect(ctx, x, y + 13, TILE, 3, '#d0d4d4');
        if (isWater(tx, ty - 1)) rect(ctx, x, y, TILE, 3, '#d0d4d4');
        if (isWater(tx - 1, ty)) rect(ctx, x, y, 3, TILE, '#d0d4d4');
        if (isWater(tx + 1, ty)) rect(ctx, x + 13, y, 3, TILE, '#d0d4d4');
      } else if (k === FLOOR.RUG) {
        rect(ctx, x, y, TILE, TILE, '#b84e63');
        if ((tx + ty) % 2 === 0) rect(ctx, x + 6, y + 6, 4, 4, '#cf6a80');
        if (!isRug(tx, ty - 1)) { rect(ctx, x, y, TILE, 2, '#f2e3c8'); rect(ctx, x, y + 2, TILE, 2, '#8f3347'); }
        if (!isRug(tx, ty + 1)) { rect(ctx, x, y + 14, TILE, 2, '#f2e3c8'); rect(ctx, x, y + 12, TILE, 2, '#8f3347'); }
        if (!isRug(tx - 1, ty)) { rect(ctx, x, y, 2, TILE, '#f2e3c8'); rect(ctx, x + 2, y, 2, TILE, '#8f3347'); }
        if (!isRug(tx + 1, ty)) { rect(ctx, x + 14, y, 2, TILE, '#f2e3c8'); rect(ctx, x + 12, y, 2, TILE, '#8f3347'); }
      } else { // wooden planks
        rect(ctx, x, y, TILE, 8, (tx + ty) % 2 ? '#b98b5f' : '#b08157');
        rect(ctx, x, y + 8, TILE, 8, (tx + ty) % 2 ? '#b08157' : '#b98b5f');
        rect(ctx, x, y + 7, TILE, 1, '#8a6240'); rect(ctx, x, y + 15, TILE, 1, '#8a6240');
        rect(ctx, x + ((ty % 2) ? 5 : 11), y, 1, 8, '#8a6240');
        rect(ctx, x + ((ty % 2) ? 11 : 4), y + 8, 1, 8, '#8a6240');
      }
    }
  }
  return canvas;
}

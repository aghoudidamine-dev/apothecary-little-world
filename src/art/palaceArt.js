// Pixel art for the throne hall: the dragon throne, a golden screen, incense burners, bronze
// cranes, dragon pillars, musicians' zithers, banquet tables, peony vases, palace lanterns,
// and the floor / dais / back-wall bake. Every symmetric piece is drawn around a half-pixel
// centre (w/2 - 0.5) so it lines up exactly with the hall's centre line.
import { makeCanvas, rect, px, disc, ellipse, outline } from './canvas.js';
import { TILE } from '../world/mapData.js';
import { PFLOOR } from '../world/interiorMap.js';

const DARK = [43, 30, 46];
const GOLD = '#e2b43c', GOLD_HI = '#f6db7a', GOLD_DK = '#a8801e';
const RED = '#a8302a', RED_HI = '#cc4a3c', RED_DK = '#72201c';
const sprite = (w, h) => { const canvas = makeCanvas(w, h); return { canvas, ctx: canvas.getContext('2d') }; };
/** Draw something on the left half and mirror it onto the right half. */
function mirror(canvas) {
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w / 2; x++) {
    const a = (y * w + x) * 4, b = (y * w + (w - 1 - x)) * 4;
    for (let k = 0; k < 4; k++) d[b + k] = d[a + k];
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

function drawThrone() {
  const { canvas, ctx } = sprite(48, 56);
  ellipse(ctx, 23.5, 54, 21, 1, 'rgba(20,10,10,0.35)');
  // base plinth
  rect(ctx, 4, 46, 40, 9, GOLD_DK); rect(ctx, 4, 46, 40, 2, GOLD); rect(ctx, 6, 50, 36, 1, '#8a6414');
  for (let x = 8; x < 24; x += 5) { rect(ctx, x, 51, 3, 2, RED_DK); }
  // tall back panel with a flaming-pearl crest
  rect(ctx, 8, 4, 16, 34, GOLD); rect(ctx, 10, 6, 14, 30, RED);
  rect(ctx, 12, 8, 12, 26, RED_DK);
  rect(ctx, 8, 4, 16, 2, GOLD_HI);
  // the crest: arched top, a pearl and two curling clouds
  rect(ctx, 12, 0, 12, 5, GOLD); rect(ctx, 16, -1, 8, 2, GOLD_HI);
  disc(ctx, 23.5, 3, 2, '#e8536b'); px(ctx, 23, 2, '#ffb3c0');
  rect(ctx, 6, 2, 3, 6, GOLD); px(ctx, 5, 1, GOLD); px(ctx, 6, 1, GOLD_HI);
  // a coiled dragon in gold on the back panel (left half; mirrored)
  const dragon = [[14, 10], [15, 10], [16, 11], [16, 12], [15, 13], [14, 14], [14, 15], [15, 16], [16, 17], [17, 17], [18, 18], [18, 19], [17, 20], [16, 21], [15, 22], [15, 23], [16, 24], [17, 25], [18, 26], [19, 27], [20, 28], [21, 28], [22, 29]];
  dragon.forEach(([x, y]) => { px(ctx, x, y, GOLD); px(ctx, x + 1, y, GOLD_DK); });
  px(ctx, 13, 9, GOLD_HI); px(ctx, 13, 10, GOLD_HI); px(ctx, 12, 9, GOLD_HI); // head
  disc(ctx, 23.5, 19, 2, GOLD_HI); // pearl in the middle
  // armrests ending in round scrolls
  rect(ctx, 2, 28, 7, 12, GOLD); rect(ctx, 2, 28, 7, 2, GOLD_HI); rect(ctx, 3, 31, 5, 8, RED);
  disc(ctx, 5, 27, 3, GOLD); disc(ctx, 5, 27, 1, RED_DK);
  // seat with a red silk cushion
  rect(ctx, 8, 34, 16, 6, '#c83a34'); rect(ctx, 8, 34, 16, 2, '#e8605a'); px(ctx, 10, 36, GOLD_HI);
  rect(ctx, 8, 40, 16, 6, GOLD); rect(ctx, 8, 40, 16, 1, GOLD_HI);
  for (let x = 10; x < 24; x += 4) rect(ctx, x, 42, 2, 2, RED);
  // legs (lion paws)
  rect(ctx, 6, 44, 4, 3, GOLD_DK); px(ctx, 5, 46, GOLD);
  mirror(canvas);
  // (the pearl and crest are centred, so they mirror onto themselves)
  return outline(canvas, DARK);
}

/** Folding screen behind the throne: five gold-framed panels with mountains and clouds. */
function drawScreen() {
  const { canvas, ctx } = sprite(96, 60);
  for (let i = 0; i < 5; i++) {
    const x = 1 + i * 19;
    rect(ctx, x, 2, 18, 58, GOLD_DK); rect(ctx, x + 1, 3, 16, 56, GOLD);
    rect(ctx, x + 2, 5, 14, 50, '#f0e2b8');
    // mountains + a sun + clouds, slightly different per panel
    rect(ctx, x + 2, 40, 14, 15, '#9fb8a0');
    for (let k = 0; k < 7; k++) { rect(ctx, x + 2 + k, 40 - k, 14 - k * 2 > 0 ? 1 : 0, k, '#7a9a80'); }
    ellipse(ctx, x + 9, 44, 6, 6, '#6a8a74'); ellipse(ctx, x + 9, 47, 7, 4, '#9fb8a0');
    if (i === 2) disc(ctx, x + 8.5, 16, 4, '#e8536b');
    rect(ctx, x + 3, 24 + (i % 2) * 4, 8, 2, '#ffffff'); rect(ctx, x + 6, 22 + (i % 2) * 4, 6, 2, '#ffffff');
    rect(ctx, x + 2, 5, 14, 1, '#fff8e0');
  }
  rect(ctx, 0, 0, 96, 3, GOLD_DK); rect(ctx, 0, 0, 96, 1, GOLD_HI);
  return outline(canvas, DARK);
}

/** Bronze tripod incense burner (ding). */
function drawDing() {
  const { canvas, ctx } = sprite(24, 28);
  ellipse(ctx, 11.5, 26, 9, 1, 'rgba(20,10,10,0.3)');
  rect(ctx, 4, 20, 2, 6, '#6a5430'); rect(ctx, 18, 20, 2, 6, '#6a5430'); rect(ctx, 11, 21, 2, 5, '#5a4428');
  ellipse(ctx, 11.5, 15, 9, 6, '#8a6a3a'); ellipse(ctx, 11.5, 14, 8, 4, '#a8844a');
  rect(ctx, 4, 14, 16, 1, '#c8a060'); rect(ctx, 6, 17, 12, 1, '#6a5430');
  rect(ctx, 3, 8, 18, 3, '#8a6a3a'); rect(ctx, 3, 8, 18, 1, '#c8a060');
  rect(ctx, 4, 4, 3, 5, '#8a6a3a'); rect(ctx, 17, 4, 3, 5, '#8a6a3a'); // handles
  rect(ctx, 5, 5, 1, 3, '#5a4428'); rect(ctx, 18, 5, 1, 3, '#5a4428');
  rect(ctx, 8, 6, 8, 2, '#3a2a1c'); px(ctx, 11, 6, '#ff8a3a'); px(ctx, 12, 6, '#ffd27a');
  return outline(canvas, DARK);
}

/** A bronze crane standing on a turtle (a long-life symbol by the throne). */
function drawCrane() {
  const { canvas, ctx } = sprite(16, 40);
  ellipse(ctx, 7.5, 38, 6, 1, 'rgba(20,10,10,0.3)');
  ellipse(ctx, 7.5, 34, 6, 3, '#5f6a4a'); ellipse(ctx, 7.5, 33, 4, 2, '#7a8a5e'); // turtle base
  rect(ctx, 6, 24, 1, 9, '#7a6a48'); rect(ctx, 9, 24, 1, 9, '#7a6a48'); // legs
  ellipse(ctx, 7.5, 20, 4, 5, '#9a8a5a'); ellipse(ctx, 7, 19, 3, 3, '#b8a46a'); // body
  rect(ctx, 10, 17, 2, 5, '#7a6a48');
  rect(ctx, 6, 6, 2, 11, '#9a8a5a'); rect(ctx, 6, 6, 1, 11, '#b8a46a'); // neck
  rect(ctx, 5, 3, 4, 3, '#9a8a5a'); px(ctx, 6, 3, '#c83a34'); // head with red crown
  rect(ctx, 1, 4, 4, 1, '#7a6a48'); // beak
  return outline(canvas, DARK);
}

/** Red lacquer pillar with a gold dragon spiralling round it. */
function drawDragonPillar() {
  const { canvas, ctx } = sprite(16, 56);
  ellipse(ctx, 7.5, 54, 7, 1, 'rgba(20,10,10,0.3)');
  rect(ctx, 3, 6, 10, 46, RED); rect(ctx, 3, 6, 3, 46, RED_HI); rect(ctx, 10, 6, 3, 46, RED_DK);
  for (let y = 10; y < 50; y++) { const x = 3 + Math.round((Math.sin(y / 4.2) + 1) * 4.5); px(ctx, x, y, GOLD); px(ctx, Math.min(12, x + 1), y, GOLD_DK); }
  rect(ctx, 1, 2, 14, 5, GOLD); rect(ctx, 1, 2, 14, 2, GOLD_HI); rect(ctx, 2, 0, 12, 2, GOLD_DK);
  rect(ctx, 1, 48, 14, 6, '#d8d0c0'); rect(ctx, 1, 48, 14, 2, '#f0eadc'); rect(ctx, 0, 52, 16, 2, '#b8b0a0');
  return outline(canvas, DARK);
}

/** A seated musician's guzheng (long zither) on a low table. */
function drawZither() {
  const { canvas, ctx } = sprite(32, 16);
  ellipse(ctx, 15.5, 14, 14, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 3, 10, 2, 5, '#4a2f20'); rect(ctx, 27, 10, 2, 5, '#4a2f20');
  rect(ctx, 1, 4, 30, 7, '#7a4a2c'); rect(ctx, 1, 4, 30, 2, '#a86a3c');
  for (let x = 4; x < 29; x += 3) px(ctx, x, 6, '#e8d8a0');
  for (let y = 7; y < 10; y++) rect(ctx, 3, y, 26, 1, y === 8 ? '#e8e0c8' : '#c8b890');
  rect(ctx, 1, 4, 2, 7, '#5a3a20'); rect(ctx, 29, 4, 2, 7, '#5a3a20');
  return outline(canvas, DARK);
}

/** A pipa (lute) leaning on a stand, and a drum: other instruments for the band. */
function drawDrum() {
  const { canvas, ctx } = sprite(16, 24);
  ellipse(ctx, 7.5, 22, 6, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 3, 14, 2, 8, '#5a3a20'); rect(ctx, 11, 14, 2, 8, '#5a3a20');
  ellipse(ctx, 7.5, 10, 6, 6, RED); ellipse(ctx, 7.5, 9, 5, 4, RED_HI);
  ellipse(ctx, 7.5, 5, 5, 2, '#f0e2b8'); for (let x = 3; x < 13; x += 3) px(ctx, x, 9, GOLD);
  return outline(canvas, DARK);
}

/** A low banquet table laden with dishes, fruit and a wine jug. */
function drawBanquet() {
  const { canvas, ctx } = sprite(48, 28);
  ellipse(ctx, 23.5, 26, 22, 1, 'rgba(20,10,10,0.25)');
  rect(ctx, 3, 18, 3, 8, '#4a2018'); rect(ctx, 42, 18, 3, 8, '#4a2018');
  rect(ctx, 0, 8, 48, 11, RED_DK); rect(ctx, 0, 8, 48, 2, RED); rect(ctx, 0, 17, 48, 2, '#501410');
  rect(ctx, 0, 17, 48, 1, GOLD);
  const dish = (x, food, hi) => { ellipse(ctx, x, 11, 4, 2, '#f2ece0'); ellipse(ctx, x, 10, 3, 1, food); px(ctx, x - 1, 9, hi); };
  dish(7, '#e8913a', '#ffd08a'); dish(17, '#5fae4d', '#a8e08a'); dish(31, '#c8402f', '#f08070'); dish(41, '#e8c24a', '#fff0a0');
  disc(ctx, 24, 7, 3, '#4a6ab0'); rect(ctx, 23, 2, 2, 3, '#4a6ab0'); px(ctx, 23, 6, '#8aa8e0'); // jug
  rect(ctx, 11, 5, 2, 3, '#c83a34'); rect(ctx, 36, 5, 2, 3, '#c83a34'); px(ctx, 11, 4, '#5fae4d'); // peaches
  return outline(canvas, DARK);
}

/** Tall blue-and-white vase with peonies. */
function drawVase() {
  const { canvas, ctx } = sprite(16, 32);
  ellipse(ctx, 7.5, 30, 5, 1, 'rgba(20,10,10,0.25)');
  ellipse(ctx, 7.5, 22, 5, 7, '#f0f0f4'); rect(ctx, 5, 12, 6, 4, '#f0f0f4'); rect(ctx, 4, 11, 8, 2, '#f0f0f4');
  ellipse(ctx, 7.5, 22, 3, 3, '#3a5aa8'); rect(ctx, 4, 27, 8, 1, '#3a5aa8'); rect(ctx, 5, 14, 6, 1, '#3a5aa8');
  disc(ctx, 4, 7, 3, '#f27aa5'); disc(ctx, 11, 6, 3, '#e8536b'); disc(ctx, 7.5, 3, 2, '#ffb3cf');
  px(ctx, 4, 7, '#ffd0e0'); px(ctx, 11, 6, '#ffb0c0');
  rect(ctx, 2, 9, 3, 2, '#4f9a45'); rect(ctx, 11, 9, 3, 2, '#4f9a45');
  return outline(canvas, DARK);
}

/** Tall standing palace lantern: a gold pole with a big red silk lantern. */
function drawPalaceLantern() {
  const { canvas, ctx } = sprite(16, 48);
  ellipse(ctx, 7.5, 46, 6, 1, 'rgba(20,10,10,0.3)');
  rect(ctx, 7, 18, 2, 27, GOLD_DK); rect(ctx, 7, 18, 1, 27, GOLD);
  rect(ctx, 4, 43, 8, 3, GOLD_DK); rect(ctx, 3, 45, 10, 2, '#8a6414');
  rect(ctx, 5, 1, 6, 2, GOLD);
  ellipse(ctx, 7.5, 9, 6, 7, '#c9302a'); ellipse(ctx, 7.5, 9, 4, 6, '#ee5540'); ellipse(ctx, 7.5, 9, 1, 4, '#ffd27a');
  rect(ctx, 2, 9, 12, 1, GOLD); rect(ctx, 4, 16, 8, 2, GOLD);
  rect(ctx, 7, 18, 2, 3, '#e8536b');
  return outline(canvas, DARK);
}

/** A carved chair for the Empress Dowager. */
function drawChair() {
  const { canvas, ctx } = sprite(24, 32);
  ellipse(ctx, 11.5, 30, 10, 1, 'rgba(20,10,10,0.3)');
  rect(ctx, 3, 4, 18, 20, '#5a2a20'); rect(ctx, 5, 6, 14, 16, '#7a3a28'); rect(ctx, 3, 4, 18, 2, GOLD);
  disc(ctx, 11.5, 12, 3, GOLD); disc(ctx, 11.5, 12, 1, RED);
  rect(ctx, 1, 16, 4, 10, '#5a2a20'); rect(ctx, 19, 16, 4, 10, '#5a2a20');
  rect(ctx, 4, 20, 16, 5, '#a8304a'); rect(ctx, 4, 20, 16, 1, '#d0607e');
  rect(ctx, 4, 25, 16, 3, '#5a2a20'); rect(ctx, 4, 27, 2, 4, '#4a2018'); rect(ctx, 18, 27, 2, 4, '#4a2018');
  return outline(canvas, DARK);
}

/** Gold-and-red silk cushion for kneeling / seated musicians. */
function drawSilkCushion() {
  const { canvas, ctx } = sprite(16, 10);
  ellipse(ctx, 7.5, 8, 7, 1, 'rgba(20,10,10,0.2)');
  rect(ctx, 1, 2, 14, 6, '#c83a34'); rect(ctx, 1, 2, 14, 1, '#e8605a'); px(ctx, 1, 2, GOLD); px(ctx, 14, 2, GOLD); px(ctx, 1, 7, GOLD); px(ctx, 14, 7, GOLD);
  rect(ctx, 6, 4, 4, 2, GOLD);
  return outline(canvas, DARK);
}

/** Hanging banner (taller than the old one, fits the hall's back wall). */
function drawWallBanner() {
  const { canvas, ctx } = sprite(16, 40);
  rect(ctx, 0, 0, 16, 3, '#5a3a2a'); rect(ctx, 0, 0, 16, 1, '#7a5238');
  rect(ctx, 3, 3, 10, 30, RED); rect(ctx, 3, 3, 10, 2, RED_HI); rect(ctx, 3, 3, 1, 30, RED_DK); rect(ctx, 12, 3, 1, 30, RED_DK);
  rect(ctx, 3, 33, 10, 2, GOLD); rect(ctx, 4, 35, 2, 3, GOLD); rect(ctx, 10, 35, 2, 3, GOLD); rect(ctx, 7, 35, 2, 4, GOLD);
  disc(ctx, 7.5, 17, 3, GOLD); disc(ctx, 7.5, 17, 1, GOLD_HI);
  rect(ctx, 5, 9, 6, 1, GOLD); rect(ctx, 5, 25, 6, 1, GOLD);
  return outline(canvas, DARK);
}

export function buildPalaceSprites() {
  return {
    p_throne: drawThrone(), p_screen: drawScreen(), p_ding: drawDing(), p_crane: drawCrane(),
    p_pillar: drawDragonPillar(), p_zither: drawZither(), p_drum: drawDrum(), p_banquet: drawBanquet(),
    p_vase: drawVase(), p_lantern: drawPalaceLantern(), p_chair: drawChair(), p_cushion: drawSilkCushion(),
    p_banner: drawWallBanner(),
  };
}

/** The hall floor: "golden brick" tiles, the red carpet, the audience carpet, the dais and the back wall. */
export function bakePalaceGround(map) {
  const canvas = makeCanvas(map.W * TILE, map.H * TILE);
  const ctx = canvas.getContext('2d');
  const at = (x, y) => (x >= 0 && y >= 0 && x < map.W && y < map.H ? map.ground[y * map.W + x] : -1);
  for (let ty = 0; ty < map.H; ty++) {
    for (let tx = 0; tx < map.W; tx++) {
      const x = tx * TILE, y = ty * TILE, k = at(tx, ty);
      if (k === PFLOOR.WALL) {
        rect(ctx, x, y, TILE, TILE, '#7a2420');
        if (ty === 0) { rect(ctx, x, y, TILE, 5, '#3a2018'); rect(ctx, x, y + 5, TILE, 2, GOLD); }
        // lattice window panels between the banners
        if (ty === 1 && tx % 5 === 4) { rect(ctx, x - 6, y + 1, 28, 22, '#3a1c16'); rect(ctx, x - 4, y + 3, 24, 18, '#e8c890'); for (let i = 0; i < 24; i += 4) rect(ctx, x - 4 + i, y + 3, 1, 18, '#3a1c16'); for (let j = 0; j < 18; j += 4) rect(ctx, x - 4, y + 3 + j, 24, 1, '#3a1c16'); }
        if (ty === 2) { rect(ctx, x, y + 10, TILE, 6, '#4a1a16'); rect(ctx, x, y + 10, TILE, 1, GOLD); }
      } else if (k === PFLOOR.SIDEWALL) {
        rect(ctx, x, y, TILE, TILE, '#5a1c18'); rect(ctx, x + (tx === 0 ? 12 : 0), y, 4, TILE, '#3a1410');
      } else if (k === PFLOOR.DAIS) {
        rect(ctx, x, y, TILE, TILE, '#c8b888'); rect(ctx, x, y, TILE, 1, '#e8dcb0');
        rect(ctx, x + 7, y, 1, TILE, '#b0a070'); rect(ctx, x, y + 7, TILE, 1, '#b0a070');
        if (at(tx - 1, ty) !== PFLOOR.DAIS && at(tx - 1, ty) !== PFLOOR.DAIS_FRONT) rect(ctx, x, y, 2, TILE, GOLD);
        if (at(tx + 1, ty) !== PFLOOR.DAIS && at(tx + 1, ty) !== PFLOOR.DAIS_FRONT) rect(ctx, x + TILE - 2, y, 2, TILE, GOLD);
      } else if (k === PFLOOR.DAIS_FRONT) { // carved front face of the platform
        rect(ctx, x, y, TILE, TILE, '#a89868'); rect(ctx, x, y, TILE, 2, GOLD); rect(ctx, x, y + 14, TILE, 2, '#6a5a38');
        rect(ctx, x + 3, y + 5, 10, 6, '#8a7a50'); rect(ctx, x + 5, y + 7, 6, 2, '#c83a34');
      } else if (k === PFLOOR.STEPS) {
        for (let i = 0; i < 4; i++) { rect(ctx, x, y + i * 4, TILE, 4, i % 2 ? '#d8ccaa' : '#ece2c4'); rect(ctx, x, y + i * 4, TILE, 1, '#fff6dc'); }
        if (at(tx - 1, ty) !== PFLOOR.STEPS) rect(ctx, x, y, 2, TILE, GOLD);
        if (at(tx + 1, ty) !== PFLOOR.STEPS) rect(ctx, x + TILE - 2, y, 2, TILE, GOLD);
      } else if (k === PFLOOR.RUG || k === PFLOOR.AUDIENCE) {
        const aud = k === PFLOOR.AUDIENCE;
        rect(ctx, x, y, TILE, TILE, aud ? '#7a1f2a' : '#9a2420');
        if ((tx + ty) % 2 === 0) { rect(ctx, x + 6, y + 6, 4, 4, aud ? '#a8384a' : '#c03a30'); px(ctx, x + 7, y + 7, GOLD); }
        const same = (k2) => k2 === k;
        if (!same(at(tx - 1, ty))) { rect(ctx, x, y, 2, TILE, GOLD); rect(ctx, x + 2, y, 1, TILE, GOLD_DK); }
        if (!same(at(tx + 1, ty))) { rect(ctx, x + TILE - 2, y, 2, TILE, GOLD); rect(ctx, x + TILE - 3, y, 1, TILE, GOLD_DK); }
        if (aud && !same(at(tx, ty - 1))) rect(ctx, x, y, TILE, 2, GOLD);
        if (aud && !same(at(tx, ty + 1))) rect(ctx, x, y + TILE - 2, TILE, 2, GOLD);
      } else { // golden-brick floor
        rect(ctx, x, y, TILE, TILE, (tx + ty) % 2 ? '#5e4c3a' : '#584636');
        rect(ctx, x, y, TILE, 1, 'rgba(255,240,200,0.08)'); rect(ctx, x, y, 1, TILE, 'rgba(255,240,200,0.05)');
        rect(ctx, x, y + TILE - 1, TILE, 1, 'rgba(0,0,0,0.18)');
        if ((tx * 7 + ty * 3) % 11 === 0) rect(ctx, x + 4, y + 5, 5, 1, 'rgba(255,240,200,0.12)'); // polished glint
      }
    }
  }
  return canvas;
}

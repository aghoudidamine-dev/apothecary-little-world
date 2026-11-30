// Procedural "together" art: the standing hug, the cuddle in bed and the dance-hold.
// Each picture is composed from the raw (un-outlined) bodies of the two outfits being
// worn, their own arms drawn as real sleeves wrapped round each other, and then outlined
// ONCE so it reads as one embrace rather than two stickers pasted on top of each other.
// Maomao is always on the left, Jinshi on the right.
import { makeCanvas, rect, outline } from './canvas.js';
import { CHARACTER_SPECS, drawBody } from './characters.js';

const SKIN = '#f6d3b3';

/** One un-outlined 16x28 figure (2px headroom), facing 'left' | 'right' | 'down' | 'up'. */
function figure(key, dir, frame = 0, opts = {}) {
  const spec = CHARACTER_SPECS[key];
  const body = makeCanvas(16, 28);
  const b = body.getContext('2d');
  b.translate(0, 2);
  drawBody(b, spec, dir === 'right' ? 'left' : dir, frame, opts);
  b.setTransform(1, 0, 0, 1, 0, 0);
  if (dir !== 'right') return body;
  const flip = makeCanvas(16, 28);
  const f = flip.getContext('2d');
  f.translate(16, 0); f.scale(-1, 1); f.drawImage(body, 0, 0);
  return flip;
}

/**
 * A wide sleeve from (x0,y0) to (x1,y1): 3px thick, lit on top, shaded underneath,
 * with a cuff and a 2x2 hand at the end.
 */
function sleeve(ctx, spec, x0, y0, x1, y1, hand = true) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / n), y = Math.round(y0 + ((y1 - y0) * i) / n);
    const end = hand && i >= n - 1;
    if (end) { rect(ctx, x, y, 2, 2, SKIN); continue; }
    if (x0 === x1) { rect(ctx, x - 1, y, 1, 1, spec.robeLight); rect(ctx, x, y, 1, 1, spec.robe); rect(ctx, x + 1, y, 1, 1, spec.robeDark); continue; }
    rect(ctx, x, y - 1, 1, 1, spec.robeLight);
    rect(ctx, x, y, 1, 1, spec.robe);
    rect(ctx, x, y + 1, 1, 1, spec.robeDark);
    if (hand && i === n - 2) rect(ctx, x, y - 1, 1, 3, spec.trim); // cuff
  }
}

/**
 * Standing embrace as a 2-frame strip (frame 1 = a little squeeze).
 * Seen the way a top-down camera sees it: Maomao in front with her back to us, Jinshi just
 * behind her facing us (so he's drawn a few pixels higher) with his chin resting on top of
 * her head, eyes closed, both his arms wrapped round her back; her arms reach round his waist.
 */
export const HUG_W = 22, HUG_H = 42, HUG_FEET = 40;
export function makeHugPair(keyL, keyR) {
  const sheet = makeCanvas(HUG_W * 2, HUG_H);
  const sctx = sheet.getContext('2d');
  const sR = CHARACTER_SPECS[keyR];
  for (let f = 0; f < 2; f++) {
    const c = makeCanvas(HUG_W, HUG_H);
    const ctx = c.getContext('2d');
    const sq = f; // squeeze: his head dips 1px, his arms pull 1px tighter
    const jx = 3, jy = sq;     // Jinshi, just behind her, facing the camera
    const mx = 3, my = 14;     // Maomao, in front, her back to the camera
    ctx.drawImage(figure(keyR, 'down', 0, { arms: false, eyes: 'closed', blush: true }), jx, jy);
    ctx.drawImage(figure(keyL, 'up', 0, { arms: false }), mx, my);
    // his arms: down past her head, then wrapped across the middle of her back
    for (const side of [-1, 1]) {
      const sx = side < 0 ? jx + 1 : jx + 13;
      sleeve(ctx, sR, sx + 1, jy + 14, sx + 1, my + 13 + sq, false);
      sleeve(ctx, sR, sx + 1, my + 13 + sq, side < 0 ? mx + 7 : mx + 8, my + 16 - sq);
    }
    outline(c);
    sctx.drawImage(c, f * HUG_W, 0);
  }
  return sheet;
}

/**
 * Cuddling in bed: both heads on the pillows turned toward each other, eyes closed, the
 * quilt pulled up to their shoulders and Jinshi's arm draped over Maomao on top of it.
 * Drawn to sit exactly on the bed sprite (the quilt colours match it).
 */
export const BED_HUG_W = 40, BED_HUG_H = 22;
export function makeBedHug(keyL, keyR) {
  const canvas = makeCanvas(BED_HUG_W, BED_HUG_H);
  const ctx = canvas.getContext('2d');
  const heads = makeCanvas(BED_HUG_W, BED_HUG_H);
  const h = heads.getContext('2d');
  const crop = (cv) => { const o = makeCanvas(16, 16); o.getContext('2d').drawImage(cv, 0, 0, 16, 16, 0, 0, 16, 16); return o; };
  h.drawImage(crop(figure(keyR, 'left', 0, { arms: false, eyes: 'closed', blush: true })), 17, 0);
  h.drawImage(crop(figure(keyL, 'right', 0, { arms: false, eyes: 'closed', blush: true })), 7, 2);
  outline(heads);
  ctx.drawImage(heads, 0, 0);
  // the quilt, folded back at the top, same colours as the bed
  rect(ctx, 0, 12, BED_HUG_W, 3, '#f2e3c8'); rect(ctx, 0, 12, BED_HUG_W, 1, '#fff6e4');
  rect(ctx, 0, 15, BED_HUG_W, 7, '#c4566f');
  // his arm over her, on top of the quilt
  const arm = makeCanvas(BED_HUG_W, BED_HUG_H);
  sleeve(arm.getContext('2d'), CHARACTER_SPECS[keyR], 27, 15, 11, 16);
  outline(arm);
  ctx.drawImage(arm, 0, 0);
  return canvas;
}

/**
 * The dance hold, as a 4-frame strip:
 *  0 = facing each other, his hand at her waist, their other hands joined up high
 *  1 = same, stepping (walk frame)
 *  2 = she twirls under his raised arm (facing the camera)
 *  3 = a little dip: she leans back, he leans in
 */
export const DANCE_W = 34, DANCE_H = 32, DANCE_FEET = 30;
export function makeDancePair(keyL, keyR) {
  const sheet = makeCanvas(DANCE_W * 4, DANCE_H);
  const sctx = sheet.getContext('2d');
  const sL = CHARACTER_SPECS[keyL], sR = CHARACTER_SPECS[keyR];
  const frames = [
    { m: ['right', 0, 4, 4], j: ['left', 0, 13, 1] },
    { m: ['right', 1, 4, 4], j: ['left', 3, 13, 1] },
    { m: ['down', 0, 4, 4], j: ['left', 0, 14, 1], twirl: true },
    { m: ['right', 0, 3, 5], j: ['left', 0, 12, 2], dip: true },
  ];
  frames.forEach((fr, i) => {
    const c = makeCanvas(DANCE_W, DANCE_H);
    const ctx = c.getContext('2d');
    const [mdir, mf, mx, my] = fr.m, [jdir, jf, jx, jy] = fr.j;
    ctx.drawImage(figure(keyR, jdir, jf, { arms: false, eyes: 'happy', blush: true }), jx, jy);
    ctx.drawImage(figure(keyL, mdir, mf, { arms: false, eyes: 'happy', blush: true }), mx, my);
    if (fr.twirl) {
      // his arm raised high over her head, her hand reaching up to his
      sleeve(ctx, sR, jx + 6, jy + 13, jx + 1, jy + 3);
      sleeve(ctx, sL, mx + 11, my + 13, jx + 1, jy + 4);
      sleeve(ctx, sL, mx + 4, my + 13, mx + 2, my + 17);
    } else {
      // his hand at her waist, her hand on his shoulder, the other hands joined up and out
      sleeve(ctx, sL, mx + 9, my + 14, jx + 7, jy + 15);   // her hand on his arm
      sleeve(ctx, sR, jx + 7, jy + 17, mx + 6, my + 17);   // his hand at her waist
    }
    outline(c);
    sctx.drawImage(c, i * DANCE_W, 0);
  });
  return sheet;
}

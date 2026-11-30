// Small animals and ambient bits, drawn in code: Maomao the calico cat (the medical office's
// official rat-catcher), a mouse for her to chase, butterflies, birds, koi, ducks, falling
// petals and chimney smoke.
import { makeCanvas, rect, px, ellipse, outline } from './canvas.js';

const W = '#f8f4ec', W2 = '#ddd6c8', OR = '#e8913a', OR2 = '#c47028', BK = '#2c2420', PINK = '#f2a0a8', EYE = '#3a6a3a';
const LINE = [43, 30, 46];

function frame(w, h, draw) {
  const c = makeCanvas(w, h);
  draw(c.getContext('2d'));
  return outline(c, LINE);
}

/** Cat, side view facing left. step: 0..3 walk cycle; tail: 0..2 */
function catSide(ctx, step, { tail = 0, low = 0, pounce = false } = {}) {
  const y = 1 + low;
  // tail (behind)
  const tails = [[[14, 6 + y], [15, 5 + y], [15, 4 + y], [15, 3 + y]], [[14, 6 + y], [15, 6 + y], [16, 5 + y], [16, 4 + y]], [[14, 6 + y], [15, 5 + y], [16, 5 + y], [17, 4 + y]]];
  tails[tail].forEach(([x, yy], i) => px(ctx, x, yy, i >= 2 ? BK : OR));
  // legs
  const legs = pounce ? [[3, 1], [5, 0], [11, 0], [13, 1]] : [[[5, 0], [7, 0], [10, 0], [12, 0]], [[4, 0], [7, -1], [11, -1], [12, 0]], [[5, 0], [7, 0], [10, 0], [12, 0]], [[6, -1], [7, 0], [10, 0], [13, -1]]][step];
  legs.forEach(([x, up]) => { rect(ctx, x, 8 + y + up, 1, 2 - up, W); });
  // body
  ellipse(ctx, 9.5, 6 + y, 4, 2, W);
  rect(ctx, 8, 4 + y, 4, 2, OR); px(ctx, 12, 5 + y, OR); rect(ctx, 11, 6 + y, 2, 1, BK); px(ctx, 13, 6 + y, BK);
  rect(ctx, 7, 8 + y, 5, 1, W2);
  // head
  rect(ctx, 2, 3 + y, 5, 4, W); rect(ctx, 3, 2 + y, 3, 1, W);
  rect(ctx, 4, 2 + y, 3, 2, OR); px(ctx, 5, 4 + y, OR);
  px(ctx, 2, 1 + y, W); px(ctx, 2, 2 + y, W); px(ctx, 5, 1 + y, BK); px(ctx, 6, 1 + y, BK); // ears
  px(ctx, 3, 4 + y, EYE);
  px(ctx, 1, 5 + y, PINK);
  px(ctx, 2, 6 + y, W2);
}

/** Cat sitting, facing the camera, tail curled round. tailFlick 0/1, eyes 'open'|'closed' */
function catSit(ctx, { flick = 0, eyes = 'open', lick = false } = {}) {
  // tail
  if (flick) { px(ctx, 12, 9, OR); px(ctx, 13, 8, OR); px(ctx, 13, 7, BK); } else { rect(ctx, 9, 12, 4, 1, OR); px(ctx, 13, 11, BK); }
  // body
  ellipse(ctx, 7.5, 9, 4, 3, W);
  rect(ctx, 8, 7, 3, 3, OR); rect(ctx, 4, 9, 2, 2, BK);
  rect(ctx, 5, 12, 2, 1, W2); rect(ctx, 9, 12, 2, 1, W2); // paws
  // head
  rect(ctx, 4, 2, 8, 5, W); rect(ctx, 5, 1, 6, 1, W);
  rect(ctx, 8, 1, 3, 3, OR); rect(ctx, 4, 2, 2, 2, BK);
  px(ctx, 4, 0, BK); px(ctx, 5, 1, BK); px(ctx, 11, 0, OR); px(ctx, 10, 1, OR); // ears
  if (eyes === 'open') { px(ctx, 6, 4, EYE); px(ctx, 9, 4, EYE); } else { px(ctx, 6, 4, BK); px(ctx, 9, 4, BK); }
  px(ctx, 7, 5, PINK); px(ctx, 8, 5, PINK);
  if (lick) { rect(ctx, 9, 7, 2, 2, W); px(ctx, 8, 6, PINK); }
}

/** Cat curled up asleep; breath 0/1 */
function catSleep(ctx, breath) {
  ellipse(ctx, 7.5, 8, 6, 2 + breath, W);
  rect(ctx, 6, 6 - breath, 5, 2, OR); rect(ctx, 11, 7, 2, 2, BK);
  rect(ctx, 1, 9, 13, 1, OR); px(ctx, 14, 9, BK); // tail wrapped round
  rect(ctx, 2, 6, 4, 3, W); px(ctx, 2, 5, W); px(ctx, 5, 5, BK); // tucked head + ears
  px(ctx, 3, 7, BK); px(ctx, 4, 7, BK); // closed eye
}

/** Frames, in order, for the 'cat' texture (all 20x14). */
export const CAT_FRAMES = { walk: [0, 1, 2, 3], sit: 4, sitFlick: 5, blink: 6, groom: 7, sleep: [8, 9], pounce: 10, crouch: 11 };
export function makeCatSheet() {
  const fw = 20, fh = 14;
  const frames = [
    ...[0, 1, 2, 3].map((s) => frame(fw, fh, (c) => catSide(c, s, { tail: s % 3 }))),
    frame(fw, fh, (c) => { c.translate(2, 1); catSit(c); }),
    frame(fw, fh, (c) => { c.translate(2, 1); catSit(c, { flick: 1 }); }),
    frame(fw, fh, (c) => { c.translate(2, 1); catSit(c, { eyes: 'closed' }); }),
    frame(fw, fh, (c) => { c.translate(2, 1); catSit(c, { eyes: 'closed', lick: true }); }),
    frame(fw, fh, (c) => { c.translate(2, 2); catSleep(c, 0); }),
    frame(fw, fh, (c) => { c.translate(2, 2); catSleep(c, 1); }),
    frame(fw, fh, (c) => catSide(c, 0, { tail: 2, pounce: true })),
    frame(fw, fh, (c) => catSide(c, 0, { tail: 1, low: 1 })),
  ];
  const sheet = makeCanvas(fw * frames.length, fh);
  frames.forEach((f, i) => sheet.getContext('2d').drawImage(f, i * fw, 0));
  return { sheet, fw, fh, count: frames.length };
}

export function makeMouseSheet() {
  const sheet = makeCanvas(16, 6);
  [0, 1].forEach((f) => {
    const c = makeCanvas(8, 6);
    const ctx = c.getContext('2d');
    ellipse(ctx, 4, 3, 2, 1, '#8a8088'); px(ctx, 2, 2, '#8a8088'); px(ctx, 1, 3, '#f2a0a8'); px(ctx, 2, 1, '#c8a0a8');
    rect(ctx, 6, 3 + f, 2, 1, '#c8a0a8');
    px(ctx, 3, 5 - f, '#8a8088'); px(ctx, 5, 4 + f, '#8a8088');
    sheet.getContext('2d').drawImage(outline(c, LINE), f * 8, 0);
  });
  return sheet;
}

export function makeButterflySheet(color, edge) {
  const sheet = makeCanvas(14, 6);
  const ctx = sheet.getContext('2d');
  // open wings
  rect(ctx, 0, 0, 3, 2, color); rect(ctx, 4, 0, 3, 2, color); px(ctx, 1, 2, edge); px(ctx, 5, 2, edge); px(ctx, 3, 1, '#3a2a2a'); px(ctx, 3, 2, '#3a2a2a');
  px(ctx, 0, 0, edge); px(ctx, 6, 0, edge);
  // closed wings
  rect(ctx, 9, 0, 3, 3, color); px(ctx, 10, 3, '#3a2a2a'); px(ctx, 9, 0, edge);
  return sheet;
}

export function makeBirdSheet() {
  const sheet = makeCanvas(18, 6);
  const ctx = sheet.getContext('2d');
  const c = '#4a4050';
  // wings up
  px(ctx, 0, 0, c); px(ctx, 1, 1, c); px(ctx, 2, 2, c); rect(ctx, 3, 2, 3, 1, c); px(ctx, 6, 2, c); px(ctx, 7, 1, c); px(ctx, 8, 0, c);
  // wings down
  rect(ctx, 9, 2, 9, 1, c); px(ctx, 10, 3, c); px(ctx, 16, 3, c); px(ctx, 13, 1, c);
  return sheet;
}

export function makeKoi(color) {
  const c = makeCanvas(9, 4);
  const ctx = c.getContext('2d');
  ellipse(ctx, 4, 2, 3, 1, color); px(ctx, 8, 1, color); px(ctx, 8, 3, color); px(ctx, 2, 1, '#ffffff');
  return c;
}

export function makeDuck() {
  const c = makeCanvas(12, 9);
  const ctx = c.getContext('2d');
  ellipse(ctx, 6, 6, 4, 2, '#f6f2e6'); rect(ctx, 8, 4, 2, 1, '#ece6d4');
  rect(ctx, 2, 2, 3, 3, '#f6f2e6'); px(ctx, 2, 3, '#2a2a2a'); rect(ctx, 0, 3, 2, 1, '#f0a030');
  rect(ctx, 3, 8, 7, 1, '#8ccaef');
  return outline(c, LINE);
}

export function makePetal() {
  const c = makeCanvas(3, 2);
  const ctx = c.getContext('2d');
  rect(ctx, 0, 0, 2, 1, '#ffc6d8'); px(ctx, 1, 1, '#f4a0bc'); px(ctx, 2, 0, '#ffe6ee');
  return c;
}

export function makePuff() {
  const c = makeCanvas(6, 6);
  ellipse(c.getContext('2d'), 3, 3, 2, 2, 'rgba(240,236,230,0.7)');
  return c;
}

export function makeSteam() {
  const c = makeCanvas(4, 4);
  ellipse(c.getContext('2d'), 2, 2, 1, 1, 'rgba(255,255,255,0.6)');
  return c;
}

export function makeBubble() {
  const c = makeCanvas(3, 3);
  const ctx = c.getContext('2d');
  rect(ctx, 0, 1, 3, 1, '#9fe07a'); rect(ctx, 1, 0, 1, 3, '#9fe07a'); px(ctx, 1, 1, '#e8ffd0');
  return c;
}

// The living-room TV: a tiny live game of badminton between chibi Maomao and chibi Jinshi,
// drawn into a 36x18 canvas texture over the TV sprite. The match is worked out from the
// wall clock, so both players watching online see the same rally and the same score.
import { rect, px } from '../art/canvas.js';

const W = 36, H = 18;
const HIT_MS = 800;            // time for the shuttle to cross the net
const SKY = ['#8fd0f0', '#a8dcf4', '#c4e8f8'];
const MAO = { hair: '#1e4f55', body: '#4f9a62', bow: '#5b8fe0' };
const JIN = { hair: '#2b2350', body: '#6f63b4', bow: '#f2d16a' };
const DIGITS = ['111101101101111', '010110010010111', '111001111100111', '111001111001111', '101101111001001', '111100111001111', '111100111101111', '111001001001001', '111101111101111', '111101111001111'];

const hash = (n) => { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return x >>> 0; };
const rallyLen = (k) => 3 + (hash(k) % 6);           // hits in rally k
const winner = (k) => hash(k * 7 + 3) % 2;           // 0 = Maomao, 1 = Jinshi

/**
 * Work out, for wall-clock ms `t`, the rally, the hit within it and the score. Every rally
 * gets a 10-hit slot: `len` hits in play, then the rest of the slot is the point being won.
 * A game is 9 rallies, then the score resets.
 */
function matchAt(t) {
  const n = Math.floor(t / HIT_MS);
  const rally = Math.floor(n / 10), hit = n % 10;
  const g = Math.floor(rally / 9);
  const score = [0, 0];
  for (let k = g * 9; k < rally; k++) score[winner(k)]++;
  return { rally, hit, len: rallyLen(rally), score, frac: (t % HIT_MS) / HIT_MS };
}

function chibi(ctx, x, y, c, jump, facing) {
  rect(ctx, x, y - 6 - jump, 3, 2, c.hair); px(ctx, facing > 0 ? x : x + 2, y - 7 - jump, c.bow);
  rect(ctx, x, y - 4 - jump, 3, 1, '#f6d3b3');
  rect(ctx, x, y - 3 - jump, 3, 2, c.body);
  rect(ctx, x, y - 1 - jump, 1, 1, '#2a2020'); rect(ctx, x + 2, y - 1 - jump, 1, 1, '#2a2020');
  px(ctx, facing > 0 ? x + 3 : x - 1, y - 4 - jump, '#c8b06a'); // racket
}

function digit(ctx, n, x, y, color) {
  const g = DIGITS[n % 10];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if (g[r * 3 + c] === '1') px(ctx, x + c, y + r, color);
}

export class TvScreen {
  constructor(scene, rectSpec) {
    this.scene = scene;
    this.tex = scene.textures.createCanvas('tv_screen_' + Math.random().toString(36).slice(2), W, H);
    this.img = scene.add.image(rectSpec.x, rectSpec.y, this.tex.key).setOrigin(0, 0).setDepth(rectSpec.depth ?? 60);
    this.on = false;
    this.last = 0;
    this.drawOff();
  }

  setOn(on) {
    if (on === this.on) return;
    this.on = on;
    if (!on) this.drawOff();
  }

  drawOff() {
    const ctx = this.tex.getContext();
    rect(ctx, 0, 0, W, H, '#14121a');
    rect(ctx, 3, 2, 8, 1, '#2a2834'); rect(ctx, 3, 3, 4, 1, '#2a2834'); // glare
    this.tex.refresh();
  }

  update(now = Date.now()) {
    if (!this.on || now - this.last < 66) return;
    this.last = now;
    const ctx = this.tex.getContext();
    const m = matchAt(now);
    // court
    rect(ctx, 0, 0, W, 6, SKY[0]); rect(ctx, 0, 6, W, 3, SKY[1]); rect(ctx, 0, 9, W, 2, SKY[2]);
    rect(ctx, 0, 11, W, 7, '#5fae4d'); rect(ctx, 0, 11, W, 1, '#8ccb6c'); rect(ctx, 2, 15, W - 4, 1, '#e8f0d8');
    px(ctx, 6, 3, '#ffffff'); rect(ctx, 5, 4, 4, 1, '#ffffff'); rect(ctx, 26, 2, 3, 1, '#ffffff'); rect(ctx, 25, 3, 5, 1, '#ffffff');
    rect(ctx, 17, 8, 2, 8, '#f0f0f0'); rect(ctx, 17, 8, 2, 1, '#c8c8c8'); for (let y = 9; y < 15; y += 2) px(ctx, 17, y, '#9a9a9a');
    // score
    digit(ctx, m.score[0], 11, 1, '#1e4f55'); digit(ctx, m.score[1], 22, 1, '#2b2350');
    const inPlay = m.hit < m.len;
    // who has the shuttle: rallies alternate who serves; hit i goes from side (serve + i) % 2
    const serve = m.rally % 2;
    const side = (serve + m.hit) % 2;      // 0 = Maomao (left) hits now, 1 = Jinshi
    const f = m.frac;
    const mx = 6 + Math.round(Math.sin(now / 900) * 2), jx = 27 + Math.round(Math.cos(now / 1000) * 2);
    let sx, sy;
    if (inPlay) {
      const from = side === 0 ? mx + 3 : jx - 1, to = side === 0 ? jx - 1 : mx + 3;
      sx = Math.round(from + (to - from) * f);
      sy = Math.round(10 - Math.sin(Math.PI * f) * 8);
    }
    const jumpM = inPlay && side === 0 && f < 0.2 ? 1 : 0, jumpJ = inPlay && side === 1 && f < 0.2 ? 1 : 0;
    chibi(ctx, mx, 16, MAO, jumpM, 1);
    chibi(ctx, jx, 16, JIN, jumpJ, -1);
    if (inPlay) { px(ctx, sx, sy, '#ffffff'); px(ctx, sx + (side === 0 ? -1 : 1), sy, '#d0d0d0'); }
    else { // the point: winner hops, a little star
      const w = winner(m.rally);
      const x = w === 0 ? mx + 1 : jx + 1;
      if (Math.floor(now / 200) % 2) { px(ctx, x, 6, '#ffd54a'); px(ctx, x - 1, 7, '#ffd54a'); px(ctx, x + 1, 7, '#ffd54a'); px(ctx, x, 8, '#ffd54a'); }
    }
    // scanlines
    for (let y = 1; y < H; y += 2) rect(ctx, 0, y, W, 1, 'rgba(0,0,0,0.08)');
    this.tex.refresh();
    if (inPlay && m.hit !== this.lastHit) { this.lastHit = m.hit; if (this.onHit) this.onHit(); }
  }

  destroy() { this.img.destroy(); this.tex.destroy(); }
}

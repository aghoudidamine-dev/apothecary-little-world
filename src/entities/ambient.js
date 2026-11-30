// Ambient life: butterflies, birds, koi and ducks, falling cherry petals, chimney smoke,
// steam, and Maomao the cat with her mouse. All local and purely decorative.
import { makeCatSheet, CAT_FRAMES, makeMouseSheet, makeButterflySheet, makeBirdSheet, makeKoi, makeDuck, makePetal, makePuff, makeSteam, makeBubble } from '../art/critters.js';
import { isBlockedBox } from '../world/collision.js';
import { audio } from '../audio/audio.js';

const rnd = (a, b) => a + Math.random() * (b - a);

export function ensureCritterTextures(scene) {
  const T = scene.textures;
  const strip = (key, canvas, fw, fh) => {
    if (T.exists(key)) return;
    const t = T.addCanvas(key, canvas);
    for (let i = 0; i * fw < canvas.width; i++) t.add(i, 0, i * fw, 0, fw, fh);
  };
  if (!T.exists('cat')) { const c = makeCatSheet(); strip('cat', c.sheet, c.fw, c.fh); }
  strip('mouse', makeMouseSheet(), 8, 6);
  strip('fly_y', makeButterflySheet('#ffd54a', '#e8913a'), 7, 6);
  strip('fly_w', makeButterflySheet('#ffffff', '#b8c8e8'), 7, 6);
  strip('fly_p', makeButterflySheet('#f8a8c8', '#c86890'), 7, 6);
  strip('bird', makeBirdSheet(), 9, 6);
  if (!T.exists('koi_o')) T.addCanvas('koi_o', makeKoi('#f08a3a'));
  if (!T.exists('koi_w')) T.addCanvas('koi_w', makeKoi('#f4ece0'));
  if (!T.exists('duck')) T.addCanvas('duck', makeDuck());
  if (!T.exists('petal')) T.addCanvas('petal', makePetal());
  if (!T.exists('puff')) T.addCanvas('puff', makePuff());
  if (!T.exists('steam')) T.addCanvas('steam', makeSteam());
  if (!T.exists('bubble')) T.addCanvas('bubble', makeBubble());
}

/** A butterfly fluttering around a home point. */
export function butterfly(scene, x, y, radius = 40) {
  const key = ['fly_y', 'fly_w', 'fly_p'][Math.floor(Math.random() * 3)];
  const s = scene.add.image(x, y, key, 0).setDepth(150000);
  const st = { a: Math.random() * 6, hx: x, hy: y, t: Math.random() * 100 };
  return { update(dt) {
    st.t += dt; st.a += rnd(-2, 2) * dt;
    s.x += Math.cos(st.a) * 18 * dt + (st.hx - s.x) * 0.15 * dt;
    s.y += Math.sin(st.a) * 12 * dt + (st.hy - s.y) * 0.15 * dt + Math.sin(st.t * 9) * 0.3;
    if (Math.hypot(s.x - st.hx, s.y - st.hy) > radius) st.a += Math.PI * dt * 2;
    s.setFrame(Math.floor(st.t * 8) % 2);
  } };
}

/** A small flock of birds crosses the sky now and then, with shadows on the ground. */
export function birds(scene, worldW, worldH) {
  let flock = [], next = rnd(3, 9);
  return { update(dt) {
    next -= dt;
    if (next <= 0 && !flock.length) {
      next = rnd(14, 26);
      const y0 = rnd(40, worldH - 80), dir = Math.random() < 0.5 ? 1 : -1, n = 3 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const b = scene.add.image(dir > 0 ? -20 - i * 14 : worldW + 20 + i * 14, y0 + (i % 2) * 8 - i * 3, 'bird', 0).setDepth(300000).setFlipX(dir < 0);
        const sh = scene.add.ellipse(b.x, b.y + 46, 6, 2, 0x1e1428, 0.18).setDepth(-5);
        flock.push({ b, sh, dir, t: i * 0.2 });
      }
    }
    for (const f of flock) {
      f.t += dt; f.b.x += f.dir * 70 * dt; f.b.y += Math.sin(f.t * 3) * 0.2; f.b.setFrame(Math.floor(f.t * 6) % 2);
      f.sh.setPosition(f.b.x, f.b.y + 46);
    }
    if (flock.length && flock.every((f) => f.b.x < -40 || f.b.x > worldW + 40)) { flock.forEach((f) => { f.b.destroy(); f.sh.destroy(); }); flock = []; }
  } };
}

/** Koi gliding under the pond surface; `inWater(x,y)` keeps them in. */
export function koi(scene, x, y, inWater) {
  const s = scene.add.image(x, y, Math.random() < 0.6 ? 'koi_o' : 'koi_w').setDepth(-9).setAlpha(0.85);
  const st = { a: Math.random() * 6, turn: 0 };
  return { update(dt) {
    st.turn -= dt; if (st.turn <= 0) { st.turn = rnd(1, 3); st.a += rnd(-1.5, 1.5); }
    const nx = s.x + Math.cos(st.a) * 10 * dt, ny = s.y + Math.sin(st.a) * 6 * dt;
    if (inWater(nx, ny) && inWater(nx + Math.cos(st.a) * 8, ny + Math.sin(st.a) * 5)) { s.x = nx; s.y = ny; } else st.a += Math.PI * 0.7;
    s.setFlipX(Math.cos(st.a) < 0 ? false : true);
  } };
}

export function duck(scene, x, y, inWater) {
  const s = scene.add.image(x, y, 'duck').setDepth(-8);
  const st = { a: Math.random() * 6, turn: 0, t: Math.random() * 9 };
  return { update(dt) {
    st.t += dt; st.turn -= dt; if (st.turn <= 0) { st.turn = rnd(2, 5); st.a += rnd(-2, 2); }
    const nx = s.x + Math.cos(st.a) * 6 * dt, ny = s.y + Math.sin(st.a) * 4 * dt;
    if (inWater(nx - 6, ny) && inWater(nx + 6, ny) && inWater(nx, ny + 4)) { s.x = nx; s.y = ny; } else st.a += Math.PI * 0.6;
    s.setFlipX(Math.cos(st.a) > 0);
    s.y += Math.sin(st.t * 2) * 0.03;
    s.setPosition(Math.round(s.x * 10) / 10, s.y);
  } };
}

/** Petals drifting down from a blossom tree's canopy. */
export function petals(scene, x, y) {
  let next = rnd(0, 1.5);
  return { update(dt) {
    next -= dt;
    if (next > 0) return;
    next = rnd(0.9, 2.2);
    const p = scene.add.image(x + rnd(-12, 12), y - rnd(20, 34), 'petal').setDepth(y + 40);
    scene.tweens.add({ targets: p, y: y + rnd(-2, 4), x: p.x + rnd(6, 20), angle: rnd(90, 300), duration: rnd(2600, 4200), ease: 'Sine.In',
      onComplete: () => scene.tweens.add({ targets: p, alpha: 0, duration: 800, onComplete: () => p.destroy() }) });
  } };
}

/** Rising puffs (chimney smoke, steam from a pot). */
export function smoke(scene, x, y, { tex = 'puff', every = [0.5, 1.1], rise = 22, depth = 250000, drift = 8 } = {}) {
  let next = 0;
  return { update(dt) {
    next -= dt;
    if (next > 0) return;
    next = rnd(every[0], every[1]);
    const p = scene.add.image(x + rnd(-1, 1), y, tex).setDepth(depth).setAlpha(0.8).setScale(0.7);
    scene.tweens.add({ targets: p, y: y - rise - rnd(0, 6), x: p.x + rnd(-2, drift), scale: 1.4, alpha: 0, duration: rnd(1600, 2400), ease: 'Sine.Out', onComplete: () => p.destroy() });
  } };
}

/**
 * Maomao the cat. Walks about the room, sits and flicks her tail, grooms, naps on her
 * cushion, comes over when you pet her (hearts + purr), and every so often a mouse dashes
 * out and she gives chase — she is, after all, the official rat-catcher.
 * opts: { bed:{x,y} (her cushion), mouseHoles:[{x,y}], label }
 */
export class Cat {
  constructor(scene, map, x, y, opts = {}) {
    this.scene = scene; this.map = map; this.opts = opts;
    this.sprite = scene.add.sprite(x, y, 'cat', CAT_FRAMES.sit).setOrigin(0.5, 1);
    this.shadow = scene.add.ellipse(x, y, 12, 3, 0x1e1428, 0.25);
    this.label = opts.label ? scene.add.image(x, y - 16, scene.getLabelTexture(opts.label)).setOrigin(0.5, 1).setDepth(100000).setVisible(false) : null;
    this.x = x; this.y = y;
    this.state = 'sit'; this.timer = 2; this.t = 0; this.face = -1;
    this.mouse = null; this.mouseTimer = rnd(18, 30);
  }

  get pos() { return { x: this.x, y: this.y }; }

  setPos(x, y) {
    this.x = x; this.y = y;
    this.sprite.setPosition(Math.round(x), Math.round(y)).setDepth(y).setFlipX(this.face > 0);
    this.shadow.setPosition(Math.round(x), Math.round(y) - 1).setDepth(y - 0.5);
    this.label?.setPosition(Math.round(x), Math.round(y) - 15);
  }

  /** You pet her: she sits, closes her eyes, purrs, hearts float up. */
  pet(me) {
    this.state = 'petted'; this.timer = 2.4;
    this.face = me.x > this.x ? 1 : -1;
    audio.sfx('purr');
    for (let i = 0; i < 3; i++) this.scene.time.delayedCall(i * 380, () => {
      const h = this.scene.add.image(this.x + rnd(-5, 5), this.y - 12, 'icon_heart').setScale(0.45).setDepth(210000);
      this.scene.tweens.add({ targets: h, y: h.y - 14, alpha: 0, duration: 900, onComplete: () => h.destroy() });
    });
  }

  walkable(x, y) { return !isBlockedBox(this.map, x, y); }

  pickSpot() {
    for (let i = 0; i < 12; i++) {
      const x = this.x + rnd(-70, 70), y = this.y + rnd(-45, 45);
      if (this.walkable(x, y)) return { x, y };
    }
    return null;
  }

  moveToward(t, speed, dt) {
    const dx = t.x - this.x, dy = t.y - this.y, d = Math.hypot(dx, dy);
    if (d < 2) return true;
    const step = Math.min(d, speed * dt);
    const nx = this.x + (dx / d) * step, ny = this.y + (dy / d) * step;
    if (!this.walkable(nx, ny)) return true;
    this.face = dx > 0 ? 1 : -1;
    this.setPos(nx, ny);
    return false;
  }

  spawnMouse() {
    const holes = this.opts.mouseHoles || [];
    if (!holes.length) return;
    const from = holes[Math.floor(Math.random() * holes.length)];
    const to = holes.filter((h) => h !== from)[0] || from;
    const m = this.scene.add.sprite(from.x, from.y, 'mouse', 0).setOrigin(0.5, 1);
    this.mouse = { s: m, to, t: 0 };
    this.state = 'crouch'; this.timer = 0.7;
    this.face = from.x > this.x ? 1 : -1;
  }

  update(dt, me) {
    this.t += dt;
    const F = CAT_FRAMES;
    const dMe = Math.hypot(me.x - this.x, me.y - this.y);
    this.label?.setVisible(dMe < 50);
    // the mouse
    if (this.mouse) {
      const m = this.mouse;
      m.t += dt;
      const dx = m.to.x - m.s.x, dy = m.to.y - m.s.y, d = Math.hypot(dx, dy);
      if (d > 2) { m.s.x += (dx / d) * 62 * dt; m.s.y += (dy / d) * 62 * dt; m.s.setFlipX(dx > 0); m.s.setFrame(Math.floor(m.t * 12) % 2).setDepth(m.s.y); }
      else { m.s.destroy(); this.mouse = null; this.state = 'sit'; this.timer = 2; this.scene.time.delayedCall(200, () => this.sprite?.scene && this.scene.add && this.mew()); }
    } else {
      this.mouseTimer -= dt;
      if (this.mouseTimer <= 0 && this.state !== 'sleep' && this.state !== 'petted') { this.mouseTimer = rnd(25, 45); this.spawnMouse(); }
    }

    this.timer -= dt;
    switch (this.state) {
      case 'sit': {
        const blink = this.t % 3.2 < 0.15, flick = Math.floor(this.t * 2) % 5 === 0;
        this.sprite.setFrame(blink ? F.blink : flick ? F.sitFlick : F.sit);
        if (this.timer <= 0) this.choose();
        break;
      }
      case 'groom':
        this.sprite.setFrame(Math.floor(this.t * 3) % 2 ? F.groom : F.blink);
        if (this.timer <= 0) this.choose();
        break;
      case 'sleep':
        this.sprite.setFrame(F.sleep[Math.floor(this.t * 1.2) % 2]);
        if (this.timer <= 0 || dMe < 18) { this.state = 'sit'; this.timer = 2; }
        if (Math.floor(this.t * 0.5) !== this.zt) { this.zt = Math.floor(this.t * 0.5); this.zzz(); }
        break;
      case 'walk':
      case 'tobed':
      case 'follow': {
        const target = this.state === 'follow' ? { x: me.x + (this.x < me.x ? -14 : 14), y: me.y + 2 } : this.target;
        this.sprite.setFrame(F.walk[Math.floor(this.t * 8) % 4]);
        const arrived = !target || this.moveToward(target, this.state === 'follow' ? 40 : 24, dt);
        if (this.state === 'follow' && this.timer <= 0) { this.state = 'sit'; this.timer = 3; }
        else if (arrived && this.state === 'tobed') { this.state = 'sleep'; this.timer = rnd(12, 22); }
        else if (arrived && this.state === 'walk') { this.state = Math.random() < 0.5 ? 'sit' : 'groom'; this.timer = rnd(2, 5); }
        else if (arrived && this.state === 'follow') this.sprite.setFrame(F.sit);
        break;
      }
      case 'crouch':
        this.sprite.setFrame(F.crouch);
        if (this.timer <= 0) this.state = 'chase';
        break;
      case 'chase':
        if (!this.mouse) { this.state = 'sit'; this.timer = 2; break; }
        this.sprite.setFrame(this.t % 0.6 < 0.2 ? F.pounce : F.walk[Math.floor(this.t * 14) % 4]);
        this.moveToward({ x: this.mouse.s.x, y: this.mouse.s.y }, 54, dt);
        break;
      case 'petted':
        this.sprite.setFrame(F.blink);
        if (this.timer <= 0) { this.state = 'follow'; this.timer = 6; }
        break;
      default: this.choose();
    }
    this.setPos(this.x, this.y);
  }

  choose() {
    const r = Math.random();
    if (r < 0.2 && this.opts.bed) { this.state = 'tobed'; this.target = this.opts.bed; return; }
    if (r < 0.35) { this.state = 'groom'; this.timer = rnd(2, 4); return; }
    const spot = this.pickSpot();
    if (spot) { this.state = 'walk'; this.target = spot; } else { this.state = 'sit'; this.timer = 2; }
  }

  mew() {
    audio.sfx('mew');
    const t = this.scene.add.text(this.x, this.y - 18, 'mew!', { fontFamily: 'Georgia, serif', fontSize: '8px', color: '#fff8e6', stroke: '#2b2238', strokeThickness: 2 }).setOrigin(0.5).setDepth(210000);
    this.scene.tweens.add({ targets: t, y: t.y - 8, alpha: 0, duration: 1200, onComplete: () => t.destroy() });
  }

  zzz() {
    const t = this.scene.add.text(this.x + 6, this.y - 10, 'z', { fontFamily: 'Georgia, serif', fontSize: '8px', color: '#fff8e6', stroke: '#2b2238', strokeThickness: 2 }).setOrigin(0.5).setDepth(210000);
    this.scene.tweens.add({ targets: t, y: t.y - 10, x: t.x + 4, alpha: 0, duration: 1600, onComplete: () => t.destroy() });
  }
}

export { rnd };

// Townsfolk and courtiers that live a little: they wander, walk patrol routes, stroll in
// pairs, sit, kneel, dance or play music, stop to chat with each other (speech bubbles,
// taking turns), and now and then say something to you as you pass. Purely local: each
// player sees their own (equally lively) crowd, so nothing here touches the network.
import { Character } from '../entities/Character.js';
import { moveWithCollision, isBlockedBox } from './collision.js';
import { TILE } from './mapData.js';

const TALK_DIST = 26;     // stop and wait for you when you are this close
const LABEL_DIST = 64;    // names only show when you are near
const CHAT_RANGE = 72;    // two NPCs must be this close to start a chat
const LINE_MS = 2600;     // how long each chat line stays up

const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/**
 * defs: [{ id, key, name, x, y, dir, behavior, ... }]
 *   behavior: 'idle' | 'wander' {radius} | 'patrol' {path:[[x,y],...]} | 'follow' {leader, dx, dy}
 *             | 'sit' {crop} | 'kneel' {bow} | 'dance' | 'play' (music notes) | 'sweep'
 *   lines: what they say when you talk to them (E). barks: what they mutter as you pass.
 *   carry: 'tray' | 'basket' | 'scroll' | 'broom' | 'pole' — a little prop in their hands.
 * chats: [{ a, b, lines: [[0|1, text], ...], every }]  — two NPCs having a conversation.
 */
export class NpcCrowd {
  constructor(scene, map, defs, chats = []) {
    this.scene = scene; this.map = map;
    this.npcs = defs.map((d) => this.make(d));
    this.byId = new Map(this.npcs.map((n) => [n.id, n]));
    this.chats = chats.map((c) => ({ ...c, next: performance.now() + rnd(1500, c.every ?? 14000), running: false }));
    this.talkingTo = null;
  }

  make(d) {
    const c = new Character(this.scene, d.key || d.id, d.x, d.y, d.name || null);
    c.setState(d.dir || 'down', false);
    const n = {
      ...d, char: c, home: { x: d.x, y: d.y }, target: null, wait: rnd(300, 2500), pathI: 0,
      speed: d.speed ?? 28, busy: 0, barkAt: 0, stuck: 0,
    };
    if (d.behavior === 'sit') c.setPose('sit', { dir: d.dir || 'down', crop: d.crop, depth: d.depth });
    if (d.behavior === 'kneel') c.setPose('kneel', { dir: d.dir || 'up' });
    if (d.carry) this.addProp(n, d.carry);
    if (c.label) c.label.setVisible(false);
    return n;
  }

  addProp(n, kind) {
    const sc = this.scene;
    const g = sc.add.graphics();
    if (kind === 'tray') { g.fillStyle(0x7a4a2c); g.fillRect(-6, 0, 12, 2); g.fillStyle(0xf2ece0); g.fillRect(-4, -3, 3, 3); g.fillRect(1, -2, 3, 2); g.fillStyle(0x5fae4d); g.fillRect(-3, -4, 1, 1); }
    else if (kind === 'basket') { g.fillStyle(0xc9a35a); g.fillRect(-4, 0, 8, 4); g.fillStyle(0xe6c880); g.fillRect(-4, 0, 8, 1); g.fillStyle(0xd9433b); g.fillRect(-3, -2, 3, 2); g.fillStyle(0x5fae4d); g.fillRect(0, -2, 3, 2); }
    else if (kind === 'scroll') { g.fillStyle(0xf2ece0); g.fillRect(-3, 0, 6, 3); g.fillStyle(0x8a5228); g.fillRect(-4, 0, 1, 3); g.fillRect(3, 0, 1, 3); }
    else if (kind === 'broom') { g.fillStyle(0x8a5a2a); g.fillRect(4, -10, 1, 14); g.fillStyle(0xd8b56a); g.fillRect(2, 3, 5, 4); }
    else if (kind === 'pole') { g.fillStyle(0x8a5a2a); g.fillRect(-12, -1, 24, 1); g.fillStyle(0xc9a35a); g.fillRect(-13, 0, 4, 4); g.fillRect(9, 0, 4, 4); }
    else if (kind === 'fan') { g.fillStyle(0xf6ecd6); g.fillTriangle(0, 0, -4, -5, 4, -5); g.fillStyle(0xd0607e); g.fillRect(-4, -5, 8, 1); }
    else if (kind === 'rod') { g.lineStyle(1, 0x8a5a2a); g.lineBetween(0, 0, -14, -14); g.lineStyle(1, 0xe8e8e8, 0.7); g.lineBetween(-14, -14, -16, 6); }
    n.prop = g; n.propKind = kind;
  }

  placeProp(n) {
    if (!n.prop) return;
    const c = n.char, dir = c.dir;
    const fx = { down: 0, up: 0, left: -3, right: 3 }[dir];
    const dy = n.propKind === 'pole' ? -20 : n.propKind === 'rod' ? -6 : -8;
    n.prop.setPosition(Math.round(c.x) + fx, Math.round(c.y) + dy).setDepth(c.y + (dir === 'up' ? -0.3 : 0.3));
    if (n.propKind === 'rod') n.prop.setScale(dir === 'right' ? -1 : 1, 1);
    n.prop.setVisible(c.sprite.visible);
  }

  /** The NPC you're close enough to talk to (or null). */
  nearest(me, dist = TALK_DIST, any = false) {
    let best = 1, out = null;
    for (const n of this.npcs) {
      if (!n.lines && !any) continue;
      const reach = any ? dist : (n.talkDist ?? dist);
      const score = Math.hypot(n.char.x - me.x, n.char.y - me.y) / reach;
      if (score < best) { best = score; out = n; }
    }
    return out;
  }

  /** You started talking to `n`: they stop and turn to you. */
  engage(n, me) {
    this.talkingTo = n;
    if (n.char.pose === 'stand') faceToward(n.char, me);
  }
  release() { this.talkingTo = null; }

  update(dt, me, now = performance.now()) {
    this.labelled = this.nearest(me, LABEL_DIST, true);
    for (const n of this.npcs) this.think(n, dt, me, now);
    for (const c of this.chats) this.runChat(c, now);
  }

  think(n, dt, me, now) {
    const c = n.char;
    const dMe = Math.hypot(c.x - me.x, c.y - me.y);
    if (c.label) c.label.setVisible(this.labelled === n && c.sprite.visible);
    this.placeProp(n);
    // a passing remark when you walk by (not too often)
    if (n.barks && dMe < 46 && now > n.barkAt && !n.busy) {
      n.barkAt = now + rnd(16000, 26000);
      if (Math.random() < 0.6) c.showChat(pick(n.barks), { small: true });
    }
    const b = n.behavior || 'idle';
    if (b === 'sit' || b === 'kneel' || b === 'idle' || b === 'play' || b === 'dance' || b === 'sweep') {
      this.animateInPlace(n, b, now);
      if (b === 'idle' && this.talkingTo !== n && !n.busy && Math.random() < dt * 0.15) c.setState(pick(n.looks || ['down', 'left', 'right']), false);
      return;
    }
    // walkers stop when you're right next to them, when talking, or while chatting
    if (this.talkingTo === n || n.busy || dMe < TALK_DIST - 4) { c.setState(c.dir, false); return; }
    if (b === 'follow') return this.follow(n, dt);
    if (!n.target) {
      n.wait -= dt * 1000;
      c.setState(c.dir, false);
      if (n.wait > 0) return;
      n.target = b === 'patrol' ? this.nextWaypoint(n) : this.randomSpot(n);
      if (!n.target) { n.wait = 1000; return; }
    }
    this.walkTo(n, n.target, dt, () => {
      n.target = null;
      n.wait = b === 'patrol' ? (n.pause ?? rnd(400, 1600)) : rnd(1200, 4200);
      if (n.faceAt) c.setState(n.faceAt, false);
    });
  }

  animateInPlace(n, b, now) {
    const c = n.char;
    if (b === 'dance') { // twirl through the directions with a little hop
      const beat = Math.floor(now / 380);
      const dir = ['down', 'left', 'up', 'right'][beat % 4];
      if (c.dir !== dir) { c.dir = dir; c.moving = beat % 2 === 0; c.playAnim(); }
      c.sprite.y = Math.round(c.y) - Math.round(Math.abs(Math.sin((now / 380) * Math.PI)) * 2);
      if (n.ribbon) n.ribbon(now);
      if (beat !== n.lastBeat) { n.lastBeat = beat; if (beat % 4 === 0) sparkle(this.scene, c.x, c.y - 20); }
    } else if (b === 'play') {
      if (now > (n.noteAt || 0)) { n.noteAt = now + rnd(700, 1400); floatNote(this.scene, c.x + rnd(-6, 6), c.y - 22); }
    } else if (b === 'kneel' && n.bow) { // bow down and back up every few seconds
      const phase = (now / 1000 + (n.bowOffset ??= Math.random() * 6)) % 6;
      c.poseDy = phase < 1.2 ? 7 : 4;
      c.setPosition(c.x, c.y);
    } else if (b === 'sweep') {
      const step = Math.floor(now / 600) % 2;
      if (step !== n.sweepStep) { n.sweepStep = step; c.setState(step ? 'left' : 'right', false); }
    }
  }

  follow(n, dt) {
    const lead = this.byId.get(n.leader);
    if (!lead) return;
    const lc = lead.char;
    const side = { down: [n.dx, n.dy], up: [-n.dx, -n.dy], left: [n.dy, n.dx], right: [-n.dy, -n.dx] }[lc.dir] || [n.dx, n.dy];
    const tx = lc.x + side[0], ty = lc.y + side[1];
    const d = Math.hypot(tx - n.char.x, ty - n.char.y);
    if (d < 3 || lead.busy) { n.char.setState(lead.busy ? n.char.dir : lc.dir, false); return; }
    this.walkTo(n, { x: tx, y: ty }, dt, () => n.char.setState(lc.dir, false), (lead.speed ?? 28) * (d > 20 ? 1.4 : 1));
  }

  walkTo(n, t, dt, arrive, speed = n.speed) {
    const c = n.char;
    const dx = t.x - c.x, dy = t.y - c.y, dist = Math.hypot(dx, dy);
    if (dist < 2) { arrive(); return; }
    const step = Math.min(dist, speed * dt);
    const next = moveWithCollision(this.map, c.x, c.y, (dx / dist) * step, (dy / dist) * step);
    const moved = Math.hypot(next.x - c.x, next.y - c.y);
    n.stuck = moved < step * 0.3 ? n.stuck + dt : 0;
    if (n.stuck > 0.7) { n.stuck = 0; arrive(); n.target = null; return; } // blocked: give up on this one
    c.setPosition(next.x, next.y);
    const dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
    c.setState(dir, true);
  }

  nextWaypoint(n) {
    const p = n.path[n.pathI % n.path.length];
    n.pathI++;
    return { x: p[0], y: p[1] };
  }

  randomSpot(n) {
    const r = n.radius ?? 48;
    for (let i = 0; i < 10; i++) {
      const x = n.home.x + rnd(-r, r), y = n.home.y + rnd(-r, r);
      if (!isBlockedBox(this.map, x, y) && x > TILE * 2 && y > TILE * 2) return { x, y };
    }
    return null;
  }

  runChat(chat, now) {
    if (chat.running || now < chat.next) return;
    const a = this.byId.get(chat.a), b = this.byId.get(chat.b);
    if (!a || !b) return;
    if (a.busy || b.busy || this.talkingTo === a || this.talkingTo === b) { chat.next = now + 3000; return; }
    if (Math.hypot(a.char.x - b.char.x, a.char.y - b.char.y) > CHAT_RANGE) { chat.next = now + 2500; return; }
    chat.running = true;
    a.busy++; b.busy++;
    if (a.char.pose === 'stand') faceToward(a.char, b.char);
    if (b.char.pose === 'stand') faceToward(b.char, a.char);
    const who = [a, b];
    const lines = chat.lines;
    lines.forEach(([i, text], k) => {
      this.scene.time.delayedCall(k * LINE_MS, () => { if (who[i].char.sprite?.scene) who[i].char.showChat(text, { small: true }); });
    });
    this.scene.time.delayedCall(lines.length * LINE_MS + 400, () => {
      a.busy--; b.busy--;
      chat.running = false;
      chat.next = performance.now() + (chat.every ?? 14000) + rnd(0, 6000);
    });
  }

  destroy() { for (const n of this.npcs) { n.char.destroy(); n.prop?.destroy(); } }
}

export function faceToward(c, other) {
  const dx = other.x - c.x, dy = other.y - c.y;
  c.setState(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'), false);
}

export function floatNote(scene, x, y) {
  const t = scene.add.text(x, y, Math.random() < 0.5 ? '♪' : '♫', {
    fontFamily: 'Georgia, serif', fontSize: '9px', color: '#fff3c0', stroke: '#3a2418', strokeThickness: 2,
  }).setOrigin(0.5).setDepth(205000);
  scene.tweens.add({ targets: t, y: y - 16, x: x + rnd(-6, 6), alpha: 0, duration: 1500, ease: 'Sine.Out', onComplete: () => t.destroy() });
}

export function sparkle(scene, x, y) {
  for (let i = 0; i < 4; i++) {
    const s = scene.add.rectangle(x, y, 1, 1, pick([0xffe27a, 0xffffff, 0xff9fc0])).setDepth(205000);
    const a = Math.random() * Math.PI * 2;
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 8 - 4, alpha: 0, duration: 700, onComplete: () => s.destroy() });
  }
}

import { isBlockedBox } from '../world/collision.js';
import { CHARACTER_LABEL, OTHER_CHARACTER } from './areaSync.js';
import { makeHugPair, makeBedHug, makeDancePair, HUG_W, HUG_H, HUG_FEET, BED_HUG_W, BED_HUG_H, DANCE_W, DANCE_H, DANCE_FEET } from '../art/hugArt.js';
import { BED_RECT } from '../world/homeMap.js';
import { audio } from '../audio/audio.js';

const NEAR_DIST = 30;    // how close you must be to ask
const ASK_RANGE = 60;    // a request is ignored if the other player is farther than this
const BREAK_DIST = 44;   // drift this far apart and it ends
const ASK_TIMEOUT = 15000;
const BEAT_MS = 420;     // dance tempo (~143 bpm)

/** Cache a multi-frame strip as a Phaser texture with numbered frames. */
function stripTexture(scene, key, canvas, fw, fh) {
  if (!scene.textures.exists(key)) {
    const t = scene.textures.addCanvas(key, canvas);
    for (let i = 0; i * fw < canvas.width; i++) t.add(i, 0, i * fw, 0, fw, fh);
  }
  return key;
}

/**
 * Something two players do together after one asks and the other says yes: a hug (H) or
 * a dance (J). One player asks, the other answers Y or N (asking at the same time counts as
 * yes). On yes both characters are replaced by one picture of the pair; walking away (or
 * drifting apart) ends it for both. Works in any scene with `scene.me`, `scene.map` and an
 * AreaSync. `kind` is also the network message type ({t:'hug'} / {t:'dance'}).
 */
export class PairController {
  constructor(kind, scene, session, areaSync, hud, isBusy = () => false) {
    this.kind = kind;
    this.scene = scene; this.session = session; this.areaSync = areaSync; this.hud = hud; this.isBusy = isBusy;
    this.state = 'idle'; // idle | asking | asked | active
    this.partnerId = null;
    this.timer = null;
    this.image = null;
    this.mode = 'stand';
    this.events = [];
    this.solo = false;
  }

  get verb() { return this.kind === 'dance' ? 'dance' : 'hug'; }
  /** Two standing players can hug or dance; two players asleep side by side can cuddle. */
  pairOk(a, b) { return (a === 'stand' && b === 'stand') || (this.kind === 'hug' && a === 'sleep' && b === 'sleep'); }

  get active() { return this.state === 'active'; }
  get hugging() { return this.active; } // older name, still used by the scenes
  name() {
    const l = CHARACTER_LABEL[OTHER_CHARACTER[this.session.character]] || 'Your partner';
    return l.charAt(0) + l.slice(1).toLowerCase();
  }
  net() { return this.session.net; }
  send(action) { if (this.net()) this.net().send({ t: this.kind, action }); }
  setState(state, id = null) {
    this.state = state; this.partnerId = id;
    clearTimeout(this.timer);
    if (state === 'asking' || state === 'asked') this.timer = setTimeout(() => this.timeout(), ASK_TIMEOUT);
  }
  timeout() {
    if (this.state === 'asked') this.send('no');
    this.setState('idle'); this.hud.toast('');
  }

  /** The partner close enough to ask, as [id, remote] (or null). */
  findPartner() {
    const me = this.scene.me;
    if (!this.net()) return null;
    for (const [id, r] of this.areaSync.remotes) {
      if (!r.known || !this.pairOk(me.pose, r.pose)) continue;
      if (Math.hypot(r.char.x - me.x, r.char.y - me.y) < NEAR_DIST) return [id, r];
    }
    return null;
  }

  ask(partner) {
    if (this.state !== 'idle' || this.isBusy()) return;
    if (!partner) { if (this.kind === 'dance' && this.scene.me.pose === 'stand') this.startSolo(); return; }
    this.setState('asking', partner[0]);
    this.send('ask');
    this.hud.toast(`Asking ${this.name()} to ${this.verb}...`);
  }

  respond(yes) {
    if (this.state !== 'asked') return false;
    const id = this.partnerId;
    this.send(yes ? 'yes' : 'no');
    if (yes) this.start(id); else { this.setState('idle'); this.hud.toast(''); }
    return true;
  }

  onNet(m) {
    const remote = this.areaSync.remotes.get(m.id);
    if (m.action === 'ask') {
      const near = remote && remote.known && Math.hypot(remote.char.x - this.scene.me.x, remote.char.y - this.scene.me.y) < ASK_RANGE;
      if (this.state === 'asking' && near) { this.send('yes'); this.start(m.id); return; } // both asked: that's a yes
      if (this.solo) this.stop(false);
      if (this.state !== 'idle' || this.isBusy() || !near || !this.pairOk(this.scene.me.pose, remote.pose)) { this.send('no'); return; }
      this.setState('asked', m.id);
      this.hud.toast(this.kind === 'dance' ? `${this.name()} asks you to dance!   Y = yes   N = no` : `${this.name()} wants a hug!   Y = yes   N = no`);
    } else if (m.action === 'yes' && this.state === 'asking') {
      this.start(m.id);
    } else if (m.action === 'no' && this.state === 'asking') {
      this.setState('idle'); this.hud.toast(`${this.name()} isn't ready to ${this.verb}`);
      setTimeout(() => { if (this.state === 'idle') this.hud.toast(''); }, 2000);
    } else if (m.action === 'end' && this.state === 'active') {
      this.stop(false);
    }
  }

  start(id) {
    const me = this.scene.me, r = this.areaSync.remotes.get(id);
    if (!r || !r.known || !this.pairOk(me.pose, r.pose) || Math.hypot(r.char.x - me.x, r.char.y - me.y) > ASK_RANGE) {
      this.send('end'); this.setState('idle'); this.hud.toast(''); return;
    }
    const sc = this.scene;
    const maomao = this.session.character === 'maomao';
    const kl = maomao ? me.key : r.char.key, kr = maomao ? r.char.key : me.key;
    this.mode = me.pose === 'sleep' ? 'bed' : 'stand';
    const mx = Math.round((me.x + r.char.x) / 2), my = Math.round((me.y + r.char.y) / 2);
    if (this.kind === 'hug' && this.mode === 'bed') {
      const key = stripTexture(sc, `hugbed_${kl}_${kr}`, makeBedHug(kl, kr), BED_HUG_W, BED_HUG_H);
      this.image = sc.add.image(BED_RECT.x + BED_RECT.w / 2, 25, key, 0).setOrigin(0.5, 0).setDepth(65.5);
      this.sway = sc.tweens.add({ targets: this.image, y: 26, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    } else if (this.kind === 'hug') {
      const key = stripTexture(sc, `hug_${kl}_${kr}`, makeHugPair(kl, kr), HUG_W, HUG_H);
      this.image = sc.add.image(mx, my, key, 0).setOrigin(0.5, HUG_FEET / HUG_H).setDepth(my + 0.5);
      let f = 0; // a gentle squeeze every so often
      this.events.push(sc.time.addEvent({ delay: 700, loop: true, callback: () => { f = (f + 1) % 4; this.image?.setFrame(f === 1 ? 1 : 0); } }));
    } else {
      const key = stripTexture(sc, `dance_${kl}_${kr}`, makeDancePair(kl, kr), DANCE_W, DANCE_H);
      this.image = sc.add.image(mx, my, key, 0).setOrigin(0.5, DANCE_FEET / DANCE_H).setDepth(my + 0.5);
      this.center = { x: mx, y: my };
      this.t0 = sc.time.now;
      this.lastBeat = -1;
      audio.setMood('dance');
    }
    // stand on the spot where the picture is, so walking away starts from there
    if (this.mode === 'stand' && !isBlockedBox(sc.map, mx, my)) me.setPosition(mx, my);
    this.setState('active', id);
    audio.sfx(this.kind === 'dance' ? 'chime' : 'hug');
    me.setHidden(true); r.char.setHidden(true);
    me.setHugging(true); r.char.setHugging(true);
    this.hud.toast(this.kind === 'dance' ? `Dancing with ${this.name()}  -  walk away to stop`
      : this.mode === 'bed' ? `Cuddling with ${this.name()}` : `Hugging ${this.name()}  -  walk away to let go`);
  }

  /** Dancing with nobody around: a happy little jig on your own. */
  startSolo() {
    const sc = this.scene;
    this.solo = true;
    this.state = 'active';
    this.t0 = sc.time.now;
    this.lastBeat = -1;
    this.home = { x: sc.me.x, y: sc.me.y };
    audio.setMood('dance');
    this.hud.toast('Dancing!  -  walk to stop');
  }

  stop(tell = true) {
    const sc = this.scene;
    const r = this.areaSync.remotes.get(this.partnerId);
    if (this.sway) { this.sway.stop(); this.sway = null; }
    for (const e of this.events) e.remove();
    this.events = [];
    if (this.image) { this.image.destroy(); this.image = null; }
    if (this.kind === 'dance') audio.setMood(sc.musicMood || 'world');
    if (this.solo) {
      this.solo = false;
      sc.me.sprite.y = Math.round(sc.me.y); sc.me.sprite.setFlipX(false);
      sc.me.setState('down', false);
    } else {
      sc.me.setHidden(false); sc.me.setHugging(false);
      if (r) { r.char.setHidden(false); r.char.setHugging(false); }
      if (tell) this.send('end');
    }
    this.setState('idle');
    this.hud.toast('');
  }

  /** A few music notes drifting up from the dancers. */
  note(x, y) {
    const sc = this.scene;
    const t = sc.add.text(x + (Math.random() * 16 - 8), y - 30, Math.random() < 0.5 ? '♪' : '♫', {
      fontFamily: 'Georgia, serif', fontSize: '10px', color: ['#ffd54a', '#ff8fb8', '#9fe0ff'][Math.floor(Math.random() * 3)], stroke: '#2b2238', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(210000);
    sc.tweens.add({ targets: t, y: t.y - 18, x: t.x + (Math.random() * 10 - 5), alpha: 0, duration: 1100, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }

  /** Call every frame with whether the player is pressing a movement key. */
  update(wantsToMove) {
    if (this.state !== 'active') return;
    const sc = this.scene, me = sc.me;
    const beatF = (sc.time.now - this.t0) / BEAT_MS, beat = Math.floor(beatF);
    if (this.solo) {
      if (wantsToMove) return this.stop(false);
      // turn on every beat, hop on the off-beat
      const dirs = ['down', 'left', 'up', 'right'];
      if (beat !== this.lastBeat) {
        this.lastBeat = beat;
        me.dir = dirs[beat % 4]; me.moving = beat % 2 === 0; me.playAnim();
        if (beat % 2 === 0) this.note(me.x, me.y);
      }
      me.sprite.y = Math.round(me.y) - Math.round(Math.abs(Math.sin(beatF * Math.PI)) * 3);
      return;
    }
    const r = this.areaSync.remotes.get(this.partnerId);
    if ((this.mode === 'stand' && wantsToMove) || !r || Math.hypot(r.char.x - me.x, r.char.y - me.y) > BREAK_DIST) { this.stop(true); return; }
    if (this.kind !== 'dance' || !this.image) return;
    // the choreography, 8 beats long: step-step-step-step, twirl, twirl, dip, turn (swap sides)
    const b8 = beat % 8, phrase = Math.floor(beat / 8);
    const frame = [0, 1, 0, 1, 2, 2, 3, 0][b8];
    const flip = (phrase % 2) === 1;
    const sway = Math.sin((beatF / 8) * Math.PI * 2);
    this.image.setFrame(frame).setFlipX(flip);
    this.image.x = Math.round(this.center.x + sway * 6);
    this.image.y = Math.round(this.center.y + Math.cos((beatF / 8) * Math.PI * 2) * 2 - (frame === 2 ? Math.abs(Math.sin(beatF * Math.PI)) * 2 : 0));
    this.image.setDepth(this.image.y + 0.5);
    if (beat !== this.lastBeat) {
      this.lastBeat = beat;
      if (b8 % 2 === 0) this.note(this.image.x, this.image.y);
      if (b8 === 6) me.spawnHeart(0);
    }
  }
}

/** Kept for the scenes that import it by its old name. */
export class HugController extends PairController {
  constructor(scene, session, areaSync, hud, isBusy) { super('hug', scene, session, areaSync, hud, isBusy); }
}
export class DanceController extends PairController {
  constructor(scene, session, areaSync, hud, isBusy) { super('dance', scene, session, areaSync, hud, isBusy); }
}

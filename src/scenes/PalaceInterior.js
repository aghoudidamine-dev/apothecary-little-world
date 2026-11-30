import Phaser from 'phaser';
import { buildInteriorMap, PFLOOR } from '../world/interiorMap.js';
import { PALACE_COURT, PALACE_CHATS } from '../world/interiorNpcs.js';
import { NpcCrowd } from '../world/npcAI.js';
import { buildObjectSprites, packAtlas } from '../art/environment.js';
import { buildPalaceSprites, bakePalaceGround } from '../art/palaceArt.js';
import { hud } from '../ui/hud.js';
import { dialogue } from '../ui/dialogue.js';
import { audio } from '../audio/audio.js';
import { setupPlayer, stepPlayer, findPartners, showPrompt, finishFrame, tryGiveFlower, labelTexture } from './shared.js';
import { ensureCritterTextures, smoke } from '../entities/ambient.js';

/**
 * The palace throne hall, holding court: the Emperor on his throne at the head of the hall,
 * the Empress Dowager beside the dais, the four high consorts, a dancer, kneeling ministers,
 * a band, a banquet with servants hurrying about, guards and court ladies. Fully synced with
 * the other player while you're both inside (AreaSync, area 'palace').
 */
export class PalaceInterior extends Phaser.Scene {
  constructor() { super('Palace'); }

  init(data) { this.returnSpawn = data?.returnSpawn || null; }
  getLabelTexture(text) { return labelTexture(this, text); }

  create() {
    const map = buildInteriorMap();
    this.map = map;
    if (!this.textures.exists('palace_ground')) this.textures.addCanvas('palace_ground', bakePalaceGround(map));
    if (!this.textures.exists('palace_objects')) {
      const base = buildObjectSprites();
      const atlas = packAtlas({ ...buildPalaceSprites(), lantern: base.lantern }, 640);
      const t = this.textures.addCanvas('palace_objects', atlas.canvas);
      for (const [name, f] of Object.entries(atlas.frames)) t.add(name, 0, f.x, f.y, f.w, f.h);
    }
    this.add.image(0, 0, 'palace_ground').setOrigin(0, 0).setDepth(-10);
    for (const o of map.objects) {
      const bottom = (o.ty + o.h) * 16;
      this.add.image((o.tx + o.w / 2) * 16, bottom, 'palace_objects', o.frame).setOrigin(0.5, 1).setDepth(o.depth ?? bottom);
    }

    this.crowd = new NpcCrowd(this, map, PALACE_COURT, PALACE_CHATS);
    setupPlayer(this, {
      area: 'palace', mood: 'court', spawn: { ...map.spawn }, dir: 'up',
      surfaceAt: (x, y) => { const k = map.ground[Math.floor((y - 1) / 16) * map.W + Math.floor(x / 16)]; return k === PFLOOR.RUG || k === PFLOOR.AUDIENCE ? 'rug' : 'stone'; },
    });
    audio.sfx('gong');

    ensureCritterTextures(this);
    this.ambient = map.objects.filter((o) => o.frame === 'p_ding')
      .map((o) => smoke(this, (o.tx + 0.5) * 16, (o.ty + 1) * 16 - 22, { every: [0.35, 0.7], rise: 30, drift: 4 }));
  }

  onInteract() {
    if (this.nearNpc) {
      const n = this.nearNpc;
      this.crowd.engage(n, this.me);
      hud.prompt('');
      dialogue.open(n.name, n.key, n.lines);
      dialogue.onClose = () => this.crowd.release();
      return;
    }
    if (this.nearDoor) { audio.sfx('door'); this.scene.start('Game', { returnSpawn: this.returnSpawn }); return; }
    tryGiveFlower(this);
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const moved = stepPlayer(this, dt);
    const me = this.me;
    this.crowd.update(dt, me);
    if (!dialogue.isOpen && this.crowd.talkingTo) this.crowd.release();
    for (const a of this.ambient) a.update(dt);

    this.nearNpc = me.pose === 'stand' ? this.crowd.nearest(me) : null;
    this.nearDoor = !this.nearNpc && Math.hypot(this.map.door.x - me.x, this.map.door.y - me.y) < 28;
    findPartners(this, !this.nearNpc && !this.nearDoor);
    const n = this.nearNpc;
    showPrompt(this, n ? (n.id === 'emperor' ? 'E - Address His Majesty' : 'E - Talk') : this.nearDoor ? 'E - Leave' : '');
    finishFrame(this, time, dt, moved);
  }
}

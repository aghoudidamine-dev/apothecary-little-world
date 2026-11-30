import Phaser from 'phaser';
import { TILE, W, H, G, SPAWNS, PALACE_DOOR, PALACE_RETURN, HOME_DOOR, HOME_RETURN, APOTHECARY_DOOR, APOTHECARY_RETURN } from '../world/mapData.js';
import { TOWNSFOLK, TOWN_CHATS } from '../world/townsfolk.js';
import { NpcCrowd } from '../world/npcAI.js';
import { hud } from '../ui/hud.js';
import { dialogue } from '../ui/dialogue.js';
import { audio } from '../audio/audio.js';
import { setupPlayer, stepPlayer, findPartners, showPrompt, finishFrame, tryGiveFlower, labelTexture } from './shared.js';
import { ensureCritterTextures, butterfly, birds, koi, duck, petals, smoke } from '../entities/ambient.js';

const DOOR_DIST = 24;

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) { this.returnSpawn = data?.returnSpawn || null; }
  getLabelTexture(text) { return labelTexture(this, text); }

  create() {
    const map = this.registry.get('map');
    this.map = map;

    // ---- world -------------------------------------------------------------
    this.add.image(0, 0, 'ground').setOrigin(0, 0).setDepth(-10);
    for (const o of map.objects) {
      const bottom = (o.ty + o.h) * TILE;
      this.add.image((o.tx + o.w / 2) * TILE, bottom, 'objects', o.frame).setOrigin(0.5, 1).setDepth(bottom);
    }

    // ---- people --------------------------------------------------------------
    this.crowd = new NpcCrowd(this, map, TOWNSFOLK, TOWN_CHATS);

    // ---- me ------------------------------------------------------------------
    const session = this.registry.get('session');
    setupPlayer(this, {
      area: 'outside', mood: 'world',
      spawn: this.returnSpawn || SPAWNS[session.character], dir: 'down',
      // what's underfoot decides the footstep sound: grass, dirt (paths) or stone (plaza, brick, cobble)
      surfaceAt: (x, y) => { const k = map.ground[Math.floor((y - 1) / TILE) * W + Math.floor(x / TILE)]; return k === 0 ? 'grass' : k === 1 ? 'dirt' : 'stone'; },
    });

    // ---- ambient life ----------------------------------------------------------
    ensureCritterTextures(this);
    const water = (x, y) => map.ground[Math.floor(y / TILE) * W + Math.floor(x / TILE)] === G.WATER;
    this.ambient = [
      birds(this, W * TILE, H * TILE),
      ...[[47, 21], [49, 23], [46, 24], [16, 24], [24, 9], [36, 9], [52, 24]].map(([x, y]) => butterfly(this, x * TILE, y * TILE, 34)),
      koi(this, 8 * TILE, 23 * TILE, water), koi(this, 9 * TILE, 24 * TILE, water), koi(this, 7 * TILE, 23 * TILE + 8, water),
      duck(this, 6 * TILE, 22 * TILE + 8, water), duck(this, 10 * TILE, 25 * TILE, water),
      ...map.objects.filter((o) => o.frame.startsWith('cherry')).map((o) => petals(this, (o.tx + 0.5) * TILE, (o.ty + 1) * TILE)),
      // chimney smoke from the houses (and the apothecary's brewing stove)
      ...map.objects.filter((o) => o.frame.startsWith('house') || o.frame === 'apothecary_house')
        .map((o) => smoke(this, (o.tx + o.w / 2) * TILE + 30, o.ty * TILE + 18, { every: [0.7, 1.4] })),
    ];
  }

  onInteract() {
    const me = this.me;
    if (this.nearNpc) {
      const n = this.nearNpc;
      this.crowd.engage(n, me);
      me.setState(me.dir, false);
      hud.prompt('');
      dialogue.open(n.name, n.key, n.lines);
      dialogue.onClose = () => this.crowd.release();
      return;
    }
    const go = (scene, back) => { audio.sfx('door'); this.scene.start(scene, { returnSpawn: back }); };
    if (this.nearDoor === 'palace') return go('Palace', PALACE_RETURN);
    if (this.nearDoor === 'home') return go('Home', HOME_RETURN);
    if (this.nearDoor === 'apothecary') return go('Apothecary', APOTHECARY_RETURN);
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
    const doors = { palace: PALACE_DOOR, home: HOME_DOOR, apothecary: APOTHECARY_DOOR };
    this.nearDoor = null;
    if (!this.nearNpc) for (const [k, d] of Object.entries(doors)) if (Math.hypot(d.x - me.x, d.y - me.y) < DOOR_DIST) this.nearDoor = k;
    findPartners(this, !this.nearNpc && !this.nearDoor);

    showPrompt(this, this.nearNpc ? 'E - Talk'
      : this.nearDoor === 'palace' ? 'E - Enter the Palace'
      : this.nearDoor === 'home' ? 'E - Go Inside'
      : this.nearDoor === 'apothecary' ? "E - Enter the Apothecary" : '');

    finishFrame(this, time, dt, moved);
  }
}

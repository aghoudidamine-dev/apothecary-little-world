import Phaser from 'phaser';
import { buildApothecaryMap, SPOTS, GRIND_SPOT, CAT_BED, MOUSE_HOLES } from '../world/apothecaryMap.js';
import { DRAWERS, READING } from '../world/apothecaryLore.js';
import { buildObjectSprites, packAtlas } from '../art/environment.js';
import { buildHomeSprites } from '../art/homeArt.js';
import { buildApothecarySprites, bakeApothecaryGround } from '../art/apothecaryArt.js';
import { hud } from '../ui/hud.js';
import { dialogue } from '../ui/dialogue.js';
import { audio } from '../audio/audio.js';
import { setupPlayer, stepPlayer, findPartners, showPrompt, finishFrame, tryGiveFlower, labelTexture } from './shared.js';
import { ensureCritterTextures, Cat, smoke } from '../entities/ambient.js';
import { sparkle } from '../world/npcAI.js';

const rectDist = (r, x, y) => Math.hypot(Math.max(r.x - x, 0, x - (r.x + r.w)), Math.max(r.y - y, 0, y - (r.y + r.h)));
const USE_DIST = 16;

/**
 * Maomao's apothecary workshop in the east house: the medicine cabinets (E = open a drawer),
 * the work table (E = grind herbs with the mortar and pestle), the brewing stove, her notes,
 * her "do not touch" shelf, and Maomao the cat, the official rat-catcher, who wanders about,
 * naps, chases the odd mouse and likes being petted (E next to her). Synced online (area
 * 'apothecary'), including grinding.
 */
export class ApothecaryInterior extends Phaser.Scene {
  constructor() { super('Apothecary'); }

  init(data) { this.returnSpawn = data?.returnSpawn || null; }
  getLabelTexture(text) { return labelTexture(this, text); }

  create() {
    const map = buildApothecaryMap();
    this.map = map;
    if (!this.textures.exists('apo_ground')) this.textures.addCanvas('apo_ground', bakeApothecaryGround(map));
    if (!this.textures.exists('apo_objects')) {
      const base = buildObjectSprites(), home = buildHomeSprites();
      const atlas = packAtlas({ ...buildApothecarySprites(), herbrack: base.herbrack, herbpots: base.herbpots, lantern: base.lantern, window: home.window, plant: home.plant, cushion: home.cushion });
      const t = this.textures.addCanvas('apo_objects', atlas.canvas);
      for (const [name, f] of Object.entries(atlas.frames)) t.add(name, 0, f.x, f.y, f.w, f.h);
    }
    this.add.image(0, 0, 'apo_ground').setOrigin(0, 0).setDepth(-10);
    for (const o of map.objects) {
      const bottom = (o.ty + o.h) * 16;
      this.add.image((o.tx + o.w / 2) * 16, bottom, 'apo_objects', o.frame).setOrigin(0.5, 1).setDepth(o.depth ?? bottom);
    }

    setupPlayer(this, { area: 'apothecary', mood: 'indoor', spawn: { ...map.spawn }, dir: 'up', surfaceAt: () => 'wood' });

    ensureCritterTextures(this);
    this.cat = new Cat(this, map, CAT_BED.x - 30, CAT_BED.y, { bed: CAT_BED, mouseHoles: MOUSE_HOLES, label: 'MAOMAO THE CAT' });
    const stove = SPOTS.stove;
    this.ambient = [
      smoke(this, stove.x + 16, stove.y - 18, { tex: 'steam', every: [0.25, 0.5], rise: 18, depth: 200000, drift: 3 }),
      smoke(this, stove.x + 14, stove.y - 14, { tex: 'bubble', every: [0.6, 1.2], rise: 6, depth: 200000, drift: 2 }),
    ];
    this.drawerI = Math.floor(Math.random() * DRAWERS.length);
    this.grindTimer = 0;
  }

  onInteract() {
    const me = this.me;
    if (me.pose === 'grind') return this.stopGrinding();
    const say = (name, lines) => { hud.prompt(''); dialogue.open(name, this.session.character, lines); };
    switch (this.near) {
      case 'door': audio.sfx('door'); this.scene.start('Game', { returnSpawn: this.returnSpawn }); return;
      case 'cat': this.cat.pet(me); hud.toast('Maomao the cat purrs.'); setTimeout(() => hud.toast(''), 1600); return;
      case 'cabinet': case 'cabinet2': {
        const [title, text] = DRAWERS[this.drawerI++ % DRAWERS.length];
        audio.sfx('rustle');
        say('MEDICINE CABINET', ['You slide open a little drawer. ' + title, text]);
        return;
      }
      case 'table': return this.startGrinding();
      case 'stove': audio.sfx('bubble'); return say('BREWING STOVE', READING.stove);
      case 'poison': return say("MAOMAO'S SHELF", READING.poison);
      case 'scrolls': return say('SCROLLS', READING.scrolls);
      case 'desk': return say('WRITING DESK', READING.desk);
      default: tryGiveFlower(this);
    }
  }

  startGrinding() {
    const at = GRIND_SPOT[this.session.character];
    this.me.setPosition(at.x, at.y);
    this.me.setPose('grind');
    hud.toast('Grinding herbs...  E to stop');
    setTimeout(() => hud.toast(''), 2000);
  }

  stopGrinding() {
    const at = GRIND_SPOT[this.session.character];
    this.me.setPose('stand');
    this.me.setPosition(at.x, at.y + 6);
    this.me.setState('down', false);
    hud.toast('You made a little packet of powdered herbs.');
    setTimeout(() => hud.toast(''), 1800);
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const moved = stepPlayer(this, dt);
    const me = this.me;
    this.cat.update(dt, me);
    for (const a of this.ambient) a.update(dt);

    // grinding (you or your partner): scrape sound and little green sparkles over the mortar
    this.grindTimer -= dt;
    const grinders = [me, ...[...this.areaSync.remotes.values()].map((r) => r.char)].filter((c) => c.pose === 'grind');
    if (grinders.length && this.grindTimer <= 0) {
      this.grindTimer = 0.55;
      if (me.pose === 'grind') audio.sfx('grind');
      sparkle(this, SPOTS.table.x + 20, SPOTS.table.y + 4);
    }

    this.near = null;
    if (me.pose === 'stand') {
      if (Math.hypot(this.map.door.x - me.x, this.map.door.y - me.y) < 26) this.near = 'door';
      else if (Math.hypot(this.cat.x - me.x, this.cat.y - me.y) < 22) this.near = 'cat';
      else {
        let best = USE_DIST;
        for (const [k, r] of Object.entries(SPOTS)) { const d = rectDist(r, me.x, me.y); if (d < best) { best = d; this.near = k; } }
      }
    }
    findPartners(this, me.pose === 'stand' && !this.near);
    const P = {
      door: 'E - Leave', cat: 'E - Pet Maomao the Cat', cabinet: 'E - Open a Drawer', cabinet2: 'E - Open a Drawer',
      table: 'E - Grind Herbs', stove: 'E - Stir the Pot', poison: 'E - Look', scrolls: 'E - Read', desk: 'E - Read',
    };
    showPrompt(this, me.pose === 'grind' ? 'E - Stop Grinding' : P[this.near] || '');
    finishFrame(this, time, dt, moved);
  }
}

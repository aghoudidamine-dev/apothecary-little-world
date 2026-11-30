import Phaser from 'phaser';
import { buildHomeMap, WARDROBE_SPOT, BED_RECT, POOL_RECT, SLEEP_SPOT, WAKE_SPOT, BATH_SEAT, BATH_EXIT, TV_RECT, TV_SEAT, TV_EXIT, TV_SCREEN } from '../world/homeMap.js';
import { wardrobeMenu } from '../ui/wardrobeMenu.js';
import { buildObjectSprites, packAtlas } from '../art/environment.js';
import { buildHomeSprites, bakeHomeGround } from '../art/homeArt.js';
import { OUTFITS, outfitKey } from '../art/characters.js';
import { hud } from '../ui/hud.js';
import { TvScreen } from '../ui/tvScreen.js';
import { audio } from '../audio/audio.js';
import { setupPlayer, stepPlayer, findPartners, showPrompt, finishFrame, tryGiveFlower, labelTexture } from './shared.js';

const WARDROBE_DIST = 26;

/** Distance from a point to a rectangle (0 when inside). */
const rectDist = (r, x, y) => Math.hypot(Math.max(r.x - x, 0, x - (r.x + r.w)), Math.max(r.y - y, 0, y - (r.y + r.h)));

/**
 * The cozy house the two players share. Fully synced online (AreaSync, area 'home').
 * Wardrobe (E) = outfits, bed = sleep / cuddle, pool = soak, couch = watch Maomao and
 * Jinshi play badminton on the TV together.
 */
export class HomeInterior extends Phaser.Scene {
  constructor() { super('Home'); }

  init(data) { this.returnSpawn = data?.returnSpawn || null; }
  getLabelTexture(text) { return labelTexture(this, text); }

  create() {
    const map = buildHomeMap();
    this.map = map;
    if (!this.textures.exists('home_ground')) this.textures.addCanvas('home_ground', bakeHomeGround(map));
    if (!this.textures.exists('home_objects')) {
      const base = buildObjectSprites();
      const atlas = packAtlas({ ...buildHomeSprites(), wardrobe: base.wardrobe, lantern: base.lantern });
      const t = this.textures.addCanvas('home_objects', atlas.canvas);
      for (const [name, f] of Object.entries(atlas.frames)) t.add(name, 0, f.x, f.y, f.w, f.h);
    }
    this.add.image(0, 0, 'home_ground').setOrigin(0, 0).setDepth(-10);
    for (const o of map.objects) {
      const bottom = (o.ty + o.h) * 16;
      this.add.image((o.tx + o.w / 2) * 16, bottom, 'home_objects', o.frame).setOrigin(0.5, 1).setDepth(bottom);
    }
    this.tv = new TvScreen(this, { ...TV_SCREEN, depth: 49 });
    this.tv.onHit = () => { if (this.me.pose === 'tv') audio.sfx('blip'); };

    setupPlayer(this, {
      area: 'home', mood: 'indoor', spawn: { ...map.spawn }, dir: 'up',
      // wood floors, a soft rug muffling the step, and cold stone in the bathroom
      surfaceAt: (x, y) => { const k = map.ground[Math.floor((y - 1) / 16) * map.W + Math.floor(x / 16)]; return k === 1 ? 'rug' : (k === 3 || k === 5) ? 'stone' : 'wood'; },
    });
    this.input.keyboard.on('keydown-SPACE', () => { if (this.me.pose === 'tv' && !wardrobeMenu.isOpen) this.cheer(); });
  }

  onInteract() {
    if (wardrobeMenu.isOpen) return;
    if (this.me.pose !== 'stand') return this.standUp();
    if (this.nearDoor) { audio.sfx('door'); return this.scene.start('Game', { returnSpawn: this.returnSpawn }); }
    if (this.nearWardrobe) return this.openWardrobe();
    if (this.nearBed) return this.lieDown('sleep', SLEEP_SPOT);
    if (this.nearPool) return this.lieDown('bath', BATH_SEAT);
    if (this.nearCouch) return this.lieDown('tv', TV_SEAT);
    tryGiveFlower(this);
  }

  /** Your chibi on the TV doesn't hear you, but your partner does: a little cheer. */
  cheer() {
    this.me.spawnHeart(0);
    audio.sfx('pop');
  }

  /** Go to bed, into the bath or onto the couch: snap to this character's own spot and take the pose. */
  lieDown(pose, spots) {
    const at = spots[this.session.character];
    this.me.setPosition(at.x, at.y);
    this.me.setPose(pose);
    if (pose === 'bath') audio.sfx('splash');
    if (pose === 'tv') { audio.sfx('blip'); hud.toast('Watching Maomao vs Jinshi!  Space = cheer'); setTimeout(() => hud.toast(''), 2500); }
  }

  standUp() {
    if (this.hug.active) this.hug.stop(true);
    const c = this.session.character, pose = this.me.pose;
    const to = pose === 'sleep' ? WAKE_SPOT[c] : pose === 'tv' ? TV_EXIT[c] : BATH_EXIT[c];
    if (pose === 'bath') audio.sfx('splash');
    this.me.setPose('stand');
    this.me.setPosition(to.x, to.y);
    this.me.setState('down', false);
  }

  openWardrobe() {
    const s = this.session;
    this.input.keyboard.enabled = false; // the pop-up list handles the keys
    wardrobeMenu.open(s.character, s.outfitIndex || 0, (i) => this.applyOutfit(i), () => { this.input.keyboard.enabled = true; });
  }

  applyOutfit(i) {
    const s = this.session;
    if (i === (s.outfitIndex || 0)) return;
    s.outfitIndex = i;
    this.me.setOutfit(outfitKey(s.character, i));
    audio.sfx('rustle');
    hud.toast('Now wearing: ' + OUTFITS[s.character][i].name);
    setTimeout(() => hud.toast(''), 1800);
    if (s.net) s.net.send({ t: 'outfit', index: i });
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const moved = stepPlayer(this, dt);
    const me = this.me;

    const standing = me.pose === 'stand';
    this.nearDoor = standing && Math.hypot(this.map.door.x - me.x, this.map.door.y - me.y) < 28;
    this.nearWardrobe = standing && !this.nearDoor && Math.hypot(WARDROBE_SPOT.x - me.x, WARDROBE_SPOT.y - me.y) < WARDROBE_DIST;
    this.nearBed = standing && !this.nearDoor && !this.nearWardrobe && rectDist(BED_RECT, me.x, me.y) < 18;
    this.nearPool = standing && !this.nearDoor && !this.nearWardrobe && !this.nearBed && rectDist(POOL_RECT, me.x, me.y) < 18;
    this.nearCouch = standing && !this.nearDoor && !this.nearWardrobe && !this.nearBed && !this.nearPool && rectDist(TV_RECT, me.x, me.y) < 18;
    findPartners(this, standing && !this.nearDoor && !this.nearWardrobe && !this.nearBed && !this.nearPool && !this.nearCouch);

    // the TV is on while anyone is on the couch
    let watching = me.pose === 'tv';
    for (const r of this.areaSync.remotes.values()) if (r.pose === 'tv') watching = true;
    this.tv.setOn(watching);
    this.tv.update();

    let own = '';
    if (me.pose === 'sleep') own = this.pairPartner ? '' : 'E - Get Up';
    else if (me.pose === 'bath') own = 'E - Get Out';
    else if (me.pose === 'tv') own = 'E - Get Up   Space - Cheer';
    else if (this.nearDoor) own = 'E - Leave';
    else if (this.nearWardrobe) own = 'E - Open Wardrobe';
    else if (this.nearBed) own = 'E - Go to Bed';
    else if (this.nearPool) own = 'E - Soak in the Bath';
    else if (this.nearCouch) own = 'E - Sit and Watch TV';
    if (me.pose === 'sleep' && this.pairPartner && !this.hug.active) own = 'E - Get Up   H - Cuddle';
    showPrompt(this, own);
    finishFrame(this, time, dt, moved);
  }
}

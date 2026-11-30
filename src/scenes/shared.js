// What every playable scene has in common: your character, the keys, chat, the online
// sync, hugging, dancing and flower-giving. Each scene calls setupPlayer() in create() and
// stepPlayer() / finishFrame() in update(), and implements onInteract() for its E key.
import { moveWithCollision } from '../world/collision.js';
import { Character } from '../entities/Character.js';
import { makeLabel } from '../art/environment.js';
import { outfitKey } from '../art/characters.js';
import { hud } from '../ui/hud.js';
import { dialogue } from '../ui/dialogue.js';
import { chat } from '../ui/chat.js';
import { wardrobeMenu } from '../ui/wardrobeMenu.js';
import { AreaSync, CHARACTER_LABEL } from '../multiplayer/areaSync.js';
import { HugController, DanceController } from '../multiplayer/hug.js';
import { playGiftToss, facingToward } from '../entities/gifts.js';
import { audio } from '../audio/audio.js';
import { StepSounds } from '../audio/steps.js';

export const SPEED = 72;
const GIFT_DIST = 28;
const VIEW_W = 480, VIEW_H = 270;

export const uiBusy = () => dialogue.isOpen || chat.isOpen || wardrobeMenu.isOpen;

/** Cached pixel-font label textures (scenes expose this for Character). */
export function labelTexture(scene, text) {
  const key = 'label_' + text;
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, makeLabel(text));
  return key;
}

/**
 * opts: { area, mood, spawn:{x,y}, dir, surfaceAt(x,y) -> footstep surface }
 * After this the scene has: session, me, keys, steps, areaSync, hug, dance.
 */
export function setupPlayer(scene, { area, mood, spawn, dir = 'down', surfaceAt }) {
  const session = scene.registry.get('session');
  scene.session = session;
  scene.musicMood = mood;
  audio.setMood(mood);
  scene.getLabelTexture = (t) => labelTexture(scene, t);

  scene.me = new Character(scene, session.character, spawn.x, spawn.y, CHARACTER_LABEL[session.character]);
  scene.me.setOutfit(outfitKey(session.character, session.outfitIndex || 0));
  scene.me.setState(dir, false);

  // camera: follow, and centre rooms that are smaller than the screen
  const mw = scene.map.W * 16, mh = scene.map.H * 16;
  const cam = scene.cameras.main;
  cam.setBounds(mw < VIEW_W ? -(VIEW_W - mw) / 2 : 0, mh < VIEW_H ? -(VIEW_H - mh) / 2 : 0, Math.max(mw, VIEW_W), Math.max(mh, VIEW_H));
  cam.startFollow(scene.me.sprite, true, 1, 1);

  const kb = scene.input.keyboard;
  scene.keys = kb.addKeys({ w: 'W', a: 'A', s: 'S', d: 'D', up: 'UP', left: 'LEFT', down: 'DOWN', right: 'RIGHT' });
  // talk / dialogue keys are events (not polled) so a very quick tap is never missed
  const once = (fn) => (e) => { if (!e || !e.repeat) fn(); };
  kb.on('keydown-E', once(() => { if (dialogue.isOpen) return dialogue.advance(); if (!uiBusy()) scene.onInteract(); }));
  kb.on('keydown-SPACE', once(() => { if (dialogue.isOpen) dialogue.advance(); else if (!uiBusy() && scene.onSpace) scene.onSpace(); }));
  kb.on('keydown-ENTER', once(() => {
    if (dialogue.isOpen) return dialogue.advance();
    if (!uiBusy() && session.net) { kb.enabled = false; chat.open(); }
  }));
  kb.on('keydown-ESC', once(() => { if (dialogue.isOpen) dialogue.close(); }));
  kb.on('keydown-H', once(() => { if (!scene.dance.active) scene.hug.ask(scene.pairPartner); }));
  kb.on('keydown-J', once(() => { if (!scene.hug.active && scene.me.pose === 'stand') scene.dance.ask(scene.pairPartner); }));
  kb.on('keydown-Y', once(() => { scene.hug.respond(true) || scene.dance.respond(true); }));
  kb.on('keydown-N', once(() => { scene.hug.respond(false) || scene.dance.respond(false); }));

  chat.onSubmit = (text) => {
    scene.me.showChat(text);
    chat.addLine(CHARACTER_LABEL[session.character], text);
    audio.sfx('pop');
    if (session.net) session.net.send({ t: 'chat', text });
  };
  chat.onClose = () => { kb.enabled = true; };

  scene.steps = new StepSounds(surfaceAt);
  hud.init({ code: session.code, online: !!session.net, onLeave: () => window.location.reload() });
  hud.prompt('');
  scene.areaSync = new AreaSync(scene, session, area, {
    onPlayerCount: (n) => hud.setPlayers(n),
    onChat: (label, text) => { chat.addLine(label, text); audio.sfx('pop'); },
  });
  scene.hug = new HugController(scene, session, scene.areaSync, hud, uiBusy);
  scene.dance = new DanceController(scene, session, scene.areaSync, hud, uiBusy);
  if (session.net) {
    session.net.on('hug', (m) => scene.hug.onNet(m));
    session.net.on('dance', (m) => scene.dance.onNet(m));
    session.net.on('gift', (m) => onRemoteGift(scene, m));
    session.net.on('close', () => hud.notice('Connection lost. Leave and rejoin the room to keep playing together.'));
  }
  scene.events.once('shutdown', () => { if (scene.hug.active) scene.hug.stop(true); if (scene.dance.active) scene.dance.stop(true); });
}

function onRemoteGift(scene, m) {
  if (m.kind !== 'flower') return;
  const giver = scene.areaSync.remotes.get(m.id);
  if (!giver || !giver.known) { scene.me.showGift('flower'); return; }
  scene.me.setState(facingToward(scene.me, giver.char), false);
  playGiftToss(scene, giver.char, scene.me, 'flower');
}

/** Jinshi, standing next to Maomao: toss her a flower. Returns true if it happened. */
export function tryGiveFlower(scene) {
  const p = scene.giftPartner;
  if (!p) return false;
  scene.me.setState(facingToward(scene.me, p.char), false);
  playGiftToss(scene, scene.me, p.char, 'flower');
  if (scene.session.net) scene.session.net.send({ t: 'gift', kind: 'flower' });
  return true;
}

/** Read the keys, move with collision, keep the walk animation right. Returns whether you moved. */
export function stepPlayer(scene, dt) {
  const K = scene.keys, me = scene.me;
  let ix = 0, iy = 0;
  if (!uiBusy() && me.pose === 'stand') {
    if (K.a.isDown || K.left.isDown) ix -= 1;
    if (K.d.isDown || K.right.isDown) ix += 1;
    if (K.w.isDown || K.up.isDown) iy -= 1;
    if (K.s.isDown || K.down.isDown) iy += 1;
  }
  const wants = !!(ix || iy);
  scene.hug.update(wants);
  scene.dance.update(wants);
  if (scene.dance.solo) return false; // the jig drives the sprite itself
  let dir = me.dir, moved = false;
  if (wants && !scene.hug.active && !scene.dance.active) {
    const horiz = ix < 0 ? 'left' : 'right', vert = iy < 0 ? 'up' : 'down';
    if (ix && !iy) dir = horiz; else if (iy && !ix) dir = vert; else if (dir !== horiz && dir !== vert) dir = horiz;
    const len = Math.hypot(ix, iy);
    const next = moveWithCollision(scene.map, me.x, me.y, (ix / len) * SPEED * dt, (iy / len) * SPEED * dt);
    moved = next.x !== me.x || next.y !== me.y;
    me.setPosition(next.x, next.y);
  }
  me.setState(dir, moved);
  return moved;
}

/**
 * Work out who you could hug / dance with / give a flower to. `free` = nothing else
 * (door, NPC, furniture) is closer, so H/J/E should go to the partner.
 */
export function findPartners(scene, free) {
  const me = scene.me;
  scene.pairPartner = null;
  scene.giftPartner = null;
  if (scene.hug.active || scene.dance.active) return;
  if (me.pose === 'sleep') { scene.pairPartner = scene.hug.findPartner(); return; }
  if (!free || me.pose !== 'stand') return;
  scene.pairPartner = scene.hug.findPartner();
  if (scene.session.character === 'jinshi') {
    let best = GIFT_DIST;
    for (const r of scene.areaSync.remotes.values()) {
      if (!r.known || r.pose !== 'stand') continue;
      const d = Math.hypot(r.char.x - me.x, r.char.y - me.y);
      if (d < best) { best = d; scene.giftPartner = r; }
    }
  }
}

/**
 * The prompt line at the bottom. `own` is the scene's own prompt (door, NPC, furniture) or ''.
 * Hug / dance states take priority.
 */
export function showPrompt(scene, own) {
  const me = scene.me, hug = scene.hug, dance = scene.dance;
  if (uiBusy()) return hud.prompt('');
  if (hug.state === 'asked' || dance.state === 'asked') return hud.prompt('Y - Yes   N - No');
  if (dance.active) return hud.prompt(dance.solo ? 'Move to stop dancing' : 'Walk away to stop dancing');
  if (hug.active) return hud.prompt(me.pose === 'sleep' ? 'E - Get Up' : 'Walk away to let go');
  if (own) return hud.prompt(own);
  const parts = [];
  if (scene.giftPartner) parts.push('E - Give Flower');
  if (scene.pairPartner) parts.push(me.pose === 'sleep' ? 'H - Cuddle' : 'H - Hug   J - Dance');
  hud.prompt(parts.join('     '));
}

export function finishFrame(scene, time, dt, moved) {
  scene.steps.update(time, scene.me, moved, scene.areaSync.remotes);
  scene.areaSync.step(dt);
  scene.areaSync.sendState(time);
}

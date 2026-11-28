// The game's audio engine: one AudioContext, a music bus and an effects bus, mute remembered
// between visits. Browsers only allow sound after a click or key press, so unlock() is called
// from the first gesture; setMood() before that is remembered.
import { Music } from './music.js';
import { SFX } from './sfx.js';

const KEY = 'apothecary-sound';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private mode */ } };

class AudioEngine {
  constructor() {
    this.muted = !!load().muted;
    this.ctx = null;
    this.pendingMood = null;
    this.listeners = new Set();
  }

  get ready() { return !!this.ctx; }

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !this.muted) this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 2048;
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 1;
    this.master.connect(comp); comp.connect(this.analyser); this.analyser.connect(ctx.destination);
    this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.9; this.musicBus.connect(this.master);
    this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.master);
    this.music = new Music(ctx, this.musicBus);
    if (this.pendingMood) this.music.setMood(this.pendingMood);
    this.timer = setInterval(() => { if (ctx.state === 'running') this.music.tick(ctx.currentTime + 0.7); }, 180);
    if (!this.muted) ctx.resume();
  }

  setMood(name) {
    this.pendingMood = name;
    if (this.music) this.music.setMood(name);
  }

  sfx(name, opts) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const fn = SFX[name];
    if (fn) fn(this.ctx, this.sfxBus, this.ctx.currentTime + 0.005, opts);
  }

  step(surface, vol = 1, pan = 0) { this.sfx('step', { surface, vol, pan }); }

  setMuted(m) {
    this.muted = m;
    save({ muted: m });
    if (this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.08);
      if (m) setTimeout(() => { if (this.muted) this.ctx.suspend(); }, 400); else this.ctx.resume();
    }
    this.listeners.forEach((fn) => fn(m));
  }

  toggle() { this.unlock(); this.setMuted(!this.muted); }
  onChange(fn) { this.listeners.add(fn); fn(this.muted); }
}

export const audio = new AudioEngine();

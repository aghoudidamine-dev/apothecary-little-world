// Calm generative music, synthesized with the Web Audio API (no audio files).
// D major pentatonic (D E F# A B): soft plucks over slow pads, a low bass note per chord and a
// light reverb. Three moods: 'intro' (title screen), 'world' (outside), 'indoor' (house/palace).
const midiHz = (n) => 440 * Math.pow(2, (n - 69) / 12);
const SCALE = [0, 2, 4, 7, 9]; // pentatonic degrees above D
const ROOT = 62; // D4
function scaleNotes(lo, hi) {
  const out = [];
  for (let m = lo; m <= hi; m++) if (SCALE.includes((((m - ROOT) % 12) + 12) % 12)) out.push(m);
  return out;
}
// four gentle chords: Dadd9, Bm7, Gmaj7(9), Asus
const CHORDS = [[50, 57, 64, 66], [47, 54, 57, 62], [43, 50, 59, 66], [45, 52, 57, 64]];

export const MOODS = {
  intro:  { chordDur: 10, step: 1.25, play: 0.42, lo: 66, hi: 83, arp: false, bell: 0.22, pluckLen: 3.2, level: 1.0 },
  world:  { chordDur: 8,  step: 0.8,  play: 0.55, lo: 62, hi: 81, arp: true,  bell: 0.08, pluckLen: 2.4, level: 0.9 },
  indoor: { chordDur: 11, step: 1.6,  play: 0.32, lo: 57, hi: 76, arp: false, bell: 0.05, pluckLen: 3.4, level: 0.85 },
  dance:  { chordDur: 3.36, step: 0.21, play: 0.8, lo: 64, hi: 83, arp: true, bell: 0.12, pluckLen: 0.9, level: 1.0 },
  court:  { chordDur: 9,  step: 1.0,  play: 0.5,  lo: 60, hi: 79, arp: true,  bell: 0.2, pluckLen: 2.8, level: 0.9 },
};

function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function makeImpulse(ctx, seconds = 2.6) {
  const rate = ctx.sampleRate, len = Math.floor(rate * seconds);
  const buf = ctx.createBuffer(2, len, rate);
  const rand = mulberry32(99);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (rand() * 2 - 1) * Math.pow(1 - i / len, 3.2);
  }
  return buf;
}

export class Music {
  constructor(ctx, dest) {
    this.ctx = ctx;
    this.mix = ctx.createGain();
    this.mix.connect(dest);
    this.reverbIn = ctx.createGain();
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = makeImpulse(ctx);
    const rg = ctx.createGain(); rg.gain.value = 0.8;
    this.reverbIn.connect(this.reverb); this.reverb.connect(rg); rg.connect(this.mix);
    this.session = null;
    this.notesPlayed = 0;
  }

  /** Begin (or crossfade to) a mood. */
  setMood(name, at = this.ctx.currentTime) {
    if (this.session && this.session.name === name) return;
    const cfg = MOODS[name];
    if (!cfg) return;
    const old = this.session;
    if (old) {
      old.bus.gain.cancelScheduledValues(at);
      old.bus.gain.setValueAtTime(old.bus.gain.value, at);
      old.bus.gain.linearRampToValueAtTime(0, at + 1.6);
      if (typeof setTimeout === 'function') setTimeout(() => { try { old.bus.disconnect(); } catch { /* already gone */ } }, 4000);
    }
    const bus = this.ctx.createGain();
    bus.gain.setValueAtTime(0, at);
    bus.gain.linearRampToValueAtTime(cfg.level, at + 3.5);
    bus.connect(this.mix);
    const send = this.ctx.createGain(); send.gain.value = 0.55;
    bus.connect(send); send.connect(this.reverbIn);
    const t0 = at + (old ? 0.6 : 0.2);
    const notes = scaleNotes(cfg.lo, cfg.hi);
    this.session = { name, cfg, bus, t0, rng: mulberry32(name.length * 7919 + 13), nextChord: t0, nextStep: t0 + 1.0, chordCount: 0, stepN: 0, notes, mi: Math.floor(notes.length / 2) };
  }

  /** Schedule everything that should sound up to `horizon` (audio-clock seconds). */
  tick(horizon) {
    const s = this.session;
    if (!s) return;
    const { cfg } = s;
    while (s.nextChord < horizon) {
      const chord = CHORDS[s.chordCount % CHORDS.length];
      this.pad(s, s.nextChord, chord, cfg.chordDur + 3);
      this.bass(s, s.nextChord, chord[0]);
      s.chordCount++;
      s.nextChord += cfg.chordDur;
    }
    while (s.nextStep < horizon) {
      const t = s.nextStep;
      const chord = CHORDS[Math.floor(Math.max(0, t - s.t0) / cfg.chordDur) % CHORDS.length];
      if (s.rng() < cfg.play) {
        const move = [-2, -1, -1, 0, 1, 1, 2][Math.floor(s.rng() * 7)];
        s.mi = Math.min(s.notes.length - 1, Math.max(0, s.mi + move));
        const note = s.notes[s.mi];
        this.pluck(s, t, note, 0.7 + s.rng() * 0.3, cfg.pluckLen);
        if (s.rng() < cfg.bell) this.bell(s, t + 0.02, note + 12);
        if (s.rng() < 0.18) { // a small echo of the phrase
          s.mi = Math.min(s.notes.length - 1, Math.max(0, s.mi + (s.rng() < 0.5 ? -1 : 1)));
          this.pluck(s, t + cfg.step / 2, s.notes[s.mi], 0.5, cfg.pluckLen * 0.8);
        }
      }
      if (cfg.arp) { // quiet broken chord underneath
        const tone = chord[[0, 2, 1, 3][s.stepN % 4]] + 12;
        if (s.stepN % 2 === 0) this.pluck(s, t, tone, 0.32, 1.6);
      }
      s.stepN++;
      s.nextStep += cfg.step;
    }
  }

  voice(s, pan = 0) {
    const out = this.ctx.createGain();
    let last = out;
    if (this.ctx.createStereoPanner) { const p = this.ctx.createStereoPanner(); p.pan.value = pan; out.connect(p); last = p; }
    last.connect(s.bus);
    return out;
  }

  pluck(s, t, note, vel, len) {
    const c = this.ctx, v = this.voice(s, (s.rng() - 0.5) * 0.9);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.Q.value = 0.4;
    const g = c.createGain();
    const peak = 0.15 * vel;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    const o1 = c.createOscillator(); o1.type = 'triangle'; o1.frequency.value = midiHz(note);
    const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = midiHz(note) * 2;
    const g2 = c.createGain(); g2.gain.value = 0.25;
    o1.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(v);
    o1.start(t); o2.start(t); o1.stop(t + len + 0.1); o2.stop(t + len + 0.1);
    this.notesPlayed++;
  }

  bell(s, t, note) {
    const c = this.ctx, v = this.voice(s, (s.rng() - 0.5) * 1.2);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.03, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, t + 3.2);
    const o1 = c.createOscillator(); o1.frequency.value = midiHz(note);
    const o2 = c.createOscillator(); o2.frequency.value = midiHz(note) * 2.76;
    const g2 = c.createGain(); g2.gain.value = 0.18;
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(v);
    o1.start(t); o2.start(t); o1.stop(t + 3.4); o2.stop(t + 3.4);
  }

  pad(s, t, chord, dur) {
    const c = this.ctx, v = this.voice(s, 0);
    chord.forEach((note, i) => {
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900 + i * 120; f.Q.value = 0.3;
      const g = c.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.034, t + 2.6);
      g.gain.setValueAtTime(0.034, t + Math.max(2.6, dur - 3));
      g.gain.linearRampToValueAtTime(0, t + dur);
      const o1 = c.createOscillator(); o1.type = 'triangle'; o1.frequency.value = midiHz(note);
      const o2 = c.createOscillator(); o2.type = 'sine'; o2.frequency.value = midiHz(note); o2.detune.value = 7;
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(v);
      o1.start(t); o2.start(t); o1.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
    });
  }

  bass(s, t, note) {
    const c = this.ctx, v = this.voice(s, 0);
    const g = c.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.25); g.gain.exponentialRampToValueAtTime(0.001, t + 5.5);
    const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = midiHz(note);
    o.connect(g); g.connect(v); o.start(t); o.stop(t + 5.7);
  }
}

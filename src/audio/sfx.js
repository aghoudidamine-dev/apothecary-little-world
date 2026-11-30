// Small synthesized sound effects: footsteps (per surface), doors, splashes, chimes, pops.
const noiseCache = new WeakMap();
function noise(ctx) {
  let b = noiseCache.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, b);
  }
  return b;
}
function toDest(ctx, node, dest, pan = 0) {
  if (ctx.createStereoPanner && pan) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); node.connect(p); p.connect(dest); } else node.connect(dest);
}
function burst(ctx, dest, t, { type, f, q = 0.8, dur, gain, attack = 0.004, rate = 1, pan = 0, f2 }) {
  const src = ctx.createBufferSource(); src.buffer = noise(ctx); src.playbackRate.value = rate;
  const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.setValueAtTime(f, t); flt.Q.value = q;
  if (f2) flt.frequency.linearRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  src.connect(flt); flt.connect(g); toDest(ctx, g, dest, pan);
  src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.02);
}
function tone(ctx, dest, t, { f, f2, dur, gain, type = 'sine', attack = 0.005, pan = 0 }) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  o.connect(g); toDest(ctx, g, dest, pan);
  o.start(t); o.stop(t + dur + 0.02);
}

const STEP = {
  stone: { type: 'bandpass', f: 1800, q: 1.1, dur: 0.05, gain: 0.13, thump: { f: 140, dur: 0.07, gain: 0.1 } },
  wood:  { type: 'lowpass', f: 1100, q: 0.7, dur: 0.075, gain: 0.15, thump: { f: 190, dur: 0.09, gain: 0.13 } },
  grass: { type: 'bandpass', f: 3200, q: 0.6, dur: 0.12, gain: 0.09, attack: 0.025 },
  dirt:  { type: 'lowpass', f: 1700, q: 0.7, dur: 0.085, gain: 0.12, thump: { f: 110, dur: 0.07, gain: 0.07 } },
  rug:   { type: 'lowpass', f: 600, q: 0.6, dur: 0.1, gain: 0.09, thump: { f: 90, dur: 0.08, gain: 0.09 } },
};

export const SFX = {
  step(ctx, dest, t, { surface = 'stone', vol = 1, pan = 0 } = {}) {
    const p = STEP[surface] || STEP.stone, j = () => 0.85 + Math.random() * 0.3;
    burst(ctx, dest, t, { type: p.type, f: p.f * j(), q: p.q, dur: p.dur, gain: p.gain * vol * j(), attack: p.attack, rate: j(), pan });
    if (p.thump) tone(ctx, dest, t, { f: p.thump.f * j(), f2: p.thump.f * 0.5, dur: p.thump.dur, gain: p.thump.gain * vol * j(), pan });
  },
  door(ctx, dest, t) {
    tone(ctx, dest, t, { f: 95, f2: 45, dur: 0.28, gain: 0.12 });
    burst(ctx, dest, t, { type: 'bandpass', f: 380, f2: 720, q: 4, dur: 0.45, gain: 0.05, attack: 0.08 });
    burst(ctx, dest, t + 0.02, { type: 'highpass', f: 2500, dur: 0.03, gain: 0.04 });
  },
  splash(ctx, dest, t) {
    burst(ctx, dest, t, { type: 'bandpass', f: 1100, f2: 3000, q: 0.8, dur: 0.7, gain: 0.22, attack: 0.05 });
    for (let i = 0; i < 4; i++) { const f = 500 + Math.random() * 400; tone(ctx, dest, t + 0.1 + i * 0.09 + Math.random() * 0.05, { f, f2: f * 1.6, dur: 0.09, gain: 0.07 }); }
  },
  chime(ctx, dest, t) {
    [[880, 0], [1318.5, 0.11], [1760, 0.22]].forEach(([f, d], i) => tone(ctx, dest, t + d, { f, dur: 1.3 - i * 0.2, gain: 0.1 - i * 0.025 }));
  },
  hug(ctx, dest, t) {
    [[523.25, 0], [659.25, 0.16], [783.99, 0.32]].forEach(([f, d]) => tone(ctx, dest, t + d, { f, dur: 1.6, gain: 0.09, type: 'triangle' }));
  },
  rustle(ctx, dest, t) {
    burst(ctx, dest, t, { type: 'bandpass', f: 2400, f2: 1600, q: 0.7, dur: 0.28, gain: 0.1, attack: 0.05 });
    burst(ctx, dest, t + 0.12, { type: 'bandpass', f: 2800, f2: 1800, q: 0.7, dur: 0.22, gain: 0.07, attack: 0.04 });
  },
  purr(ctx, dest, t) { // low rumbling buzz, a couple of breaths long
    for (let i = 0; i < 3; i++) burst(ctx, dest, t + i * 0.55, { type: 'lowpass', f: 180, q: 3, dur: 0.45, gain: 0.16, attack: 0.15, rate: 0.25 });
  },
  mew(ctx, dest, t) {
    tone(ctx, dest, t, { f: 880, f2: 640, dur: 0.22, gain: 0.07, type: 'triangle' });
    tone(ctx, dest, t + 0.02, { f: 1320, f2: 980, dur: 0.18, gain: 0.025 });
  },
  grind(ctx, dest, t) { // pestle scraping round the mortar
    burst(ctx, dest, t, { type: 'bandpass', f: 900, f2: 1400, q: 2, dur: 0.32, gain: 0.08, attack: 0.06 });
  },
  bubble(ctx, dest, t) { const f = 300 + Math.random() * 200; tone(ctx, dest, t, { f, f2: f * 2.2, dur: 0.08, gain: 0.05 }); },
  blip(ctx, dest, t) { tone(ctx, dest, t, { f: 988, dur: 0.06, gain: 0.04, type: 'square' }); tone(ctx, dest, t + 0.07, { f: 1319, dur: 0.08, gain: 0.035, type: 'square' }); },
  gong(ctx, dest, t) {
    [[110, 0.14], [220.5, 0.05], [331, 0.03]].forEach(([f, g]) => tone(ctx, dest, t, { f, f2: f * 0.98, dur: 3.5, gain: g }));
  },
  pop(ctx, dest, t) { tone(ctx, dest, t, { f: 560, f2: 900, dur: 0.1, gain: 0.12 }); },
  ui(ctx, dest, t) { tone(ctx, dest, t, { f: 740, dur: 0.05, gain: 0.07, type: 'triangle' }); },
};

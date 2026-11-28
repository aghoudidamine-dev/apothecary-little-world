import { audio } from './audio.js';

const STEP_MS = 330;

/**
 * Footsteps for you (every step while you walk) and, quieter and panned, for the other
 * player when they walk nearby. `surfaceAt(x, y)` says what you're standing on.
 */
export class StepSounds {
  constructor(surfaceAt) {
    this.surfaceAt = surfaceAt;
    this.last = 0;
    this.remoteLast = new Map();
  }

  update(time, me, moved, remotes) {
    if (moved && me.pose === 'stand' && time - this.last > STEP_MS) {
      this.last = time;
      audio.step(this.surfaceAt(me.x, me.y), 1);
    }
    for (const [id, r] of remotes) {
      if (!r.known || !r.moving || r.pose === 'sleep' || r.pose === 'bath') continue;
      if (time - (this.remoteLast.get(id) || 0) < STEP_MS + 20) continue;
      this.remoteLast.set(id, time);
      const d = Math.hypot(r.char.x - me.x, r.char.y - me.y);
      const vol = Math.max(0, 1 - d / 280) * 0.6;
      if (vol > 0.04) audio.step(this.surfaceAt(r.char.x, r.char.y), vol, (r.char.x - me.x) / 220);
    }
  }
}

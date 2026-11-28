import './style.css';
import { runMenus } from './ui/menus.js';
import { startGame } from './game.js';
import { audio } from './audio/audio.js';

// ---- sound: music starts on the first click/key (browsers don't allow sound before that) ----
audio.setMood('intro');
const hint = document.getElementById('sound-hint');
const unlock = () => {
  audio.unlock();
  if (hint) hint.hidden = true;
  window.removeEventListener('pointerdown', unlock);
  window.removeEventListener('keydown', unlock);
};
window.addEventListener('pointerdown', unlock);
window.addEventListener('keydown', unlock);

const toggle = document.getElementById('sound-toggle');
audio.onChange((muted) => { toggle.textContent = muted ? '\u266A Sound off' : '\u266A Sound on'; toggle.setAttribute('aria-pressed', String(!muted)); });
toggle.addEventListener('click', (e) => { e.stopPropagation(); audio.toggle(); toggle.blur(); });
window.addEventListener('keydown', (e) => {
  if ((e.key === 'm' || e.key === 'M') && !e.repeat && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) audio.toggle();
});
// a soft tick on every menu button
document.addEventListener('click', (e) => { if (e.target.closest('.btn, .card, .hud-btn, .wardrobe-row')) audio.sfx('ui'); });

runMenus().then((session) => {
  document.body.classList.add('playing');
  window.__game = startGame(session); // handy for debugging in the console
  window.__session = session;
});

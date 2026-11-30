# The Apothecary's Little World (prototype)

A very small 2D pixel-art multiplayer walking prototype inspired by *The Apothecary Diaries*.
Pick Maomao or Jinshi, walk around a lively little palace village full of people, visit the Emperor, Maomao's apothecary and her cat, and share a
room with a friend using a 5-letter room code.

Not included on purpose: accounts, database, inventory, quests, combat.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:5173 in two browser windows. In window 1: PLAY, pick a character,
CREATE ROOM. In window 2: JOIN ROOM, pick the *other* character, type the code.
On the same Wi-Fi a phone or second computer can use the "Network" URL Vite prints.

`npm run dev` also runs the multiplayer relay inside Vite (path `/ws`), so no second process is needed.

**Controls:** WASD or arrow keys move, E talks to a nearby NPC or uses whatever you're next to (doors, furniture, the cat), H hug, J dance, Space/Enter continues dialogue, Enter (outside dialogue) opens a
chat box to message the other player, Esc closes dialogue/chat.

**The palace:** walk up to the palace's front door and press E to step inside. The throne hall is holding court: the Emperor (short black hair, full beard, imperial yellow robes) sits on a golden dragon throne on a raised dais, dead centre of the hall, in front of a folding screen, with bronze cranes and smoking incense burners either side. The Empress Dowager sits beside the dais, the four high consorts stand on the audience carpet, a dancer twirls before the throne, ministers kneel and bow, a band plays zithers and a drum in the left wing, guests feast in the right wing while servants hurry about with trays, and guards and court ladies keep the place busy. Everyone talks (E), and they chat among themselves. The whole hall is built around one centre line, so the door, carpet, dais, throne and every pillar pair mirror exactly. Press E by the door to leave.

**Outside** is busier too: Gaoshun, Xiaolan, Lihaku and Suiren wander about, two court ladies stroll arm in arm, servants and a porter walk their routes, shoppers haggle with the merchant and a fisher sits by the pond. People stop to talk to each other in speech bubbles and say things as you pass. Birds fly over, butterflies flit about the garden, koi and ducks swim in the pond, cherry petals fall, and smoke rises from the chimneys.

**The apothecary (east house):** Maomao's workshop. Open the hundred-drawer medicine cabinets (E) for notes on real herbs, grind herbs with the mortar and pestle at the work table (your partner sees it), stir the bubbling pot on the stove, read her notes and peek at her "do not touch" shelf. Maomao the cat (a calico, the medical office's official rat-catcher) wanders about, sits, grooms, naps on her cushion, chases the occasional mouse, and loves being petted (E next to her); she follows you for a bit afterwards.

**Home:** the west house (reached by the dirt path from the courtyard) is your shared home. Walk up to its door and press E to go inside. The living room has a tea table, bookshelf, herb cabinet and the wardrobe; the bedroom (top-left, with the stove) has the bed; below it is the stone bathroom with the green pool; and the two-stall toilet room is on the right. Online sync works inside just like outside (chat and flowers too).
- **Wardrobe:** in the bedroom, next to the stove. E beside it opens a pop-up list of your 3 outfits (click, 1-3, or arrows + Enter). The other player sees the change live and it stays when you leave.
- **Sleep:** E beside the bed tucks you in with your head on your own pillow, eyes closed (Maomao left, Jinshi right); both of you can sleep at once. E again to get up.
- **Bath:** E beside the pool soaks you in it, head and shoulders above the water; both of you can soak together. E again to get out. You can chat while sleeping or soaking.
- **TV:** in the top-right of the living room. Stand below the couch and press E to sit and watch chibi Maomao and chibi Jinshi play badminton, with a live score. Both of you can sit together, and you both see the same match (it runs off the clock). Space cheers, E gets up.
- The bathroom towels, the toilets and the sink are decoration only.

**Hugging:** stand next to the other player and press **H** to ask for a hug. They get "wants a hug! Y = yes, N = no". On yes you're shown in one embrace: Maomao in front, Jinshi resting his chin on her head with his arms wrapped round her, eyes closed and blushing, giving a little squeeze now and then, with hearts floating up. If both of you press H at the same time it counts as a yes. Walk away (either of you) and the hug lets go for both. If you're both asleep in the bed, **H** asks for a cuddle instead: heads together on the pillows, his arm over her on the quilt; E gets you up. The pictures use whatever outfit each of you is wearing. Works everywhere: outside, at home, in the palace and in the apothecary.

**Dancing:** press **J** next to the other player to ask them to dance (Y / N, same as hugging). You dance together in a loop of steps, a twirl under his arm and a dip, swaying across the floor and turning to swap sides, with music notes and a faster tune. Walk away to stop. Press J with nobody nearby for a happy little dance on your own.

## Sound

All audio is synthesized in the browser (Web Audio), so there are no sound files.
- **Music:** a calm D-pentatonic tune on the title screen, a gentle loop outside, and a softer, slower one indoors. It starts on your first click or key press (browsers don't allow sound before that).
- **Footsteps:** they change with the ground (stone plaza, grass, dirt paths, wooden floor, rug, bathroom stone). You also hear the other player's footsteps, quieter and panned left/right.
- **Other sounds:** doors, a splash in the bath, a chime for flowers and hugs, a rustle at the wardrobe, a pop for chat messages and a soft tick on menu buttons.
- **Mute:** the "Sound on/off" button (bottom right) or the **M** key. The choice is remembered.

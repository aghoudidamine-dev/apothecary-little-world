// The throne hall's court: who is where, what they do and what they say. All lines are
// original flavour text, not transcribed from any book, manga or show.
const T = 16;
const at = (tx, ty, dy = 14) => ({ x: tx * T + 8, y: ty * T + dy });

export const INTERIOR_DIALOGUE = {
  emperor: [
    'You may rise. Few visitors make it this far into the palace.',
    'I hear the medical office has a new official. Four legs, very good with mice. I gave her a title myself.',
    'A quiet court is a well-run court. See that it stays that way.',
  ],
  empress_dowager: [
    'My son says little, but he listens more than people give him credit for.',
    'Sit if you are tired. These halls are longer than they look.',
  ],
  gyokuyou: [
    "It's nice to see a new face around here. The court can be lonely.",
    'My daughter is asleep just through that door, so do keep your voice down.',
  ],
  lihua: [
    'I have little patience for idle chatter, so make your visit brief.',
    'Mind your manners in the throne room. Not everyone here will forgive a misstep.',
  ],
  lishu: [
    "Oh! I didn't hear you come in.",
    'Everyone here is kinder than they first seem. Well, mostly.',
  ],
  ah_duo: [
    'I keep watch, even here. Old habits.',
    "Some say I don't belong in silk. I'd say the same about a sword in a garden.",
  ],
};

export const PALACE_COURT = [
  // the dais
  { id: 'emperor', key: 'emperor', name: 'THE EMPEROR', x: 24 * T + 8, y: 90, behavior: 'sit', crop: 21, depth: 97, talkDist: 54, lines: INTERIOR_DIALOGUE.emperor },
  { id: 'attendant_l', key: 'eunuch2', name: 'EUNUCH', ...at(21, 6, 12), dir: 'down', behavior: 'idle', looks: ['down', 'right'], depth: 99,
    lines: ['His Majesty is listening. Speak clearly.'] },
  { id: 'attendant_r', key: 'eunuch2', name: 'EUNUCH', ...at(27, 6, 12), dir: 'down', behavior: 'idle', looks: ['down', 'left'],
    lines: ['The next audience is at the hour of the snake.'] },
  { id: 'empress_dowager', key: 'empress_dowager', name: 'EMPRESS DOWAGER', x: 15 * T, y: 111, behavior: 'sit', crop: 21, depth: 113, talkDist: 34, lines: INTERIOR_DIALOGUE.empress_dowager },
  { id: 'dowager_maid', key: 'court_lady', name: 'LADY-IN-WAITING', ...at(13, 7), dir: 'right', behavior: 'idle', looks: ['right', 'down'], carry: 'fan',
    lines: ['Her Majesty prefers her tea lukewarm. Do not ask why.'] },
  // the four high consorts on the audience carpet
  { id: 'gyokuyou', key: 'gyokuyou', name: 'GYOKUYOU', ...at(20, 9), dir: 'right', behavior: 'idle', looks: ['right', 'down'], lines: INTERIOR_DIALOGUE.gyokuyou },
  { id: 'lihua', key: 'lihua', name: 'LIHUA', ...at(19, 11), dir: 'up', behavior: 'idle', looks: ['up', 'right'], lines: INTERIOR_DIALOGUE.lihua },
  { id: 'lishu', key: 'lishu', name: 'LISHU', ...at(28, 9), dir: 'left', behavior: 'idle', looks: ['left', 'down'], lines: INTERIOR_DIALOGUE.lishu },
  { id: 'ah_duo', key: 'ah_duo', name: 'AH DUO', ...at(29, 11), dir: 'up', behavior: 'idle', looks: ['up', 'left'], lines: INTERIOR_DIALOGUE.ah_duo },
  // a dancer performing before the throne
  { id: 'dancer', key: 'dancer', name: 'DANCER', ...at(24, 11), dir: 'down', behavior: 'dance',
    lines: ['Did you see the last spin? I nearly flew into a minister!'] },
  // ministers kneeling on the carpet, bowing now and then
  ...[[22, 15], [26, 15], [22, 17], [26, 17]].map(([x, y], i) => ({ id: 'minister' + i, key: i % 2 ? 'minister2' : 'minister', name: 'MINISTER', ...at(x, y), dir: 'up', behavior: 'kneel', bow: true,
    lines: [['...and so the grain tax from the southern provinces...', 'Long live His Majesty!', 'My knees are not what they used to be.', 'I have been waiting since dawn to present this scroll.'][i]] })),
  // the court band in the left wing
  { id: 'musician0', key: 'musician', name: 'MUSICIAN', x: 8 * T, y: 13 * T + 14, behavior: 'play', dir: 'down', crop: 20, lines: ['This piece is called "Spring Rain on the Lotus Pond". Can you hear the drops?'] },
  { id: 'musician1', key: 'court_lady2', name: 'MUSICIAN', x: 12 * T, y: 13 * T + 14, behavior: 'play', dir: 'down', crop: 20 },
  { id: 'musician2', key: 'court_lady3', name: 'MUSICIAN', x: 8 * T, y: 18 * T + 14, behavior: 'play', dir: 'down', crop: 20 },
  { id: 'musician3', key: 'musician', name: 'MUSICIAN', x: 12 * T, y: 18 * T + 14, behavior: 'play', dir: 'down', crop: 20, lines: ['We have played this one forty times today. His Majesty likes it.'] },
  { id: 'drummer', key: 'eunuch', name: 'DRUMMER', ...at(14, 16), dir: 'down', behavior: 'play' },
  // banquet guests and the servants keeping them fed
  { id: 'guest0', key: 'minister2', name: 'GUEST', x: 35 * T + 8, y: 13 * T + 14, behavior: 'sit', dir: 'down', crop: 20, lines: ['The duck is excellent. Do not tell the cook I said so; he will raise his prices.'] },
  { id: 'guest1', key: 'court_lady2', name: 'GUEST', x: 40 * T + 8, y: 13 * T + 14, behavior: 'sit', dir: 'down', crop: 20 },
  { id: 'guest2', key: 'minister', name: 'GUEST', x: 35 * T + 8, y: 18 * T + 14, behavior: 'sit', dir: 'down', crop: 20 },
  { id: 'guest3', key: 'court_lady', name: 'GUEST', x: 40 * T + 8, y: 18 * T + 14, behavior: 'sit', dir: 'down', crop: 20, lines: ['I am only eating the peaches. For my health.'] },
  { id: 'server0', key: 'eunuch', name: 'SERVANT', ...at(37, 24), behavior: 'patrol', carry: 'tray', speed: 30,
    path: [[37 * T + 8, 24 * T + 8], [33 * T + 8, 16 * T + 12], [43 * T + 8, 16 * T + 12], [43 * T + 8, 21 * T + 12], [37 * T + 8, 24 * T + 8]],
    lines: ['Excuse me, hot soup!'], barks: ['Hot soup, mind your sleeves!', 'More wine for the east table!'] },
  { id: 'server1', key: 'servant', name: 'SERVANT', ...at(44, 22), behavior: 'patrol', carry: 'tray', speed: 26,
    path: [[44 * T + 8, 22 * T + 8], [38 * T + 8, 12 * T + 10], [32 * T + 8, 21 * T + 12], [44 * T + 8, 22 * T + 8]],
    lines: ['The peaches go to the consorts first. Always.'] },
  // guards at the door and down the hall
  { id: 'pguard0', key: 'palace_guard', name: 'GUARD', ...at(20, 33), dir: 'right', behavior: 'idle', looks: ['right', 'up'], lines: ['Bow when you reach the carpet.'] },
  { id: 'pguard1', key: 'palace_guard', name: 'GUARD', ...at(28, 33), dir: 'left', behavior: 'idle', looks: ['left', 'up'], lines: ['No running in the hall.'] },
  { id: 'pguard2', key: 'guard', name: 'GUARD', ...at(19, 23), dir: 'right', behavior: 'idle', looks: ['right'] },
  { id: 'pguard3', key: 'guard', name: 'GUARD', ...at(29, 23), dir: 'left', behavior: 'idle', looks: ['left'] },
  // court ladies strolling in the lower left wing, and one sweeping
  { id: 'cl_a', key: 'court_lady3', name: 'COURT LADY', ...at(6, 25), behavior: 'patrol', speed: 18,
    path: [[6 * T, 25 * T + 8], [15 * T, 25 * T + 8], [15 * T, 30 * T + 8], [6 * T, 30 * T + 8]], lines: ['We are on our way to see the consorts. Very important business. Gossip, mostly.'] },
  { id: 'cl_b', key: 'court_lady', name: 'COURT LADY', ...at(6, 26), behavior: 'follow', leader: 'cl_a', dx: 10, dy: 2, carry: 'fan' },
  { id: 'sweeper', key: 'servant', name: 'MAID', ...at(36, 29), behavior: 'sweep', carry: 'broom', lines: ['Every speck of dust in this hall has a name. I have met them all.'] },
  { id: 'scribe', key: 'eunuch', name: 'SCRIBE', ...at(30, 9), dir: 'left', behavior: 'idle', carry: 'scroll', looks: ['left', 'up'], lines: ['I write down everything His Majesty says. Everything.'] },
];

export const PALACE_CHATS = [
  { a: 'gyokuyou', b: 'lihua', every: 13000, lines: [[0, 'Your hairpin is lovely today.'], [1, 'It is the same one as yesterday.'], [0, 'Then it was lovely yesterday too.']] },
  { a: 'lishu', b: 'ah_duo', every: 15000, lines: [[0, 'Lady Ah Duo, will you teach me to ride?'], [1, 'If you promise not to scream at the horse.'], [0, 'I promise! Mostly.']] },
  { a: 'emperor', b: 'attendant_l', every: 18000, lines: [[1, 'Your Majesty, the ministers await.'], [0, 'Let them wait. The music is good.']] },
  { a: 'empress_dowager', b: 'dowager_maid', every: 20000, lines: [[0, 'Is the tea ready?'], [1, 'Lukewarm, as you like it, Your Majesty.']] },
  { a: 'guest0', b: 'server0', every: 12000, lines: [[0, 'More of the duck, please.'], [1, 'At once, my lord.']] },
  { a: 'cl_a', b: 'cl_b', every: 11000, lines: [[0, 'They say the Emperor smiled today.'], [1, 'No! Twice in one month?']] },
  { a: 'scribe', b: 'lishu', every: 19000, lines: [[0, 'Shall I write that down, Consort?'], [1, 'Please do not write that down.']] },
  { a: 'pguard0', b: 'pguard1', every: 22000, lines: [[0, 'Long day.'], [1, 'They are all long days.']] },
];

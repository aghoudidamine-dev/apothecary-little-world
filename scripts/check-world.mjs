// Sanity checks for the map: spawns are walkable, NPCs are reachable, no sealed-off areas.
import assert from 'node:assert/strict';
import { buildMap, W, H, TILE, SPAWNS, G, HOME_DOOR, HOME_RETURN } from '../src/world/mapData.js';
import { buildHomeMap, ENTRY_SPAWN, WARDROBE_SPOT, DOOR_SPOT, ROOM_SPOTS, WAKE_SPOT, BATH_EXIT, TOWEL_SPOT, SINK_SPOT } from '../src/world/homeMap.js';
import { isBlockedBox, moveWithCollision } from '../src/world/collision.js';

const map = buildMap();
const idx = (x, y) => y * W + x;

for (const [name, s] of Object.entries(SPAWNS)) {
  assert.equal(isBlockedBox(map, s.x, s.y), false, `${name} spawn is blocked`);
}

// flood fill from Maomao's spawn over walkable tiles
const start = { x: Math.floor(SPAWNS.maomao.x / TILE), y: Math.floor(SPAWNS.maomao.y / TILE) };
const seen = new Uint8Array(W * H);
const q = [start]; seen[idx(start.x, start.y)] = 1;
while (q.length) {
  const { x, y } = q.pop();
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    if (seen[idx(nx, ny)] || map.blocked[idx(nx, ny)]) continue;
    seen[idx(nx, ny)] = 1; q.push({ x: nx, y: ny });
  }
}
assert.equal(seen[idx(SPAWNS.jinshi.x / TILE | 0, SPAWNS.jinshi.y / TILE | 0)], 1, 'Jinshi spawn not connected');
for (const n of map.npcs) {
  const reachable = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen[idx(n.tx + dx, n.ty + dy)]);
  assert.ok(reachable, `NPC ${n.id} can't be reached`);
}
for (const [name, pt] of Object.entries({ HOME_DOOR, HOME_RETURN })) {
  assert.equal(isBlockedBox(map, pt.x, pt.y), false, `${name} is blocked`);
  assert.equal(seen[idx(Math.floor(pt.x / TILE), Math.floor(pt.y / TILE))], 1, `${name} not reachable`);
}
// home interior: spawn, door and wardrobe standing spot are walkable and connected
const home = buildHomeMap();
for (const [name, pt] of Object.entries({ ENTRY_SPAWN, WARDROBE_SPOT, DOOR_SPOT, TOWEL_SPOT, SINK_SPOT, ...ROOM_SPOTS })) {
  assert.equal(isBlockedBox(home, pt.x, pt.y), false, `home ${name} is blocked`);
}
let walkable = 0, orphan = 0;
for (let i = 0; i < W * H; i++) {
  if (!map.blocked[i]) { walkable++; if (!seen[i]) orphan++; }
}
console.log(`tiles: ${W}x${H}, walkable: ${walkable}, sealed-off walkable tiles: ${orphan}`);
console.log(`objects: ${map.objects.length}, decor: ${map.decor.length}, npcs: ${map.npcs.length}`);

// collision: can't walk into water / palace / a tree, can slide along a wall
let p = { x: 8 * TILE, y: 18 * TILE };
for (let i = 0; i < 200; i++) p = moveWithCollision(map, p.x, p.y, 0, 1); // walk south into the pond
assert.ok(map.ground[idx(Math.floor(p.x / TILE), Math.floor((p.y - 0.01) / TILE))] !== G.WATER, 'walked into water');
p = { x: 27 * TILE, y: 14 * TILE };
for (let i = 0; i < 200; i++) p = moveWithCollision(map, p.x, p.y, 0, -1); // walk north into palace
assert.ok(p.y >= 13 * TILE, 'walked into palace');
for (const c of ['maomao', 'jinshi']) for (const [name, pt] of Object.entries({ wake: WAKE_SPOT[c], bathExit: BATH_EXIT[c] })) assert.equal(isBlockedBox(home, pt.x, pt.y), false, `home ${c} ${name} is blocked`);
const hseen = new Uint8Array(home.W * home.H);
const hq = [{ x: Math.floor(ENTRY_SPAWN.x / TILE), y: Math.floor(ENTRY_SPAWN.y / TILE) }]; hseen[hq[0].y * home.W + hq[0].x] = 1;
while (hq.length) { const { x, y } = hq.pop(); for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) { const nx = x+dx, ny = y+dy; if (nx<0||ny<0||nx>=home.W||ny>=home.H) continue; const i = ny*home.W+nx; if (hseen[i]||home.blocked[i]) continue; hseen[i]=1; hq.push({x:nx,y:ny}); } }
for (const [name, pt] of Object.entries({ WARDROBE_SPOT, DOOR_SPOT, TOWEL_SPOT, SINK_SPOT, ...ROOM_SPOTS, wake: WAKE_SPOT.maomao, wake2: WAKE_SPOT.jinshi, exit: BATH_EXIT.maomao, exit2: BATH_EXIT.jinshi })) assert.equal(hseen[Math.floor(pt.y / TILE) * home.W + Math.floor(pt.x / TILE)], 1, `home ${name} not reachable`);
console.log('world checks: OK');

// ---- palace hall: everything about the centre line really is centred ----
import { buildInteriorMap, CENTER_X, ENTRY_SPAWN as P_SPAWN, DOOR_SPOT as P_DOOR } from '../src/world/interiorMap.js';
import { PALACE_COURT } from '../src/world/interiorNpcs.js';
const hall = buildInteriorMap();
assert.equal(hall.W * TILE / 2, CENTER_X, 'hall centre column is not the middle of the hall');
const centreOf = (o) => (o.tx + o.w / 2) * TILE;
for (const f of ['p_throne', 'p_screen']) assert.equal(centreOf(hall.objects.find((o) => o.frame === f)), CENTER_X, `${f} is not centred`);
assert.equal(P_DOOR.x, CENTER_X, 'hall door not centred');
assert.equal(PALACE_COURT.find((n) => n.id === 'emperor').x, CENTER_X, 'the Emperor is not on the centre line');
// every pillar / banner / vase / lantern / crane / burner has a mirror twin
for (const frame of ['p_pillar', 'p_banner', 'p_vase', 'p_lantern', 'p_crane', 'p_ding']) {
  const xs = hall.objects.filter((o) => o.frame === frame).map((o) => `${2 * CENTER_X - centreOf(o)},${o.ty}`);
  const set = new Set(hall.objects.filter((o) => o.frame === frame).map((o) => `${centreOf(o)},${o.ty}`));
  for (const k of xs) assert.ok(set.has(k), `${frame} at mirror ${k} has no twin`);
}
assert.equal(isBlockedBox(hall, P_SPAWN.x, P_SPAWN.y), false, 'hall spawn blocked');

// ---- apothecary: spawn, door, grind spots and the cat's bed are reachable ----
import { buildApothecaryMap, GRIND_SPOT, CAT_BED, ENTRY_SPAWN as A_SPAWN, DOOR_SPOT as A_DOOR } from '../src/world/apothecaryMap.js';
import { TV_EXIT, TV_SEAT } from '../src/world/homeMap.js';
import { APOTHECARY_DOOR, APOTHECARY_RETURN } from '../src/world/mapData.js';
const apo = buildApothecaryMap();
const flood = (m, s) => { const seen = new Uint8Array(m.W * m.H); const q = [[Math.floor(s.x / TILE), Math.floor((s.y - 1) / TILE)]]; seen[q[0][1] * m.W + q[0][0]] = 1;
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= m.W || ny >= m.H) continue; const i = ny * m.W + nx; if (seen[i] || m.blocked[i]) continue; seen[i] = 1; q.push([nx, ny]); } }
  return (p) => seen[Math.floor((p.y - 1) / TILE) * m.W + Math.floor(p.x / TILE)] === 1; };
const apoReach = flood(apo, A_SPAWN);
for (const [name, pt] of Object.entries({ A_DOOR, CAT_BED, grindM: GRIND_SPOT.maomao, grindJ: GRIND_SPOT.jinshi })) {
  assert.equal(isBlockedBox(apo, pt.x, pt.y), false, `apothecary ${name} blocked`);
  assert.ok(apoReach(pt), `apothecary ${name} unreachable`);
}
for (const [name, pt] of Object.entries({ APOTHECARY_DOOR, APOTHECARY_RETURN })) assert.equal(isBlockedBox(map, pt.x, pt.y), false, `${name} blocked`);
for (const c of ['maomao', 'jinshi']) assert.equal(isBlockedBox(home, TV_EXIT[c].x, TV_EXIT[c].y), false, `home TV exit for ${c} blocked`);
assert.ok(TV_SEAT.maomao.x < TV_SEAT.jinshi.x, 'TV seats');
console.log('palace + apothecary checks: OK');

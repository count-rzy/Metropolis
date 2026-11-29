/* Run with Node.js; development tests only. No packages required. */
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const path = require('node:path');
const { performance } = require('node:perf_hooks');
global.window = global;
for (const file of ['js/utils/utils.js', 'js/city/world.js', 'js/transport/pathfinder.js', 'js/transport/traffic.js', 'js/simulation/simulation.js', 'js/core/storage.js']) vm.runInThisContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), { filename: file });
const M = global.Metro;
let tests = 0;
function test(name, fn) { fn(); console.log(`PASS ${name}`); tests++; }
function advance(sim, seconds) { for (let i = 0; i < seconds * 30; i++) sim.update(1 / 30); }
function assertSpacing(sim) {
  const lanes = new Map();
  for (const v of sim.traffic.vehicles.filter(v => !v.turn)) {
    const key = `${v.from}:${v.to}:${v.mode === 'metro'}`;
    if (!lanes.has(key)) lanes.set(key, []); lanes.get(key).push(v);
  }
  for (const lane of lanes.values()) {
    lane.sort((a, b) => a.pos - b.pos);
    for (let i = 1; i < lane.length; i++) {
      const gap = lane[i].pos - lane[i - 1].pos - (M.TYPES[lane[i].mode].length + M.TYPES[lane[i - 1].mode].length) / 2;
      assert.ok(gap >= 4.5, `Vehicle overlap ${lane[i].id}/${lane[i - 1].id}; gap=${gap.toFixed(2)}`);
    }
  }
}
function assertBodies(sim) {
  const grid = new Map();
  function overlaps(a, b) {
    const dx = b.p.x - a.p.x, dy = b.p.y - a.p.y;
    for (const angle of [a.p.angle, a.p.angle + Math.PI / 2, b.p.angle, b.p.angle + Math.PI / 2]) {
      const x = Math.cos(angle), y = Math.sin(angle);
      const radius = body => Math.abs(Math.cos(body.p.angle) * x + Math.sin(body.p.angle) * y) * body.length / 2 + Math.abs(-Math.sin(body.p.angle) * x + Math.cos(body.p.angle) * y) * body.width / 2;
      if (Math.abs(dx * x + dy * y) >= radius(a) + radius(b) - .05) return false;
    }
    return true;
  }
  for (const v of sim.traffic.vehicles) {
    const p = sim.traffic.point(v), x = Math.floor(p.x / 50), y = Math.floor(p.y / 50), layer = v.mode === 'metro' ? 1 : 0, body = { ...M.TYPES[v.mode], p, v };
    for (let xx = x - 1; xx <= x + 1; xx++) for (let yy = y - 1; yy <= y + 1; yy++) for (const other of grid.get(`${xx}:${yy}:${layer}`) || []) {
      assert.ok(!overlaps(body, other), `Body overlap ${v.id} (${v.mode}, ${v.turn ? 'turn' : 'lane'}) / ${other.v.id} (${other.v.mode}, ${other.v.turn ? 'turn' : 'lane'}) at ${sim.elapsed.toFixed(2)}s`);
    }
    const key = `${x}:${y}:${layer}`; if (!grid.has(key)) grid.set(key, []); grid.get(key).push(body);
  }
}
const sim = new M.Simulation(); sim.random = M.rng(123); sim.autoEvents = false;
test('city has 140 junctions, bridges and 200+ vehicles', () => {
  assert.equal(sim.world.nodes.length, 140); assert.ok(sim.world.edges.filter(e => e.bridge).length >= 3); assert.ok(sim.traffic.vehicles.length >= 260); assert.ok(sim.traffic.vehicles.some(v => v.mode === 'tram')); assert.ok(sim.traffic.vehicles.some(v => v.mode === 'metro'));
});
test('A* routes use connected, open road segments', () => {
  const pf = sim.traffic.pathfinder, route = pf.find(0, 139); assert.ok(route.length > 2);
  for (let i = 1; i < route.length; i++) assert.ok(sim.world.edgeBetween(route[i - 1], route[i]).built);
  const blocked = sim.world.edgeBetween(route[2], route[3]); blocked.closed = true; sim.world.rebuild();
  const detour = pf.find(0, 139); assert.ok(detour.length); assert.ok(!detour.some((n, i) => i && sim.world.edgeBetween(detour[i - 1], n).id === blocked.id));
  blocked.closed = false; sim.world.rebuild();
});
const began = performance.now();
test('120 seconds of traffic maintain lane separation and finite positions', () => {
  for (let i = 0; i < 120; i++) { advance(sim, 1); assertSpacing(sim); }
  for (const v of sim.traffic.vehicles) { const p = sim.traffic.point(v); assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y)); assert.ok(v.pos >= 0 && v.pos <= 160); }
  assert.ok(sim.trips > 0); assert.ok(sim.delivered > 0, 'passengers should reach their destinations'); assert.ok(sim.boarded > sim.delivered);
});
test('boarding earns fares; maintenance spends actual budget', () => { assert.ok(sim.income > 0); assert.ok(sim.expenses > 0); assert.ok(Math.abs(sim.budget - (325000 + sim.income - sim.expenses)) < .001); });
test('rain and snow reduce speed limits', () => { sim.weather = 'clear'; assert.equal(sim.weatherFactor, 1); sim.weather = 'snow'; assert.equal(sim.weatherFactor, .5); sim.weather = 'rain'; assert.equal(sim.weatherFactor, .78); sim.weather = 'clear'; });
test('road building, removal, bus lanes and speed edits have costs', () => {
  const edge = sim.world.edges.find(e => !e.built), budget = sim.budget;
  assert.ok(sim.editRoad(edge, 'road')); assert.ok(edge.built); assert.equal(sim.budget, budget - 2500);
  sim.editRoad(edge, 'buslane'); assert.ok(edge.busLane); const limit = edge.limit; sim.editRoad(edge, 'speed'); assert.notEqual(edge.limit, limit);
  sim.editRoad(edge, 'bulldoze'); assert.equal(edge.built, false);
});
test('accident blocks routing and paid repair reopens the road', () => {
  const event = sim.createEvent('accident'), edge = sim.world.edges[event.edgeId], budget = sim.budget;
  assert.ok(edge.eventUntil > sim.elapsed); assert.ok(!sim.world.adj[edge.a].some(a => a.edge.id === edge.id));
  assert.ok(sim.resolveEvent(event.id)); assert.equal(sim.budget, budget - 750); assert.equal(edge.eventUntil, 0); assert.ok(sim.world.adj[edge.a].some(a => a.edge.id === edge.id));
});
test('all six incident types have a physical effect', () => {
  for (const type of ['roadworks', 'closure', 'signalFailure', 'breakdown', 'emergency']) {
    const event = sim.createEvent(type); assert.ok(event, type);
    if (type === 'roadworks' || type === 'closure') assert.ok(sim.world.edges[event.edgeId].eventUntil > sim.elapsed);
    if (type === 'signalFailure') assert.ok(sim.world.nodes[event.node].brokenUntil > sim.elapsed);
    if (type === 'breakdown') assert.ok(sim.traffic.vehicles.find(v => v.id === event.vehicleId).brokenUntil > sim.elapsed);
    if (type === 'emergency') assert.ok(sim.traffic.vehicles.some(v => v.id === event.vehicleId && v.mode === 'emergency'));
    sim.resolveEvent(event.id, false);
  }
});
test('route creation, reassignment and stop removal keep valid destinations', () => {
  const initial = sim.world.routes.length, budget = sim.budget;
  const route = sim.addRoute('bus', [0, 1, 2], 'Test line'); assert.equal(sim.world.routes.length, initial + 1); assert.equal(sim.budget, budget - 7000); assert.ok(sim.traffic.vehicles.some(v => v.routeId === route.id));
  route.fleet = 4; sim.traffic.syncFleet(); advance(sim, 8); assert.equal(sim.traffic.vehicles.filter(v => v.routeId === route.id).length, 4);
  sim.removeStop(1); assert.ok(sim.world.routes.every(r => !r.stops.includes(1))); assert.ok(sim.world.stops.every(s => s.queue.every(p => p.destination !== 1))); advance(sim, 5); assertSpacing(sim);
});
test('JSON round trip preserves vehicles, passengers, budget, incidents and clock', () => {
  const data = JSON.parse(JSON.stringify(sim.serialize())); M.Storage.validate(data); const restored = M.Simulation.restore(data);
  assert.equal(restored.traffic.vehicles.length, sim.traffic.vehicles.length); assert.equal(restored.boarded, sim.boarded); assert.equal(restored.budget, sim.budget); assert.equal(restored.minutes, sim.minutes);
  advance(restored, 15); assertSpacing(restored); assert.ok(restored.minutes > sim.minutes);
});
test('invalid imports reject bad geometry, references, numbers and HTML colors', () => {
  const base = sim.serialize();
  for (const corrupt of [d => d.version = 99, d => d.world.nodes[0].x = NaN, d => d.world.edges[0].b = 999, d => d.vehicles[0].passengers = [{ id: 1, since: 0, destination: 9999 }], d => d.world.routes[0].color = 'red; color: red', d => d.minutes = 'bad', d => d.world.routes[0].stops = [9999], d => d.vehicles[0].path = null]) {
    const data = JSON.parse(JSON.stringify(base)); corrupt(data); assert.throws(() => M.Storage.validate(data), /invalidSave/);
  }
});
test('scenarios implement victory and failure conditions', () => {
  const s = new M.Simulation('gridlock'); s.metrics.congestion = 20; s.metrics.avgSpeed = 25; s.checkScenario(16); assert.equal(s.result, 'won');
  const snow = new M.Simulation('snow'); assert.equal(snow.weather, 'snow'); snow.elapsed = 241; snow.metrics.satisfaction = 80; snow.checkScenario(2); assert.equal(snow.result, 'won');
  const transit = new M.Simulation('transit'); transit.delivered = 100; transit.metrics.transit = 14; transit.checkScenario(16); assert.equal(transit.result, 'won');
  const loss = new M.Simulation('transit'); loss.budget = -1; loss.checkScenario(2); assert.equal(loss.result, 'lost');
});
test('untrusted imports reject inherited references, unsafe keys, turns and deep objects', () => {
  const base = JSON.stringify(sim.serialize());
  const corruptions = [
    d => d.world.edges[0].a = '0',
    d => d.world.stops[0].node = 'constructor',
    d => d.vehicles[0].path = ['toString'],
    d => d.vehicles[0].destination = 'toString',
    d => d.world.routes[0].id = -1,
    d => d.world.nextStopId = 1.5,
    d => d.vehicles[0].waitingSeconds = '100',
    d => d.extra = JSON.parse('{"__proto__":{"polluted":true}}'),
    d => { d.extra = {}; let node = d.extra; for (let i = 0; i < 22; i++) node = node.child = {}; },
    d => { const v = d.vehicles.find(v => v.turn); assert.ok(v); v.turn.next = v.turn.node; }
  ];
  for (const corrupt of corruptions) { const data = JSON.parse(base); corrupt(data); assert.throws(() => M.Simulation.restore(data), /invalidSave/); }
  assert.equal({}.polluted, undefined); M.Storage.validate(JSON.parse(base));
});
test('local save slots tolerate corrupt roots and reject arbitrary property names', () => {
  const values = new Map();
  global.localStorage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)), removeItem: key => values.delete(key) };
  try {
    for (const raw of ['null', '[]', '7', '"text"', '{']) { localStorage.setItem(M.Storage.key, raw); assert.deepEqual(M.Storage.list(), {}); M.Storage.save('1', sim); assert.ok(M.Storage.list()['1']); }
    localStorage.setItem(M.Storage.key, '{"__proto__":{"polluted":true},"constructor":{}}'); assert.deepEqual(M.Storage.list(), {});
    assert.throws(() => M.Storage.save('__proto__', sim), /invalidSave/); assert.throws(() => M.Storage.remove('constructor'), /invalidSave/);
  } finally { delete global.localStorage; }
});
test('turns and opposing lanes keep full vehicle bodies separated', () => {
  const stress = new M.Simulation(); stress.autoEvents = false;
  for (let i = 0; i < 1800; i++) { stress.update(1 / 30); if (i % 3 === 0) assertBodies(stress); }
});
test('dedicated transit lanes reserve capacity and metro ignores surface closures', () => {
  const s = new M.Simulation(), edge = s.world.edges.find(e => e.built && !e.bridge);
  edge.busLane = true; s.world.rebuild();
  const privatePath = s.traffic.pathfinder.find(edge.a, edge.b, 'car');
  assert.ok(privatePath.length > 2); assert.deepEqual(s.traffic.pathfinder.find(edge.a, edge.b, 'bus'), [edge.a, edge.b]);
  edge.closed = true; s.world.rebuild(); assert.deepEqual(s.traffic.pathfinder.find(edge.a, edge.b, 'metro'), [edge.a, edge.b]);
});
test('A* avoids a heavily congested direct segment', () => {
  const s = new M.Simulation(), edge = s.world.edges.find(e => e.built && !e.bridge && e.a === 30);
  edge.density = 100; s.traffic.pathfinder.cache.clear(); const path = s.traffic.pathfinder.find(edge.a, edge.b);
  assert.ok(path.length > 2); assert.ok(!path.some((n, i) => i && s.world.edgeBetween(path[i - 1], n).id === edge.id));
});
test('line headways impose real departure holds', () => {
  const s = new M.Simulation(), route = s.world.routes[0], v = s.traffic.vehicles.find(v => v.routeId === route.id);
  v.to = s.world.stops.find(stop => stop.id === route.stops[v.stopIndex]).node;
  const stopId = route.stops[v.stopIndex]; route.interval = 20; route.lastDepartures = { [stopId]: s.elapsed + 10 };
  s.traffic.board(v); assert.ok(v.dwell >= 50); assert.ok(route.lastDepartures[stopId] >= 50);
});
test('700-vehicle load keeps finite state, body separation and valid saves', () => {
  const s = new M.Simulation(); s.autoEvents = false; s.density = 700; s.traffic = new M.Traffic(s); s.traffic.initialize(700);
  assert.ok(s.traffic.vehicles.length >= 700);
  const start = performance.now();
  for (let i = 0; i < 900; i++) { s.update(1 / 30); if (i % 30 === 0) { assertSpacing(s); assertBodies(s); } }
  M.Storage.validate(JSON.parse(JSON.stringify(s.serialize())));
  console.log(`  Load measurement: ${s.traffic.vehicles.length} vehicles, 900 fixed steps in ${((performance.now() - start) / 1000).toFixed(2)}s (Node.js, not browser FPS).`);
});
console.log(`\n${tests} tests passed. Simulation checks: ${((performance.now() - began) / 1000).toFixed(2)}s; ${sim.traffic.vehicles.length} vehicles; ${sim.delivered} delivered passengers; ${sim.boarded} boardings.`);

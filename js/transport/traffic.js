'use strict';
(function (M) {
  // Reserve enough turning space for a 38-unit train, including its swept body.
  const STOP = 48;
  class Traffic {
    constructor(sim) { this.sim = sim; this.vehicles = []; this.nextId = 1; this.locks = new Map(); this.pathfinder = new M.Pathfinder(sim.world); this.spawnClock = 0; this.rerouteClock = 0; this.routingEpoch = 0; }
    initialize(count = 260) {
      this.syncFleet();
      let attempts = 0;
      const transitCount = this.vehicles.length;
      while (this.vehicles.length < count + transitCount && attempts++ < count * 12) this.spawn(M.pick(['car', 'car', 'car', 'taxi', 'truck'], this.sim.random), true);
    }
    point(v) {
      const w = this.sim.world;
      if (v.turn) {
        const t = v.turn.t, u = 1 - t, { a, b, c } = v.turn;
        return { x: u * u * a.x + 2 * u * t * b.x + t * t * c.x, y: u * u * a.y + 2 * u * t * b.y + t * t * c.y, angle: Math.atan2(2 * u * (b.y - a.y) + 2 * t * (c.y - b.y), 2 * u * (b.x - a.x) + 2 * t * (c.x - b.x)) };
      }
      const a = w.nodes[v.from], b = w.nodes[v.to], length = M.dist(a, b), dx = (b.x - a.x) / length, dy = (b.y - a.y) / length;
      const lane = 6;
      return { x: a.x + dx * v.pos - dy * lane, y: a.y + dy * v.pos + dx * lane, angle: Math.atan2(dy, dx) };
    }
    spawn(mode = 'car', spread = false, route = null, startNode = null, goalNode = null) {
      const w = this.sim.world, rand = this.sim.random;
      let path, start = startNode ?? M.pick(w.nodes, rand).id, destination = goalNode ?? M.pick(w.nodes, rand).id;
      let stopIndex = 1;
      if (route) {
        const stops = route.stops.map(id => w.stops.find(s => s.id === id)).filter(Boolean);
        if (stops.length < 2) return null;
        const i = Math.floor(rand() * stops.length); start = stops[i].node; stopIndex = (i + 1) % stops.length; destination = stops[stopIndex].node;
      }
      path = this.pathfinder.find(start, destination, mode);
      if (path.length < 2) return null;
      const edge = w.edgeBetween(path[0], path[1]);
      const pos = spread ? STOP + rand() * (edge.length - STOP * 2) : STOP;
      const length = M.TYPES[mode].length;
      if (this.vehicles.some(v => !v.turn && v.from === path[0] && v.to === path[1] && (v.mode === 'metro') === (mode === 'metro') && Math.abs(v.pos - pos) < (length + M.TYPES[v.mode].length) / 2 + 8)) return null;
      if (this.vehicles.some(v => v.turn && v.turn.node === path[0] && v.turn.next === path[1] && (v.mode === 'metro') === (mode === 'metro') && Math.abs(STOP - pos) < (length + M.TYPES[v.mode].length) / 2 + 8)) return null;
      const v = { id: this.nextId++, mode, from: path.shift(), to: path[0], path, pos, speed: 0, desired: M.TYPES[mode].speed * (.83 + rand() * .27), destination, routeId: route?.id ?? null, stopIndex, passengers: [], dwell: 0, brokenUntil: 0, turn: null, color: M.pick(['#597681', '#e9e3cf', '#bb7562', '#6d8795', '#9eac9a', '#767b89'], rand), distance: 0, reroutes: 0 };
      this.vehicles.push(v); return v;
    }
    syncFleet() {
      const routes = this.sim.world.routes;
      for (const route of routes) {
        const assigned = this.vehicles.filter(v => v.routeId === route.id);
        const target = route.enabled ? route.fleet : 0;
        if (assigned.length > target) {
          const remove = new Set(assigned.slice(target).map(v => v.id));
          this.vehicles = this.vehicles.filter(v => { if (remove.has(v.id)) { this.returnPassengers(v); return false; } return true; });
        }
        let attempts = 0;
        let remaining = Math.max(0, target - assigned.length);
        while (remaining && attempts++ < remaining * 8 + 10) if (this.spawn(route.mode, true, route)) remaining--;
      }
      const ids = new Set(routes.map(r => r.id));
      this.vehicles = this.vehicles.filter(v => { if (v.routeId && !ids.has(v.routeId)) { this.returnPassengers(v); return false; } return true; });
    }
    returnPassengers(v) {
      const stop = this.sim.world.stops.reduce((best, s) => !best || M.dist(this.sim.world.nodes[s.node], this.sim.world.nodes[v.from]) < M.dist(this.sim.world.nodes[best.node], this.sim.world.nodes[v.from]) ? s : best, null);
      if (stop) stop.queue.push(...v.passengers);
      v.passengers = [];
    }
    board(v) {
      const sim = this.sim, w = sim.world, route = w.routes.find(r => r.id === v.routeId);
      if (!route) return;
      const stop = w.stops.find(s => s.id === route.stops[v.stopIndex]);
      if (!stop || stop.node !== v.to) return;
      const leaving = v.passengers.filter(p => p.destination === stop.id);
      sim.delivered += leaving.length; stop.arrived += leaving.length;
      v.passengers = v.passengers.filter(p => p.destination !== stop.id);
      const capacity = M.TYPES[v.mode].capacity;
      for (let i = stop.queue.length - 1; i >= 0 && v.passengers.length < capacity; i--) {
        const p = stop.queue[i];
        if (!route.stops.includes(p.destination)) continue;
        stop.queue.splice(i, 1); v.passengers.push(p); stop.boarded++;
        const wait = sim.elapsed - p.since;
        stop.waitTotal += wait; sim.waitTotal += wait; sim.boarded++;
        sim.income += sim.fare; sim.budget += sim.fare;
      }
      v.dwell = 2 + Math.min(5, leaving.length * .2 + v.passengers.length * .04);
      route.lastDepartures = route.lastDepartures || {};
      const earliest = (route.lastDepartures[stop.id] ?? -Infinity) + route.interval * 2;
      v.dwell = Math.max(v.dwell, earliest - sim.elapsed);
      route.lastDepartures[stop.id] = sim.elapsed + v.dwell;
      v.stopIndex = (v.stopIndex + 1) % route.stops.length;
      const next = w.stops.find(s => s.id === route.stops[v.stopIndex]);
      if (next) v.destination = next.node;
    }
    update(dt) {
      const sim = this.sim, w = sim.world;
      this.rerouteClock += dt;
      if (this.rerouteClock >= 15) { this.rerouteClock = 0; this.routingEpoch++; this.pathfinder.cache.clear(); }
      this.spawnClock += dt;
      if (this.spawnClock >= 2) {
        this.spawnClock = 0; this.syncFleet();
        const hour = (sim.minutes / 60) % 24;
        const rush = hour >= 7 && hour < 10 || hour >= 17 && hour < 20;
        const target = sim.density * (rush ? 1.18 : hour < 6 || hour >= 22 ? .72 : 1);
        const privateCount = this.vehicles.filter(v => !v.routeId && v.mode !== 'emergency').length;
        if (privateCount < target) for (let i = 0; i < Math.min(4, target - privateCount); i++) this.spawn(M.pick(['car', 'car', 'taxi', 'truck'], sim.random));
        if (privateCount > target) { const index = this.vehicles.findIndex(v => !v.routeId && v.mode !== 'emergency' && !v.turn); if (index >= 0) this.vehicles.splice(index, 1); }
      }
      for (const v of this.vehicles.filter(v => v.turn)) {
        if (v.brokenUntil > sim.elapsed) { v.speed = 0; continue; }
        const before = this.point(v);
        v.turn.t = Math.min(1, v.turn.t + dt * v.desired * sim.weatherFactor / v.turn.length);
        v.distance += M.dist(before, this.point(v));
        v.speed = v.desired * sim.weatherFactor;
        if (v.turn.t >= 1) {
          const node = v.turn.node; this.locks.delete(v.turn.lockKey);
          v.from = node; v.to = v.turn.next; v.pos = STOP; v.turn = null;
          if (v.path[0] === node) v.path.shift();
        }
      }
      const lanes = new Map(), entering = new Set();
      for (const v of this.vehicles) if (v.turn) entering.add(`${v.turn.node}:${v.turn.next}:${v.mode === 'metro'}`);
      for (const e of w.edges) e.density = 0;
      for (const v of this.vehicles) {
        if (v.turn) continue;
        const key = `${v.from}:${v.to}:${v.mode === 'metro'}`;
        if (!lanes.has(key)) lanes.set(key, []);
        lanes.get(key).push(v);
        const edge = w.edgeBetween(v.from, v.to); if (edge && v.mode !== 'metro') edge.density++;
      }
      const ordered = [];
      for (const lane of lanes.values()) {
        lane.sort((a, b) => b.pos - a.pos);
        lane.forEach((v, i) => { v.leader = i ? lane[i - 1] : null; ordered.push(v); });
      }
      const remove = new Set();
      for (const v of ordered) {
        const edge = w.edgeBetween(v.from, v.to), end = edge.length - STOP;
        if (v.brokenUntil > sim.elapsed) { v.speed = 0; continue; }
        if (v.dwell > 0) { v.dwell = Math.max(0, v.dwell - dt); v.speed = 0; continue; }
        let desired = Math.min(v.desired, edge.limit * .78) * sim.weatherFactor;
        if (v.mode === 'metro') desired = v.desired;
        if (edge.busLane && ['bus', 'emergency'].includes(v.mode)) desired *= 1.2;
        let maxPos = end;
        if (v.leader) maxPos = Math.min(maxPos, v.leader.pos - (M.TYPES[v.mode].length + M.TYPES[v.leader.mode].length) / 2 - 5);
        if (v.mode !== 'metro' && (!edge.built || edge.closed || edge.eventUntil)) {
          // Clear an occupied block at low speed, then re-plan at its next junction.
          desired = Math.min(desired, 11);
        }
        const gap = maxPos - v.pos;
        desired = Math.min(desired, Math.max(0, gap) * 2.5);
        const nextSpeed = M.clamp(v.speed + M.clamp(desired - v.speed, -70 * dt, 19 * dt), 0, desired + 1);
        const movement = Math.max(0, Math.min(nextSpeed * dt, gap));
        v.pos += movement; v.distance += movement; v.speed = movement / dt;
        v.waitingSeconds = movement < .01 ? (v.waitingSeconds || 0) + dt : 0;
        if (v.pos < end - .35 || v.leader && gap < 1) continue;
        v.pos = end;
        if (v.to === v.destination) {
          if (v.routeId) this.board(v);
          else {
            sim.trips++;
            if (v.mode === 'emergency') { sim.resolveAt(v.to); remove.add(v.id); continue; }
            v.destination = M.pick(w.nodes, sim.random).id;
          }
        }
        if (v.dwell > 0) continue;
        let path = v.path;
        const nextEdge = path.length > 1 ? w.edgeBetween(v.to, path[1]) : null;
        if (path[0] !== v.to || !nextEdge || v.mode !== 'metro' && (!nextEdge.built || nextEdge.closed || nextEdge.eventUntil) || v.planVersion !== w.revision || v.waitingSeconds > 15 && v.jamEpoch !== this.routingEpoch) {
          path = this.pathfinder.find(v.to, v.destination, v.mode);
          v.path = path; v.planVersion = w.revision; v.reroutes++; v.jamEpoch = this.routingEpoch;
        }
        if (path.length < 2) { v.speed = 0; continue; }
        const next = path[1], node = w.nodes[v.to], outgoing = w.edgeBetween(v.to, next);
        const underground = v.mode === 'metro';
        const lockKey = underground ? `m${node.id}` : node.id;
        if (this.locks.has(lockKey) && this.locks.get(lockKey) !== v.id) { v.speed = 0; continue; }
        const horizontal = w.nodes[v.from].row === node.row;
        const green = !node.signal || node.brokenUntil > sim.elapsed || ((Math.floor((sim.elapsed + node.offset) / node.cycle) % 2 === 0) === horizontal);
        if (!underground && !green) { v.speed = 0; continue; }
        const outgoingKey = `${node.id}:${next}:${underground}`;
        const clear = !entering.has(outgoingKey) && !(lanes.get(outgoingKey) || []).some(other => other.id !== v.id && !other.turn && other.pos < STOP + (M.TYPES[v.mode].length + M.TYPES[other.mode].length) / 2 + 6);
        if (!clear || !outgoing || !underground && (!outgoing.built || outgoing.closed || outgoing.eventUntil)) { v.speed = 0; continue; }
        const a = this.point(v), n = w.nodes[next], dx = (n.x - node.x) / outgoing.length, dy = (n.y - node.y) / outgoing.length, lane = 6;
        const c = { x: node.x + dx * STOP - dy * lane, y: node.y + dy * STOP + dx * lane };
        const old = w.nodes[v.from], ix = (node.x - old.x) / edge.length, iy = (node.y - old.y) / edge.length;
        const b = { x: node.x - iy * lane - dy * lane, y: node.y + ix * lane + dx * lane };
        v.turn = { a, b, c, t: 0, length: Math.max(40, M.dist(a, b) + M.dist(b, c)), node: node.id, next, lockKey };
        this.locks.set(lockKey, v.id);
        entering.add(outgoingKey);
      }
      if (remove.size) this.vehicles = this.vehicles.filter(v => !remove.has(v.id));
      // Drop stale reservations after editing/deleting a line.
      for (const [node, id] of this.locks) if (!this.vehicles.some(v => v.id === id && v.turn)) this.locks.delete(node);
    }
  }
  M.Traffic = Traffic;
})(window.Metro);

'use strict';
(function (M) {
  class Simulation {
    constructor(scenario = 'sandbox') {
      this.scenario = scenario; this.world = new M.World(); this.random = M.rng(83921);
      this.elapsed = 0; this.minutes = 8 * 60 + 15; this.speed = 1; this.paused = false;
      this.weather = scenario === 'snow' ? 'snow' : 'clear'; this.density = scenario === 'gridlock' ? 400 : 260;
      this.budget = scenario === 'transit' ? 180000 : 325000; this.income = 0; this.expenses = 0; this.fare = 2.5;
      this.boarded = 0; this.delivered = 0; this.waitTotal = 0; this.trips = 0; this.nextPassenger = 1;
      this.events = []; this.messages = []; this.history = []; this.autoEvents = true;
      this.tickClock = 0; this.eventClock = 0; this.metrics = {}; this.result = null; this.targetHeld = 0;
      this.traffic = new M.Traffic(this); this.traffic.initialize(this.density);
      for (const stop of this.world.stops) for (let i = 0; i < 4; i++) this.addPassenger(stop);
      if (scenario === 'gridlock') { this.createEvent('roadworks', 65); this.createEvent('accident', 120); }
      if (scenario === 'transit') { this.world.routes[0].fleet = 2; this.world.routes[1].enabled = false; this.world.routes[2].enabled = false; this.traffic.syncFleet(); }
      this.calculateMetrics();
    }
    get weatherFactor() { return { clear: 1, rain: .78, fog: .66, snow: .5 }[this.weather]; }
    notify(key, detail = '', level = 'info') {
      this.messages.unshift({ key, detail, level, time: this.minutes, id: `${this.elapsed}-${Math.random()}` });
      this.messages.length = Math.min(60, this.messages.length);
      this.onNotify?.(this.messages[0]);
    }
    spend(amount) {
      if (this.budget < amount) { this.notify('noFunds', '', 'warning'); return false; }
      this.budget -= amount; this.expenses += amount; return true;
    }
    addPassenger(stop) {
      if (stop.queue.length >= 180) return;
      const candidates = this.world.stops.filter(s => s.id !== stop.id);
      if (!candidates.length) return;
      // Most trips can be served by an existing direct line; the rest expose unmet demand.
      const lines = this.world.routes.filter(r => r.enabled && r.stops.includes(stop.id));
      const reachable = this.world.stops.filter(s => s.id !== stop.id && lines.some(r => r.stops.includes(s.id)));
      const destination = M.pick(reachable.length && this.random() < .85 ? reachable : candidates, this.random);
      stop.queue.push({ id: this.nextPassenger++, destination: destination.id, since: this.elapsed });
    }
    update(dt) {
      this.elapsed += dt; this.minutes += dt * .5;
      this.traffic.update(dt);
      const hour = this.minutes / 60 % 24, rush = hour >= 7 && hour < 10 || hour >= 17 && hour < 20;
      for (const stop of this.world.stops) if (this.random() < dt * (rush ? .28 : .13)) this.addPassenger(stop);
      const maintenance = dt * (this.world.edges.filter(e => e.built).length * .006 + this.traffic.vehicles.filter(v => v.routeId).length * .15 + (this.weather === 'snow' ? .8 : 0));
      this.budget -= maintenance; this.expenses += maintenance;
      let revision = false;
      for (const event of this.events) {
        if (event.resolved || event.until > this.elapsed) continue;
        event.resolved = true; revision = true;
        const edge = this.world.edges[event.edgeId]; if (edge && !this.events.some(e => !e.resolved && e.edgeId === edge.id && ['accident', 'roadworks', 'closure'].includes(e.type))) edge.eventUntil = 0;
        this.notify('eventEnded', event.type, 'success');
      }
      if (revision) this.world.rebuild();
      this.tickClock += dt; this.eventClock += dt;
      if (this.tickClock >= 2) {
        this.tickClock = 0; this.calculateMetrics();
        this.history.push({ time: this.minutes, speed: this.metrics.avgSpeed, congestion: this.metrics.congestion, passengers: this.delivered, budget: this.budget });
        if (this.history.length > 160) this.history.shift();
        this.checkScenario(2);
      }
      if (this.autoEvents && this.eventClock >= 100) { this.eventClock = 0; if (this.events.filter(e => !e.resolved).length < 4) this.createEvent(M.pick(['accident', 'roadworks', 'signalFailure', 'breakdown', 'emergency', 'closure'], this.random)); }
    }
    calculateMetrics() {
      const vehicles = this.traffic.vehicles.filter(v => v.mode !== 'metro');
      const waiting = this.world.stops.reduce((n, s) => n + s.queue.length, 0);
      const onboard = this.traffic.vehicles.reduce((n, v) => n + v.passengers.length, 0);
      const avgSpeed = vehicles.reduce((n, v) => n + v.speed, 0) / (vehicles.length || 1) * 1.28;
      const congestion = vehicles.length ? vehicles.filter(v => v.speed < 3 && !v.dwell && v.brokenUntil < this.elapsed).length / vehicles.length * 100 : 0;
      const liveWait = this.world.stops.reduce((n, s) => n + s.queue.reduce((a, p) => a + this.elapsed - p.since, 0), 0);
      const wait = (this.waitTotal + liveWait) / (this.boarded + waiting || 1) * .5;
      const satisfaction = M.clamp(98 - congestion * .3 - wait * .35 - waiting * .012 + Math.min(8, this.delivered * .015), 0, 100);
      const districts = [0, 0, 0, 0];
      for (const v of vehicles) { const p = this.traffic.point(v); districts[(p.x > 1520 ? 2 : 0) + (p.y > 900 ? 1 : 0)]++; }
      this.metrics = { active: this.traffic.vehicles.length, waiting, onboard, avgSpeed, congestion, wait, satisfaction, districts, transit: this.traffic.vehicles.filter(v => v.routeId).length };
    }
    createEvent(type, edgeId = null) {
      const w = this.world;
      const edges = w.edges.filter(e => e.built && !e.closed && !e.eventUntil);
      const edge = edgeId === null ? M.pick(edges, this.random) : w.edges[edgeId];
      if (!edge) return null;
      const event = { id: `${Math.floor(this.elapsed)}-${Math.floor(this.random() * 100000)}`, type, edgeId: edge.id, node: edge.b, until: this.elapsed + (type === 'roadworks' ? 180 : 100), resolved: false, vehicleId: null };
      if (['accident', 'roadworks', 'closure'].includes(type)) { edge.eventUntil = event.until; w.rebuild(); }
      if (type === 'signalFailure') { w.nodes[edge.b].signal = true; w.nodes[edge.b].brokenUntil = event.until; }
      if (type === 'breakdown') {
        const v = M.pick(this.traffic.vehicles.filter(v => v.routeId && v.mode !== 'metro'), this.random);
        if (!v) return null;
        v.brokenUntil = event.until; event.vehicleId = v.id; event.node = v.to; event.edgeId = w.edgeBetween(v.from, v.to).id;
      }
      if (type === 'emergency') {
        const node = w.nodes[edge.a]; node.signal = true; node.brokenUntil = event.until;
        const v = this.traffic.spawn('emergency', false, null, 0, event.node);
        if (v) event.vehicleId = v.id;
        // Emergency response costs are charged even when road access is blocked.
        this.budget -= 350; this.expenses += 350;
      }
      this.events.unshift(event); if (this.events.length > 100) this.events = this.events.slice(0, 100);
      this.notify('newEvent', type, 'warning'); return event;
    }
    resolveEvent(id, paid = true) {
      const e = this.events.find(event => event.id === id && !event.resolved);
      if (!e || paid && !this.spend(750)) return false;
      e.resolved = true;
      const edge = this.world.edges[e.edgeId];
      if (edge && !this.events.some(x => !x.resolved && x.edgeId === edge.id && ['accident', 'roadworks', 'closure'].includes(x.type))) edge.eventUntil = 0;
      if (e.type === 'signalFailure') this.world.nodes[e.node].brokenUntil = 0;
      const v = this.traffic.vehicles.find(x => x.id === e.vehicleId); if (v) v.brokenUntil = 0;
      this.world.rebuild(); this.notify('eventEnded', e.type, 'success'); return true;
    }
    resolveAt(node) { for (const e of this.events) if (!e.resolved && e.node === node && e.type === 'emergency') this.resolveEvent(e.id, false); }
    editRoad(edge, tool) {
      if (!edge) return false;
      const cost = { road: 2500, bulldoze: 250, close: 0, buslane: 1200, speed: 150 }[tool];
      if (tool === 'road' && edge.built || tool !== 'road' && !edge.built) return false;
      if (!this.spend(cost || 0)) return false;
      if (tool === 'road') edge.built = true;
      if (tool === 'bulldoze') { edge.built = false; edge.closed = false; edge.eventUntil = 0; }
      if (tool === 'close') edge.closed = !edge.closed;
      if (tool === 'buslane') edge.busLane = !edge.busLane;
      if (tool === 'speed') edge.limit = edge.limit === 30 ? 40 : edge.limit === 40 ? 60 : 30;
      this.world.rebuild(); this.notify('roadChanged', tool, 'success'); return true;
    }
    addRoute(mode, stops, name = '') {
      if (new Set(stops).size < 2) return null;
      const cost = { bus: 7000, tram: 16000, metro: 30000 }[mode];
      if (!this.spend(cost)) return null;
      const route = { id: this.world.nextRouteId++, name: name.slice(0, 45), mode, color: M.COLORS[(this.world.nextRouteId - 2) % M.COLORS.length], stops: [...new Set(stops)], fleet: 1, interval: 4, enabled: true };
      if (mode === 'tram') this.layTracks(route.stops);
      if (mode === 'metro') for (const id of route.stops) this.world.stops.find(s => s.id === id).mode = 'metro';
      this.world.routes.push(route); this.world.rebuild(); this.traffic.syncFleet(); this.notify('routeCreated', String(route.id), 'success'); return route;
    }
    layTracks(stopIds) {
      const nodes = stopIds.map(id => this.world.stops.find(s => s.id === id)?.node).filter(id => id !== undefined);
      for (let i = 0; i < nodes.length; i++) {
        const path = this.traffic.pathfinder.find(nodes[i], nodes[(i + 1) % nodes.length], 'bus');
        for (let k = 1; k < path.length; k++) this.world.edgeBetween(path[k - 1], path[k]).tracks = true;
      }
      this.world.rebuild();
    }
    removeStop(id) {
      const stop = this.world.stops.find(s => s.id === id); if (!stop) return;
      const replacement = this.world.stops.find(s => s.id !== id);
      if (replacement) replacement.queue.push(...stop.queue.map(p => ({ ...p, destination: p.destination === replacement.id ? this.world.stops.find(s => s.id !== id && s.id !== replacement.id)?.id ?? replacement.id : p.destination })));
      this.world.stops = this.world.stops.filter(s => s.id !== id);
      for (const s of this.world.stops) for (const p of s.queue) if (p.destination === id) p.destination = replacement?.id ?? s.id;
      for (const v of this.traffic.vehicles) for (const p of v.passengers) if (p.destination === id) p.destination = replacement?.id ?? -1;
      for (const r of this.world.routes) { r.stops = r.stops.filter(s => s !== id); if (r.stops.length < 2) r.enabled = false; }
      this.resetTransitPaths(); this.world.rebuild();
    }
    resetTransitPaths() {
      for (const v of this.traffic.vehicles.filter(v => v.routeId)) {
        const route = this.world.routes.find(r => r.id === v.routeId);
        if (!route || route.stops.length < 2) continue;
        v.stopIndex = v.stopIndex % route.stops.length;
        v.destination = this.world.stops.find(s => s.id === route.stops[v.stopIndex]).node;
        v.planVersion = -1;
      }
      this.traffic.syncFleet();
    }
    checkScenario(dt) {
      if (this.scenario === 'sandbox' || this.result) return;
      const m = this.metrics;
      const target = this.scenario === 'gridlock' ? m.congestion < 25 && m.avgSpeed > 19 : this.scenario === 'transit' ? this.delivered >= 100 && m.transit >= 14 : m.satisfaction >= 65 && this.elapsed >= 240;
      this.targetHeld = target ? this.targetHeld + dt : 0;
      if (this.targetHeld >= (this.scenario === 'snow' ? 2 : 15)) { this.result = 'won'; this.notify('won', '', 'success'); }
      if (this.budget <= 0 || this.elapsed > 900 && !this.result || m.satisfaction < 15 && this.elapsed > 120) { this.result = 'lost'; this.notify('lost', '', 'warning'); }
    }
    serialize() {
      const data = { version: 1, savedAt: new Date().toISOString(), world: this.world.serialize(), vehicles: this.traffic.vehicles.map(({ leader, ...v }) => v), nextVehicleId: this.traffic.nextId };
      for (const key of ['scenario', 'elapsed', 'minutes', 'speed', 'paused', 'weather', 'density', 'budget', 'income', 'expenses', 'fare', 'boarded', 'delivered', 'waitTotal', 'trips', 'nextPassenger', 'events', 'messages', 'history', 'autoEvents', 'result', 'targetHeld']) data[key] = this[key];
      return data;
    }
    static restore(data) {
      M.Storage.validate(data);
      const sim = new Simulation(); sim.world = M.World.restore(data.world);
      for (const key of ['scenario', 'elapsed', 'minutes', 'speed', 'paused', 'weather', 'density', 'budget', 'income', 'expenses', 'fare', 'boarded', 'delivered', 'waitTotal', 'trips', 'nextPassenger', 'events', 'messages', 'history', 'autoEvents', 'result', 'targetHeld']) sim[key] = data[key];
      sim.traffic = new M.Traffic(sim); sim.traffic.vehicles = data.vehicles; sim.traffic.nextId = data.nextVehicleId;
      for (const v of sim.traffic.vehicles) if (v.turn) sim.traffic.locks.set(v.turn.lockKey, v.id);
      sim.calculateMetrics(); return sim;
    }
  }
  M.Simulation = Simulation;
})(window.Metro);

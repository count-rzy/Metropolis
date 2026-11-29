'use strict';
(function (M) {
  const fail = () => { throw new Error('invalidSave'); };
  const number = (v, low = 0, high = 1e12) => typeof v === 'number' && Number.isFinite(v) && v >= low && v <= high;
  const index = (v, length) => Number.isInteger(v) && v >= 0 && v < length;
  const integer = v => Number.isSafeInteger(v) && v >= 0 && v <= 1e12;
  const slots = ['1', '2', '3', 'auto'];
  M.Storage = {
    key: 'metropolis.saves.v1',
    list() { try { const raw = JSON.parse(localStorage.getItem(this.key) || '{}'); if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {}; return Object.fromEntries(slots.filter(slot => Object.hasOwn(raw, slot) && raw[slot] && typeof raw[slot] === 'object' && !Array.isArray(raw[slot])).map(slot => [slot, raw[slot]])); } catch (_) { return {}; } },
    save(slot, sim) { if (!slots.includes(slot)) fail(); const saves = this.list(); saves[slot] = sim.serialize(); localStorage.setItem(this.key, JSON.stringify(saves)); },
    load(slot) { if (!slots.includes(slot)) fail(); const data = this.list()[slot]; if (!data) throw new Error('emptySave'); return M.Simulation.restore(data); },
    remove(slot) { if (!slots.includes(slot)) fail(); const saves = this.list(); delete saves[slot]; localStorage.setItem(this.key, JSON.stringify(saves)); },
    validate(d) {
      // Imported JSON is untrusted. Bound extra nested fields and reject dangerous keys
      // before retaining any objects in simulation state.
      const pending = [[d, 0]]; let objects = 0;
      while (pending.length) {
        const [value, depth] = pending.pop();
        if (!value || typeof value !== 'object') continue;
        if (++objects > 200000 || depth > 20) fail();
        for (const key of Object.keys(value)) {
          if (['__proto__', 'constructor', 'prototype'].includes(key)) fail();
          if (value[key] && typeof value[key] === 'object') pending.push([value[key], depth + 1]);
        }
      }
      if (!d || d.version !== 1 || !d.world || !Array.isArray(d.vehicles) || d.vehicles.length > 2000) fail();
      if (!['sandbox', 'gridlock', 'transit', 'snow'].includes(d.scenario) || !['clear', 'rain', 'fog', 'snow'].includes(d.weather) || ![1, 2, 5, 10].includes(d.speed) || typeof d.paused !== 'boolean' || typeof d.autoEvents !== 'boolean') fail();
      if (![null, 'won', 'lost'].includes(d.result) || !Number.isFinite(Date.parse(d.savedAt))) fail();
      for (const k of ['elapsed', 'minutes', 'income', 'expenses', 'boarded', 'delivered', 'waitTotal', 'trips', 'nextPassenger', 'nextVehicleId', 'targetHeld']) if (!number(d[k])) fail();
      if (!number(d.budget, -1e9) || !number(d.density, 100, 800) || !number(d.fare, 0, 20)) fail();
      if (!Array.isArray(d.events) || d.events.length > 100 || !Array.isArray(d.messages) || d.messages.length > 60 || !Array.isArray(d.history) || d.history.length > 160) fail();
      const w = d.world;
      if (!number(w.seed) || !Array.isArray(w.nodes) || w.nodes.length !== 140 || !Array.isArray(w.edges) || w.edges.length > 300 || !Array.isArray(w.stops) || w.stops.length > 140 || !Array.isArray(w.routes) || w.routes.length > 30) fail();
      const ids = new Set();
      for (let i = 0; i < w.nodes.length; i++) { const n = w.nodes[i]; if (n.id !== i || n.x !== 160 + (i % 14) * 160 || n.y !== 180 + Math.floor(i / 14) * 160 || !number(n.cycle, 5, 60) || !number(n.brokenUntil) || !number(n.offset, 0, 60) || typeof n.signal !== 'boolean' || n.col !== i % 14 || n.row !== Math.floor(i / 14)) fail(); }
      const pairs = new Set();
      for (let i = 0; i < w.edges.length; i++) {
        const e = w.edges[i]; if (e.id !== i || !index(e.a, 140) || !index(e.b, 140) || e.a === e.b || Math.abs(M.dist(w.nodes[e.a], w.nodes[e.b]) - 160) > .01 || e.length !== 160 || !number(e.limit, 20, 90) || !number(e.eventUntil) || typeof e.built !== 'boolean' || typeof e.closed !== 'boolean' || typeof e.busLane !== 'boolean' || typeof e.tracks !== 'boolean') fail();
        const pair = [e.a, e.b].sort((a, b) => a - b).join(':'); if (pairs.has(pair)) fail(); pairs.add(pair);
      }
      const validPassenger = p => p && integer(p.id) && number(p.since, 0, d.elapsed + 1) && w.stops.some(s => s.id === p.destination);
      const stopNodes = new Set();
      for (const s of w.stops) { if (!integer(s.id) || ids.has(s.id) || !index(s.node, 140) || stopNodes.has(s.node) || !['bus', 'tram', 'metro'].includes(s.mode) || !Array.isArray(s.queue) || s.queue.length > 10000 || s.queue.some(p => !validPassenger(p)) || !number(s.boarded) || !number(s.arrived) || !number(s.waitTotal)) fail(); ids.add(s.id); stopNodes.add(s.node); }
      const routeIds = new Set();
      for (const r of w.routes) {
        if (!integer(r.id) || routeIds.has(r.id) || !Array.isArray(r.stops) || r.stops.length > 140 || new Set(r.stops).size !== r.stops.length || r.stops.some(id => !ids.has(id)) || !['bus', 'tram', 'metro'].includes(r.mode) || !/^#[0-9a-f]{6}$/i.test(r.color) || typeof r.name !== 'string' || r.name.length > 45 || !number(r.fleet, 0, 30) || !Number.isInteger(r.fleet) || !number(r.interval, 1, 20) || typeof r.enabled !== 'boolean' || r.enabled && r.stops.length < 2) fail();
        if (r.lastDepartures && (typeof r.lastDepartures !== 'object' || Object.entries(r.lastDepartures).some(([id, time]) => !/^\d+$/.test(id) || !number(time)))) fail();
        routeIds.add(r.id);
      }
      if (!integer(w.nextStopId) || !integer(w.nextRouteId) || !number(w.nextStopId, Math.max(0, ...ids) + 1) || !number(w.nextRouteId, Math.max(0, ...routeIds) + 1)) fail();
      const vehicleIds = new Set();
      for (const v of d.vehicles) {
        if (!integer(v.id) || vehicleIds.has(v.id) || !Object.hasOwn(M.TYPES, v.mode) || !index(v.from, 140) || !index(v.to, 140) || !w.edges.some(e => e.a === v.from && e.b === v.to || e.b === v.from && e.a === v.to) || !number(v.pos, 0, 160) || !number(v.speed, 0, 120) || !number(v.desired, 1, 100) || !number(v.distance) || !number(v.reroutes) || !index(v.destination, 140) || !Array.isArray(v.path) || v.path.length > 140 || v.path.some(n => !index(n, 140)) || v.routeId !== null && !routeIds.has(v.routeId) || !Array.isArray(v.passengers) || v.passengers.length > M.TYPES[v.mode].capacity || v.passengers.some(p => !validPassenger(p)) || !number(v.dwell) || !number(v.brokenUntil) || !number(v.stopIndex, 0, 140) || !Number.isInteger(v.stopIndex) || !/^#[0-9a-f]{6}$/i.test(v.color)) fail();
        if (v.turn) { const t = v.turn; if (!index(t.node, 140) || !index(t.next, 140) || !w.edges.some(edge => edge.a === t.node && edge.b === t.next || edge.b === t.node && edge.a === t.next) || t.node !== v.to || t.lockKey !== (v.mode === 'metro' ? `m${t.node}` : t.node) || !number(t.t, 0, 1) || !number(t.length, 1, 300)) fail(); for (const p of [t.a, t.b, t.c]) if (!p || !number(p.x, 0, 2400) || !number(p.y, 0, 1800)) fail(); }
        for (const key of ['planVersion', 'jamEpoch', 'waitingSeconds']) if (v[key] !== undefined && !number(v[key], key === 'planVersion' ? -1 : 0)) fail();
        vehicleIds.add(v.id);
      }
      if (!integer(d.nextVehicleId) || !integer(d.nextPassenger) || d.nextVehicleId <= Math.max(0, ...vehicleIds)) fail();
      for (const e of d.events) if (!['accident', 'roadworks', 'closure', 'signalFailure', 'breakdown', 'emergency'].includes(e.type) || !index(e.edgeId, w.edges.length) || !index(e.node, 140) || !number(e.until) || typeof e.id !== 'string' || typeof e.resolved !== 'boolean') fail();
      for (const m of d.messages) if (!m || typeof m.key !== 'string' || m.key.length > 100 || typeof m.detail !== 'string' || m.detail.length > 500 || !number(m.time) || !['info', 'success', 'warning'].includes(m.level)) fail();
      for (const h of d.history) for (const k of ['time', 'speed', 'congestion', 'passengers', 'budget']) if (!number(h[k], k === 'budget' ? -1e9 : 0)) fail();
      return true;
    },
    export(sim) {
      const blob = new Blob([JSON.stringify(sim.serialize())], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `metropolis-${new Date().toISOString().slice(0, 10)}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }
  };
})(window.Metro);

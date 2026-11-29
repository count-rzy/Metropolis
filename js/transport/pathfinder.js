'use strict';
(function (M) {
  class Pathfinder {
    constructor(world) { this.world = world; this.cache = new Map(); this.version = -1; }
    find(start, goal, mode = 'car') {
      const w = this.world;
      if (this.version !== w.revision) { this.cache.clear(); this.version = w.revision; }
      const key = `${start}:${goal}:${mode}`;
      if (this.cache.has(key)) return this.cache.get(key).slice();
      if (start === goal) return [start];
      const cost = new Float64Array(w.nodes.length).fill(Infinity), previous = new Int16Array(w.nodes.length).fill(-1);
      const open = new Set([start]); cost[start] = 0;
      while (open.size) {
        let current = -1, score = Infinity;
        for (const id of open) {
          const f = cost[id] + M.dist(w.nodes[id], w.nodes[goal]) / 60;
          if (f < score) { score = f; current = id; }
        }
        if (current === goal) break;
        open.delete(current);
        for (const { to, edge } of (mode === 'metro' ? w.adjMetro : w.adj)[current]) {
          if (mode === 'tram' && !edge.tracks) continue;
          if (edge.busLane && ['car', 'taxi', 'truck'].includes(mode)) continue;
          const busBonus = edge.busLane && ['bus', 'emergency'].includes(mode) ? .75 : 1;
          const alt = cost[current] + edge.length / edge.limit * (1 + edge.density * .035) * busBonus;
          if (alt < cost[to]) { cost[to] = alt; previous[to] = current; open.add(to); }
        }
      }
      if (previous[goal] === -1) return [];
      const path = [goal]; let n = goal;
      while (n !== start) { n = previous[n]; path.unshift(n); }
      if (this.cache.size > 6000) this.cache.clear();
      this.cache.set(key, path); return path.slice();
    }
  }
  M.Pathfinder = Pathfinder;
})(window.Metro);

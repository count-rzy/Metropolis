'use strict';
(function (M) {
  class World {
    constructor(seed = 47021) {
      this.seed = seed;
      this.width = 2400; this.height = 1800;
      this.nodes = []; this.edges = []; this.blocks = []; this.trees = [];
      this.stops = []; this.routes = []; this.revision = 0;
      const random = M.rng(seed);
      this.random = random;
      this.cols = 14; this.rows = 10; this.spacing = 160;
      for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
        this.nodes.push({ id: y * this.cols + x, x: 160 + x * 160, y: 180 + y * 160, col: x, row: y, signal: x > 0 && y > 0 && x < 13 && y < 9 && (x + y) % 2 === 0, cycle: 14, offset: Math.floor(random() * 12), brokenUntil: 0 });
      }
      const addEdge = (a, b) => {
        const na = this.nodes[a], nb = this.nodes[b];
        const acrossRiver = na.col === 8 && nb.col === 9;
        if (acrossRiver && ![1, 4, 7, 9].includes(na.row)) return;
        const development = na.col >= 11 && na.row >= 7 && na.row === nb.row && (na.col + na.row) % 3 === 0;
        this.edges.push({ id: this.edges.length, a, b, length: M.dist(na, nb), built: !development, closed: false, busLane: false, limit: na.row === 4 || na.col === 5 ? 60 : 40, eventUntil: 0, bridge: acrossRiver, tracks: na.row === 4 || na.col === 5, density: 0 });
      };
      for (let y = 0; y < this.rows; y++) for (let x = 0; x < this.cols; x++) {
        const a = y * this.cols + x;
        if (x < this.cols - 1) addEdge(a, a + 1);
        if (y < this.rows - 1) addEdge(a, a + this.cols);
      }
      for (let y = 0; y < this.rows - 1; y++) for (let x = 0; x < this.cols - 1; x++) {
        if (x === 8) continue;
        const n = this.nodes[y * this.cols + x];
        const kind = (x === 3 && y === 2) || (x === 6 && y === 6) || (x === 10 && y === 1) ? 'park' : x > 9 && y > 4 ? 'industrial' : x > 2 && x < 7 && y > 2 && y < 6 ? 'commercial' : 'residential';
        const block = { id: this.blocks.length, x: n.x + 25, y: n.y + 25, w: 110, h: 110, kind, buildings: [] };
        if (x === 6 && y === 0) block.kind = 'station';
        if (block.kind === 'park') {
          for (let i = 0; i < 22; i++) this.trees.push({ x: block.x + 9 + random() * 92, y: block.y + 9 + random() * 92, r: 4 + random() * 7 });
        } else {
          const large = kind === 'industrial' || block.kind === 'station';
          const count = large ? 1 : kind === 'commercial' ? 4 : 6;
          for (let i = 0; i < count; i++) {
            const col = i % 2, row = Math.floor(i / 2);
            block.buildings.push({ x: block.x + 8 + col * 51, y: block.y + 8 + row * (count === 6 ? 33 : 49), w: large ? 91 : 33 + random() * 9, h: large ? 70 : count === 6 ? 24 : 36, height: kind === 'commercial' ? 6 + random() * 13 : 3 + random() * 5, tone: Math.floor(random() * 4) });
          }
        }
        this.blocks.push(block);
      }
      for (const edge of this.edges) {
        if (!edge.built || edge.bridge) continue;
        const a = this.nodes[edge.a], b = this.nodes[edge.b];
        for (let i = 1; i < 4; i++) if (random() > .27) this.trees.push({ x: a.x + (b.x - a.x) * i / 4 + (a.x === b.x ? 25 : 0), y: a.y + (b.y - a.y) * i / 4 + (a.y === b.y ? -26 : 0), r: 4 + random() * 4 });
      }
      const stopNodes = [30, 32, 34, 36, 39, 57, 59, 61, 63, 66, 85, 87, 89, 91, 94, 115, 119, 122];
      stopNodes.forEach((node, i) => this.addStop(node, i < 15 ? 'bus' : 'metro', false));
      this.routes = [
        { id: 1, name: '', mode: 'bus', color: M.COLORS[0], stops: [0, 1, 2, 3, 4, 9, 8, 7, 6, 5], fleet: 6, interval: 3, enabled: true },
        { id: 2, name: '', mode: 'tram', color: M.COLORS[1], stops: [5, 6, 7, 8, 9], fleet: 3, interval: 5, enabled: true },
        { id: 3, name: '', mode: 'metro', color: M.COLORS[2], stops: [15, 16, 17, 4], fleet: 2, interval: 4, enabled: true }
      ];
      this.nextStopId = this.stops.length; this.nextRouteId = 4;
      this.rebuild();
    }
    riverX(y) { return 1538 + Math.sin(y / 310) * 24; }
    addStop(node, mode = 'bus', rebuild = true) {
      if (this.stops.some(s => s.node === node)) return null;
      const stop = { id: this.nextStopId ?? this.stops.length, node, mode, queue: [], boarded: 0, arrived: 0, waitTotal: 0 };
      this.stops.push(stop); this.nextStopId = stop.id + 1;
      if (rebuild) this.revision++;
      return stop;
    }
    rebuild() {
      this.edgeMap = new Map(this.edges.map(e => [`${Math.min(e.a, e.b)}:${Math.max(e.a, e.b)}`, e]));
      this.adj = this.nodes.map(() => []);
      this.adjMetro = this.nodes.map(() => []);
      for (const edge of this.edges) {
        this.adjMetro[edge.a].push({ to: edge.b, edge }); this.adjMetro[edge.b].push({ to: edge.a, edge });
      }
      for (const edge of this.edges) if (edge.built && !edge.closed && !edge.eventUntil) {
        this.adj[edge.a].push({ to: edge.b, edge }); this.adj[edge.b].push({ to: edge.a, edge });
      }
      this.revision++;
    }
    edgeBetween(a, b) { return this.edgeMap.get(`${Math.min(a, b)}:${Math.max(a, b)}`); }
    nearestNode(p) { return this.nodes.reduce((best, n) => M.dist(n, p) < M.dist(best, p) ? n : best, this.nodes[0]); }
    nearestEdge(p) {
      let best = null, distance = Infinity;
      for (const e of this.edges) { const d = M.segmentDistance(p, this.nodes[e.a], this.nodes[e.b]); if (d < distance) { distance = d; best = e; } }
      return { edge: best, distance };
    }
    serialize() { return { seed: this.seed, nodes: this.nodes, edges: this.edges, stops: this.stops, routes: this.routes, nextStopId: this.nextStopId, nextRouteId: this.nextRouteId }; }
    static restore(data) {
      const world = new World(data.seed);
      for (const key of ['nodes', 'edges', 'stops', 'routes', 'nextStopId', 'nextRouteId']) world[key] = data[key];
      world.rebuild(); return world;
    }
  }
  M.World = World;
})(window.Metro);

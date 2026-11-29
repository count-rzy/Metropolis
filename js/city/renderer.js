'use strict';
(function (M) {
  class Renderer {
    constructor(canvas, mini, sim) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d', { alpha: false });
      this.mini = mini; this.mc = mini.getContext('2d'); this.sim = sim;
      this.camera = { x: 1170, y: 850, zoom: .66 };
      this.cameraGoal = null; this.panVelocity = { x: 0, y: 0 }; this.visualTime = 0;
      this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || false;
      this.previousVehicles = new Map(); this.layerFade = null;
      this.layer = 'city'; this.quality = 'high'; this.selected = null; this.hover = null; this.tool = 'inspect'; this.lang = 'ru'; this.lastRevision = -1;
      this.resize(); this.buildCache();
    }
    resize() {
      const rect = this.canvas.getBoundingClientRect(); this.w = rect.width || 900; this.h = rect.height || 700;
      this.minZoom = Math.max(.06, Math.min(.25, (this.w - 65) / 2400, (this.h - 100) / 1800));
      this.layerFade = null;
      this.dpr = Math.min(window.devicePixelRatio || 1, this.quality === 'low' ? 1 : 2);
      this.canvas.width = Math.round(this.w * this.dpr); this.canvas.height = Math.round(this.h * this.dpr);
    }
    screenToWorld(x, y) { const c = this.camera; return { x: (x - this.w / 2) / c.zoom + c.x, y: (y - this.h / 2) / c.zoom + c.y }; }
    zoom(factor, p = { x: this.w / 2, y: this.h / 2 }, immediate = false) {
      const anchor = this.screenToWorld(p.x, p.y);
      const zoom = M.clamp((this.cameraGoal?.zoom || this.camera.zoom) * factor, this.minZoom, 3);
      const x = anchor.x - (p.x - this.w / 2) / zoom, y = anchor.y - (p.y - this.h / 2) / zoom;
      this.flyTo(x, y, zoom, immediate);
      if (this.cameraGoal) this.cameraGoal.anchor = { world: anchor, screen: p };
    }
    constrain() { this.camera.x = M.clamp(this.camera.x, 0, 2400); this.camera.y = M.clamp(this.camera.y, 0, 1800); }
    flyTo(x, y, zoom = this.camera.zoom, immediate = false) {
      this.panVelocity = { x: 0, y: 0 }; this.layerFade = null;
      const goal = { x: M.clamp(x, 0, 2400), y: M.clamp(y, 0, 1800), zoom: M.clamp(zoom, this.minZoom, 3) };
      if (immediate || this.reducedMotion) { Object.assign(this.camera, goal); this.cameraGoal = null; }
      else this.cameraGoal = goal;
    }
    pan(dx, dy) { const c = this.cameraGoal || this.camera; this.flyTo(c.x + dx, c.y + dy, c.zoom); }
    stopMotion() { this.cameraGoal = null; this.panVelocity = { x: 0, y: 0 }; this.layerFade = null; }
    glide(x, y) { if (!this.reducedMotion) this.panVelocity = { x: M.clamp(x, -1800, 1800), y: M.clamp(y, -1800, 1800) }; }
    setReducedMotion(value) {
      this.reducedMotion = value;
      if (value) { if (this.cameraGoal) Object.assign(this.camera, { x: this.cameraGoal.x, y: this.cameraGoal.y, zoom: this.cameraGoal.zoom }); this.stopMotion(); }
    }
    updateMotion(dt) {
      this.visualTime += dt;
      if (this.cameraGoal) {
        const goal = this.cameraGoal, blend = 1 - Math.exp(-13 * dt);
        this.camera.zoom = Math.exp(Math.log(this.camera.zoom) + (Math.log(goal.zoom) - Math.log(this.camera.zoom)) * blend);
        if (goal.anchor) {
          this.camera.x = goal.anchor.world.x - (goal.anchor.screen.x - this.w / 2) / this.camera.zoom;
          this.camera.y = goal.anchor.world.y - (goal.anchor.screen.y - this.h / 2) / this.camera.zoom;
        } else {
          this.camera.x += (goal.x - this.camera.x) * blend; this.camera.y += (goal.y - this.camera.y) * blend;
        }
        if (Math.abs(this.camera.zoom - goal.zoom) < .00015 && Math.hypot(this.camera.x - goal.x, this.camera.y - goal.y) < .15) { Object.assign(this.camera, { x: goal.x, y: goal.y, zoom: goal.zoom }); this.cameraGoal = null; }
      } else {
        const decay = Math.exp(-8 * dt), distance = (1 - decay) / 8;
        this.camera.x += this.panVelocity.x * distance; this.camera.y += this.panVelocity.y * distance;
        this.panVelocity.x *= decay; this.panVelocity.y *= decay;
        if (Math.hypot(this.panVelocity.x, this.panVelocity.y) < .5) {
          this.camera.x += this.panVelocity.x / 8; this.camera.y += this.panVelocity.y / 8;
          this.panVelocity = { x: 0, y: 0 };
        }
      }
      this.constrain();
      if (this.layerFade) { this.layerFade.remaining -= dt; if (this.layerFade.remaining <= 0) this.layerFade = null; }
    }
    fit() { this.flyTo(1200, 900, Math.min((this.w - 65) / 2400, (this.h - 100) / 1800)); }
    setLayer(layer) {
      if (layer === this.layer) return;
      if (!this.reducedMotion) {
        const snapshot = document.createElement('canvas'); snapshot.width = this.canvas.width; snapshot.height = this.canvas.height;
        snapshot.getContext('2d').drawImage(this.canvas, 0, 0); this.layerFade = { snapshot, remaining: .22 };
      }
      this.layer = layer;
    }
    captureVehicles() {
      this.previousVehicles.clear();
      for (const v of this.sim.traffic.vehicles) this.previousVehicles.set(v.id, this.sim.traffic.point(v));
    }
    vehiclePoint(v, alpha = 1) {
      const current = this.sim.traffic.point(v), previous = this.previousVehicles.get(v.id);
      if (!previous || alpha >= 1) return current;
      const turn = Math.atan2(Math.sin(current.angle - previous.angle), Math.cos(current.angle - previous.angle));
      return { x: previous.x + (current.x - previous.x) * alpha, y: previous.y + (current.y - previous.y) * alpha, angle: previous.angle + turn * alpha };
    }
    line(ctx, points, color, width, dash = []) {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
      points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.setLineDash([]);
    }
    buildCache() {
      const w = this.sim.world; this.cache = document.createElement('canvas'); this.cache.width = w.width; this.cache.height = w.height;
      const c = this.cache.getContext('2d'); c.fillStyle = '#e4e6db'; c.fillRect(0, 0, w.width, w.height);
      c.strokeStyle = '#dce0d4'; c.lineWidth = .6;
      for (let x = 0; x < w.width; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, w.height); c.stroke(); }
      for (let y = 0; y < w.height; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(w.width, y); c.stroke(); }
      // River, embankments and locally generated water ripples.
      c.beginPath();
      for (let y = -20; y <= w.height + 20; y += 20) c.lineTo(w.riverX(y) - 52, y);
      for (let y = w.height + 20; y >= -20; y -= 20) c.lineTo(w.riverX(y) + 52, y);
      c.closePath(); c.fillStyle = '#a9c7c9'; c.fill(); c.strokeStyle = '#c6d9d1'; c.lineWidth = 13; c.stroke();
      for (let y = 20; y < 1800; y += 26) { c.strokeStyle = '#c0d7d6'; c.lineWidth = 1; c.beginPath(); c.moveTo(w.riverX(y) - 18, y); c.lineTo(w.riverX(y) + 13, y - 4); c.stroke(); }
      // Rail corridor and central station platforms.
      for (const y of [92, 106]) { this.line(c, [{ x: 20, y }, { x: 2380, y }], '#a8aca3', 7); this.line(c, [{ x: 20, y }, { x: 2380, y }], '#dbe0d3', 2, [2, 5]); }
      for (const block of w.blocks) {
        if (block.kind === 'park') {
          c.fillStyle = '#b8caa1'; c.fillRect(block.x, block.y, block.w, block.h);
          this.line(c, [{ x: block.x, y: block.y + 55 }, { x: block.x + 110, y: block.y + 55 }], '#e5dfc8', 8);
          this.line(c, [{ x: block.x + 55, y: block.y }, { x: block.x + 55, y: block.y + 110 }], '#e5dfc8', 8);
          c.fillStyle = '#adbf96'; c.beginPath(); c.arc(block.x + 55, block.y + 55, 18, 0, Math.PI * 2); c.fill();
          c.fillStyle = '#ccdad0'; c.beginPath(); c.arc(block.x + 55, block.y + 55, 9, 0, Math.PI * 2); c.fill();
          continue;
        }
        c.fillStyle = block.kind === 'industrial' ? '#d6d5c7' : '#d9dccf'; c.fillRect(block.x, block.y, block.w, block.h);
        // Courtyards, parking bays and roof volumes.
        for (const b of block.buildings) {
          const colors = block.kind === 'commercial' ? ['#a8b6b6', '#b6c0bf', '#9eafb0', '#c6cdca'] : block.kind === 'industrial' ? ['#bdbdb3', '#c6c3b4', '#b3b5aa', '#cac8bd'] : ['#d6c9b4', '#c7c6b6', '#d7d2c2', '#c8bba8'];
          c.fillStyle = 'rgba(62,72,66,.14)'; c.fillRect(b.x + b.height * .75, b.y + b.height * .85, b.w, b.h);
          c.fillStyle = '#939c91'; c.fillRect(b.x, b.y + 3, b.w, b.h + 1);
          c.fillStyle = colors[b.tone]; c.fillRect(b.x, b.y - b.height * .35, b.w, b.h);
          c.strokeStyle = '#f1f0e4'; c.lineWidth = 1.4; c.strokeRect(b.x + 1, b.y - b.height * .35 + 1, b.w - 2, b.h - 2);
          if (block.kind === 'commercial') {
            c.fillStyle = '#7e969b';
            for (let xx = b.x + 6; xx < b.x + b.w - 3; xx += 8) for (let yy = b.y + 5; yy < b.y + b.h - 3; yy += 9) c.fillRect(xx, yy, 4, 5);
            c.fillStyle = '#b8c6c5'; c.fillRect(b.x + 9, b.y + 9, 12, 10);
          } else if (block.kind === 'industrial' || block.kind === 'station') {
            c.fillStyle = '#a1aaa4'; for (let xx = b.x + 5; xx < b.x + b.w; xx += 13) c.fillRect(xx, b.y + 5, 5, b.h - 10);
            if (block.kind === 'station') { c.fillStyle = '#778f93'; c.fillRect(b.x + 15, b.y + 10, b.w - 30, b.h - 20); }
          } else { c.fillStyle = '#a99b86'; c.fillRect(b.x + 4, b.y + 4, b.w - 8, 2); }
        }
        c.strokeStyle = '#f1efdc'; c.lineWidth = 1;
        for (let xx = block.x + 5; xx < block.x + 105; xx += 12) { c.strokeRect(xx, block.y + 96, 9, 12); }
      }
      // All streets reserve a corridor even before they are built.
      for (const edge of w.edges) {
        const a = w.nodes[edge.a], b = w.nodes[edge.b];
        if (!edge.built) { this.line(c, [a, b], '#c4cabd', 8, [5, 6]); continue; }
        if (edge.bridge) { this.line(c, [a, b], '#8b9f9c', 44); this.line(c, [a, b], '#ede9d8', 36); }
        else this.line(c, [a, b], '#f3f0e4', 42);
        this.line(c, [a, b], '#c4c9c3', 28);
        this.line(c, [a, b], '#eae9d9', 1, [8, 10]);
        if (edge.tracks) {
          const horizontal = a.y === b.y;
          for (const offset of [-3, 3]) this.line(c, [{ x: a.x + (horizontal ? 0 : offset), y: a.y + (horizontal ? offset : 0) }, { x: b.x + (horizontal ? 0 : offset), y: b.y + (horizontal ? offset : 0) }], '#a2aaa4', .8);
        }
        if (edge.busLane) this.line(c, [a, b], '#9cbbb4', 4, [7, 4]);
      }
      for (const node of w.nodes) {
        if (!w.adj[node.id]?.length) continue;
        c.fillStyle = '#c4c9c3'; c.fillRect(node.x - 14, node.y - 14, 28, 28);
        if (node.signal) {
          c.fillStyle = '#f3f0e4';
          for (let i = -10; i <= 10; i += 5) {
            c.fillRect(node.x + i, node.y - 23, 2.5, 6); c.fillRect(node.x + i, node.y + 17, 2.5, 6);
            c.fillRect(node.x - 23, node.y + i, 6, 2.5); c.fillRect(node.x + 17, node.y + i, 6, 2.5);
          }
        }
      }
      for (const t of w.trees) {
        c.fillStyle = 'rgba(71,93,63,.1)'; c.beginPath(); c.arc(t.x + 3, t.y + 4, t.r + 1, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#91ac80'; c.beginPath(); c.arc(t.x, t.y, t.r, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#a1b88f'; c.beginPath(); c.arc(t.x - 1.5, t.y - 2, t.r * .6, 0, Math.PI * 2); c.fill();
      }
      this.lastRevision = w.revision;
      this.drawMiniBase();
    }
    drawMiniBase() {
      this.miniBase = document.createElement('canvas'); this.miniBase.width = 240; this.miniBase.height = 180;
      this.miniBase.getContext('2d').drawImage(this.cache, 0, 0, 240, 180);
    }
    drawRoutes(c) {
      const w = this.sim.world, z = this.camera.zoom;
      if (this.routePreview) {
        for (const path of this.routePreview.paths) {
          const points = path.map(id => w.nodes[id]);
          this.line(c, points, '#fff9e9', 9 / Math.sqrt(z));
          this.line(c, points, '#be7249', 4 / Math.sqrt(z), this.routePreview.mode === 'metro' ? [12, 8] : []);
        }
        return;
      }
      for (const route of w.routes) {
        if (!route.enabled || route.stops.length < 2) continue;
        const stops = route.stops.map(id => w.stops.find(s => s.id === id)).filter(Boolean);
        const focused = this.selected?.type === 'route' && this.selected.id === route.id;
        if (this.layer === 'city' && !focused && this.tool !== 'route') continue;
        for (let i = 0; i < stops.length; i++) {
          const path = this.sim.traffic.pathfinder.find(stops[i].node, stops[(i + 1) % stops.length].node, route.mode);
          const points = path.map(n => w.nodes[n]); if (!points.length) continue;
          c.globalAlpha = focused ? .95 : .65;
          this.line(c, points, '#f5f3e9', (focused ? 8 : 6) / Math.sqrt(z));
          this.line(c, points, route.color, (focused ? 4 : 3) / Math.sqrt(z), route.mode === 'metro' ? [12, 8] : []);
        }
      }
      c.globalAlpha = 1;
    }
    draw(alpha = 1) {
      this.renderAlpha = alpha;
      if (this.lastRevision !== this.sim.world.revision) this.buildCache();
      const c = this.ctx, s = this.sim, w = s.world, z = this.camera.zoom;
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); c.fillStyle = '#e4e6db'; c.fillRect(0, 0, this.w, this.h);
      c.translate(this.w / 2 - this.camera.x * z, this.h / 2 - this.camera.y * z); c.scale(z, z);
      c.drawImage(this.cache, 0, 0);
      if (this.layer === 'traffic') for (const e of w.edges) {
        if (!e.built) continue;
        const color = e.closed || e.eventUntil ? '#d35745' : e.density >= 5 ? '#d77a44' : e.density >= 3 ? '#e2b15f' : '#73a78c';
        c.globalAlpha = .55; this.line(c, [w.nodes[e.a], w.nodes[e.b]], color, 22);
      }
      c.globalAlpha = 1;
      if (this.layer === 'passengers') for (const stop of w.stops) {
        const n = w.nodes[stop.node], radius = 18 + Math.sqrt(stop.queue.length) * 7;
        const gradient = c.createRadialGradient(n.x, n.y, 0, n.x, n.y, radius);
        gradient.addColorStop(0, '#ec906fbb'); gradient.addColorStop(1, '#ec906f00'); c.fillStyle = gradient; c.fillRect(n.x - radius, n.y - radius, radius * 2, radius * 2);
      }
      this.drawRoutes(c);
      // Street labels adapt to camera scale.
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#8c9990'; c.font = `500 ${Math.max(9, 9 / Math.sqrt(z))}px Arial`;
      for (const [row, key] of [[1, 'street1'], [4, 'street2'], [7, 'street3']]) {
        c.save(); c.translate(850, 180 + row * 160 - 32); c.fillText(M.t?.(key) || key, 0, 0); c.restore();
      }
      c.save(); c.translate(1470, 900); c.rotate(-Math.PI / 2); c.fillStyle = '#6e9a9e'; c.font = 'italic 14px Georgia'; c.fillText(M.t?.('river') || 'River', 0, 0); c.restore();
      const districtLabels = [[620, 415, 'north'], [840, 900, 'downtown'], [1900, 650, 'east'], [1890, 1260, 'industrial'], [650, 1385, 'south']];
      for (const [x, y, key] of districtLabels) { c.fillStyle = '#6e7f747c'; c.font = `600 ${Math.max(12, 11 / z)}px Arial`; c.fillText(M.t?.(key).toUpperCase() || key, x, y); }
      c.fillStyle = '#667c78'; c.font = '600 10px Arial'; c.fillText(M.t?.('station') || 'CENTRAL STATION', 1180, 155);
      for (const n of w.nodes) if (n.signal && z > .42) {
        const failed = n.brokenUntil > s.elapsed, green = Math.floor((s.elapsed + n.offset) / n.cycle) % 2 === 0;
        c.fillStyle = '#5a6a62'; c.fillRect(n.x + 16, n.y - 19, 5, 10);
        c.fillStyle = failed ? '#e9aa4f' : green ? '#e07b60' : '#68a87b'; c.fillRect(n.x + 17, n.y - 18, 3, 3);
        c.fillStyle = failed ? '#e9aa4f' : green ? '#68a87b' : '#e07b60'; c.fillRect(n.x + 17, n.y - 13, 3, 3);
      }
      for (const edge of w.edges) if (edge.built && (edge.closed || edge.eventUntil)) {
        const a = w.nodes[edge.a], b = w.nodes[edge.b], mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        this.line(c, [a, b], '#d4744b', 4, [7, 6]); c.save(); c.translate(mid.x, mid.y); c.rotate(a.x === b.x ? 0 : Math.PI / 2);
        c.fillStyle = '#eab983'; c.fillRect(-18, -4, 36, 8); c.fillStyle = '#6c5548'; for (let x = -16; x < 18; x += 9) c.fillRect(x, -4, 4, 8); c.restore();
      }
      for (const stop of w.stops) {
        const n = w.nodes[stop.node], selected = this.selected?.type === 'stop' && this.selected.id === stop.id;
        if (this.routePreview) {
          const order = this.routePreview.stops.indexOf(stop.id), x = n.x - 20, y = n.y + 20;
          c.beginPath(); c.arc(x, y, (order >= 0 ? 12 : 8) / z, 0, Math.PI * 2);
          c.fillStyle = order >= 0 ? '#b9653f' : '#fff9e9'; c.fill(); c.strokeStyle = '#a45b39'; c.lineWidth = 1.5 / z; c.stroke();
          if (order >= 0) { c.fillStyle = '#fff9e9'; c.font = `600 ${11 / z}px Arial`; c.textAlign = 'center'; c.fillText(String(order + 1), x, y); }
          continue;
        }
        c.fillStyle = selected ? '#f4ae68' : stop.mode === 'metro' ? '#9b7bc1' : '#4d91a4';
        const r = Math.max(4, 3.5 / z); c.beginPath(); c.arc(n.x - 20, n.y + 20, r, 0, Math.PI * 2); c.fill(); c.strokeStyle = '#f8f5e9'; c.lineWidth = 2 / z; c.stroke();
        if (z > .65 || selected) {
          c.fillStyle = '#536d64'; c.font = `${9 / z}px Arial`; c.textAlign = 'left'; c.fillText(`${stop.mode === 'metro' ? 'M' : '●'} ${stop.queue.length}`, n.x - 12, n.y + 23); c.textAlign = 'center';
        }
        if (this.quality === 'high' && z > .55) for (let i = 0; i < Math.min(stop.queue.length, 8); i++) { c.fillStyle = ['#b18365', '#6d8893', '#8b7e94'][i % 3]; c.fillRect(n.x - 30 - (i % 4) * 4, n.y + 17 + Math.floor(i / 4) * 5, 2, 3); }
      }
      const hour = s.minutes / 60 % 24;
      const darkness = hour > 18 ? M.clamp((hour - 18) / 2, 0, 1) : hour < 7 ? M.clamp((7 - hour) / 2, 0, 1) : 0;
      for (const v of s.traffic.vehicles) {
        if (v.mode === 'metro' && this.layer !== 'transit' && this.selected?.id !== v.id) continue;
        const p = this.vehiclePoint(v, alpha), sx = (p.x - this.camera.x) * z + this.w / 2, sy = (p.y - this.camera.y) * z + this.h / 2;
        if (sx < -40 || sx > this.w + 40 || sy < -40 || sy > this.h + 40) continue;
        const type = M.TYPES[v.mode], route = w.routes.find(r => r.id === v.routeId);
        c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
        c.fillStyle = 'rgba(52,65,58,.16)'; c.fillRect(-type.length / 2 + 2, -type.width / 2 + 2, type.length, type.width);
        c.fillStyle = route?.color || (v.mode === 'taxi' ? '#d7b34f' : v.mode === 'emergency' ? '#faf3dc' : v.mode === 'truck' ? '#9a9f92' : v.color);
        c.fillRect(-type.length / 2, -type.width / 2, type.length, type.width);
        c.fillStyle = '#4f6d73'; c.fillRect(type.length / 2 - 5, -type.width / 2 + .7, 2, type.width - 1.4);
        if (v.routeId) { for (let x = -type.length / 2 + 3; x < type.length / 2 - 7; x += 5) { c.fillRect(x, -type.width / 2 + .5, 3, 1.5); c.fillRect(x, type.width / 2 - 2, 3, 1.5); } }
        if (v.mode === 'taxi') { c.fillStyle = '#56594d'; c.fillRect(-2, -1.5, 4, 3); }
        if (v.mode === 'emergency') { c.fillStyle = Math.floor(s.elapsed * 5) % 2 ? '#dc5a55' : '#65a4e1'; c.fillRect(-1, -type.width / 2, 3, type.width); }
        if (darkness > .1) { c.fillStyle = '#fff0b7'; c.fillRect(type.length / 2 - 1, -type.width / 2, 2, 2); c.fillRect(type.length / 2 - 1, type.width / 2 - 2, 2, 2); }
        c.restore();
      }
      if (this.selected) this.drawSelection(c);
      if (this.hover && this.tool !== 'inspect') {
        c.strokeStyle = '#e4a35c'; c.lineWidth = 2 / z; c.setLineDash([5 / z, 5 / z]);
        c.beginPath(); c.arc(this.hover.x, this.hover.y, 18 / z, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
      }
      if (darkness > 0) {
        c.fillStyle = `rgba(20,37,63,${darkness * .54})`; c.fillRect(0, 0, 2400, 1800);
        if (this.quality !== 'low') for (const n of w.nodes) {
          const g = c.createRadialGradient(n.x + 20, n.y + 20, 0, n.x + 20, n.y + 20, 30); g.addColorStop(0, `rgba(255,213,128,${darkness * .4})`); g.addColorStop(1, 'rgba(255,213,128,0)'); c.fillStyle = g; c.fillRect(n.x - 10, n.y - 10, 60, 60);
        }
      }
      c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (s.weather === 'fog') { c.fillStyle = 'rgba(235,239,227,.44)'; c.fillRect(0, 0, this.w, this.h); }
      if (s.weather === 'snow' || s.weather === 'rain') {
        if (s.weather === 'snow') { c.fillStyle = 'rgba(245,247,241,.35)'; c.fillRect(0, 0, this.w, this.h); }
        const count = this.quality === 'low' ? 45 : 140;
        c.strokeStyle = s.weather === 'snow' ? '#ffffffb0' : '#688c9d55'; c.fillStyle = '#ffffffd0'; c.lineWidth = .7;
        for (let i = 0; i < count; i++) {
          const x = (i * 79.3 + s.elapsed * (s.weather === 'snow' ? 8 : 29)) % this.w;
          const y = (i * 131.7 + s.elapsed * (s.weather === 'snow' ? 19 : 170)) % this.h;
          if (s.weather === 'snow') { c.beginPath(); c.arc(x, y, i % 3 + .5, 0, Math.PI * 2); c.fill(); }
          else { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 11); c.stroke(); }
        }
      }
      if (this.layerFade) {
        c.globalAlpha = M.clamp(this.layerFade.remaining / .22, 0, 1); c.drawImage(this.layerFade.snapshot, 0, 0, this.w, this.h); c.globalAlpha = 1;
      }
      this.drawMini();
    }
    drawSelection(c) {
      const sel = this.selected, w = this.sim.world, z = this.camera.zoom;
      c.strokeStyle = '#e79d50'; c.lineWidth = 3 / z;
      if (sel.type === 'edge') {
        const e = w.edges[sel.id]; if (e) this.line(c, [w.nodes[e.a], w.nodes[e.b]], '#e79d50', 5 / z);
      } else if (sel.type !== 'route') {
        let p;
        if (sel.type === 'vehicle') { const v = this.sim.traffic.vehicles.find(v => v.id === sel.id); if (v) p = this.vehiclePoint(v, this.renderAlpha); }
        if (sel.type === 'stop') { const stop = w.stops.find(s => s.id === sel.id); if (stop) p = w.nodes[stop.node]; }
        if (sel.type === 'node') p = w.nodes[sel.id];
        if (sel.type === 'block') { const b = w.blocks[sel.id]; p = { x: b.x + 55, y: b.y + 55 }; }
        if (p) { c.beginPath(); c.arc(p.x, p.y, 22 / z, 0, Math.PI * 2); c.stroke(); }
      }
    }
    drawMini() {
      const c = this.mc, mw = this.mini.width, mh = this.mini.height, scale = mw / 2400;
      c.drawImage(this.miniBase, 0, 0, mw, mh);
      for (const v of this.sim.traffic.vehicles.filter(v => v.routeId)) { const p = this.sim.traffic.point(v); c.fillStyle = '#d78b46'; c.fillRect(p.x * scale - 1, p.y * scale - 1, 3, 3); }
      const left = (this.camera.x - this.w / 2 / this.camera.zoom) * scale, top = (this.camera.y - this.h / 2 / this.camera.zoom) * scale;
      c.fillStyle = 'rgba(250,235,208,.12)'; c.fillRect(left, top, this.w / this.camera.zoom * scale, this.h / this.camera.zoom * scale);
      c.strokeStyle = '#d78b46'; c.lineWidth = 2; c.strokeRect(left, top, this.w / this.camera.zoom * scale, this.h / this.camera.zoom * scale);
    }
    hit(p) {
      const w = this.sim.world, z = this.camera.zoom;
      let best = null, d = 15 / z;
      for (const v of this.sim.traffic.vehicles) {
        if (v.mode === 'metro' && this.layer !== 'transit') continue;
        const distance = M.dist(this.sim.traffic.point(v), p); if (distance < d) { d = distance; best = { type: 'vehicle', id: v.id }; }
      }
      if (best) return best;
      for (const s of w.stops) { const n = w.nodes[s.node]; if (M.dist({ x: n.x - 20, y: n.y + 20 }, p) < 17 / z) return { type: 'stop', id: s.id }; }
      const node = w.nearestNode(p); if (M.dist(node, p) < 20 / z) return { type: 'node', id: node.id };
      const edge = w.nearestEdge(p); if (edge.distance < 18 / z) return { type: 'edge', id: edge.edge.id };
      const block = w.blocks.find(b => p.x > b.x && p.x < b.x + b.w && p.y > b.y && p.y < b.y + b.h); if (block) return { type: 'block', id: block.id };
      return null;
    }
  }
  M.Renderer = Renderer;
})(window.Metro);

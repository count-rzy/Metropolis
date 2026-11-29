'use strict';
(function (M) {
  class App {
    constructor() {
      this.sim = new M.Simulation(); this.audio = new M.Audio(); this.followId = null;
      this.ui = new M.UI(this);
      this.renderer = new M.Renderer(document.getElementById('city-canvas'), this.ui.mini, this.sim);
      window.matchMedia?.('(prefers-reduced-motion: reduce)').addEventListener?.('change', event => this.renderer.setReducedMotion(event.matches));
      this.accumulator = 0; this.last = 0; this.uiClock = 0; this.saveClock = 0; this.autosaveError = false;
      try { const preferences = JSON.parse(localStorage.getItem('metropolis.preferences') || '{}'); if (['ru', 'en'].includes(preferences.language)) M.lang = preferences.language; if (['low', 'high'].includes(preferences.quality)) this.renderer.quality = preferences.quality; } catch (_) { /* file:// storage may be disabled; export remains usable. */ }
      this.sim.onNotify = message => this.ui.toast(message);
      this.ui.render(); this.bindMap(); this.renderer.resize();
      new ResizeObserver(() => this.renderer.resize()).observe(document.getElementById('map-stage'));
      document.addEventListener('visibilitychange', () => { this.last = 0; this.accumulator = 0; });
      window.addEventListener('keydown', event => this.keydown(event));
      window.addEventListener('beforeunload', () => { try { M.Storage.save('auto', this.sim); } catch (_) { /* Manual JSON export is available. */ } });
      requestAnimationFrame(now => this.frame(now));
    }
    setSimulation(sim) {
      this.ui.cancelRoute(false);
      this.sim = sim; sim.onNotify = message => this.ui.toast(message); this.renderer.sim = sim; this.renderer.lastRevision = -1; this.renderer.selected = null; this.renderer.tool = 'inspect'; this.followId = null;
      this.accumulator = 0; this.saveClock = 0; this.ui.page = 'overview'; this.updateTool(); this.ui.render();
      this.renderer.stopMotion(); this.renderer.previousVehicles.clear();
    }
    savePreferences() { try { localStorage.setItem('metropolis.preferences', JSON.stringify({ language: M.lang, quality: this.renderer.quality })); } catch (_) { /* Preferences are optional. */ } }
    frame(now) {
      const realDt = this.last ? Math.min((now - this.last) / 1000, .15) : 0; this.last = now;
      if (!document.hidden) {
        // Fixed 30 Hz simulation. Speed multiplies the number of steps, never step size.
        if (!this.sim.paused) {
          this.accumulator += realDt * this.sim.speed;
          let steps = 0;
          while (this.accumulator >= 1 / 30 && steps++ < 50) {
            if (this.accumulator < 2 / 30 || steps === 50) this.renderer.captureVehicles();
            this.sim.update(1 / 30); this.accumulator -= 1 / 30;
          }
        } else this.accumulator = 0;
        if (this.followId) { const vehicle = this.sim.traffic.vehicles.find(v => v.id === this.followId); if (vehicle) { const p = this.sim.traffic.point(vehicle); this.renderer.flyTo(p.x, p.y); } else this.followId = null; }
        this.renderer.updateMotion(realDt);
        this.renderer.draw(this.sim.paused ? 1 : M.clamp(this.accumulator * 30, 0, 1));
        this.uiClock += realDt; this.saveClock += realDt;
        if (this.uiClock >= .65) { this.uiClock = 0; this.ui.renderInspector(); this.ui.update(); this.audio.update(this.sim); }
        if (this.saveClock >= 60) { this.saveClock = 0; try { M.Storage.save('auto', this.sim); this.autosaveError = false; } catch (_) { if (!this.autosaveError) this.sim.notify('autosaveFailed', '', 'warning'); this.autosaveError = true; } }
      }
      requestAnimationFrame(time => this.frame(time));
    }
    updateTool() {
      const tool = this.renderer.tool, banner = document.getElementById('tool-banner');
      banner.hidden = tool === 'inspect' || tool === 'route';
      const info = M.toolInfo[tool];
      banner.innerHTML = info ? `<span class="tool-banner-icon">${M.icon(tool)}</span><span class="tool-banner-copy"><strong>${M.t(info.label)} <em>${M.money(info.cost)}</em></strong><small>${M.t(info.hint)}</small></span><button data-action="end-tool">${M.t('editDone')} <kbd>Esc</kbd></button>` : '';
      this.renderer.canvas.classList.toggle('editing', tool !== 'inspect');
    }
    bindMap() {
      const canvas = this.renderer.canvas, pointers = new Map(); let drag = null, pinch = null;
      canvas.addEventListener('wheel', event => { event.preventDefault(); const rect = canvas.getBoundingClientRect(); this.renderer.zoom(Math.exp(-event.deltaY * .0014), { x: event.clientX - rect.left, y: event.clientY - rect.top }); }, { passive: false });
      canvas.addEventListener('pointerdown', event => {
        if (event.button && event.button !== 1) return;
        this.followId = null; this.renderer.stopMotion(); canvas.setPointerCapture(event.pointerId); pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        drag = { x: event.clientX, y: event.clientY, sx: event.clientX, sy: event.clientY, moved: false, time: event.timeStamp, vx: 0, vy: 0 }; canvas.classList.add('dragging');
        if (pointers.size === 2) { const p = [...pointers.values()]; pinch = { distance: M.dist(p[0], p[1]) }; drag.moved = true; }
      });
      canvas.addEventListener('pointermove', event => {
        const rect = canvas.getBoundingClientRect(); this.renderer.hover = this.renderer.screenToWorld(event.clientX - rect.left, event.clientY - rect.top);
        if (!pointers.has(event.pointerId) || !drag) return;
        pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (pointers.size === 2) {
          const p = [...pointers.values()], distance = M.dist(p[0], p[1]);
          if (pinch) this.renderer.zoom(distance / (pinch.distance || 1), { x: (p[0].x + p[1].x) / 2 - rect.left, y: (p[0].y + p[1].y) / 2 - rect.top }, true);
          pinch = { distance }; drag.moved = true; drag.pinched = true; return;
        }
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (Math.hypot(event.clientX - drag.sx, event.clientY - drag.sy) > 5) drag.moved = true;
        if (drag.moved) {
          const dt = M.clamp((event.timeStamp - drag.time) / 1000, .008, .06);
          drag.vx = drag.vx * .25 - dx / this.renderer.camera.zoom / dt * .75;
          drag.vy = drag.vy * .25 - dy / this.renderer.camera.zoom / dt * .75;
          this.renderer.camera.x -= dx / this.renderer.camera.zoom; this.renderer.camera.y -= dy / this.renderer.camera.zoom; this.renderer.constrain();
        }
        drag.x = event.clientX; drag.y = event.clientY; drag.time = event.timeStamp;
      });
      const end = event => {
        pointers.delete(event.pointerId); canvas.classList.remove('dragging');
        if (!drag) return;
        if (!drag.moved && event.type !== 'pointercancel') { const rect = canvas.getBoundingClientRect(); this.mapClick(this.renderer.screenToWorld(event.clientX - rect.left, event.clientY - rect.top)); }
        if (drag.moved && !drag.pinched && !pointers.size && event.type !== 'pointercancel' && event.timeStamp - drag.time < 80) this.renderer.glide(drag.vx, drag.vy);
        if (pointers.size) { const p = [...pointers.values()][0]; drag = { x: p.x, y: p.y, sx: p.x, sy: p.y, moved: true, pinched: true, time: event.timeStamp, vx: 0, vy: 0 }; }
        else drag = null;
        pinch = null;
      };
      canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end); canvas.addEventListener('pointerleave', () => { this.renderer.hover = null; });
    }
    mapClick(p) {
      const tool = this.renderer.tool, world = this.sim.world;
      if (this.ui.routeDraft?.flow === 'wizard') {
        if (this.ui.routeDraft.step === 1) {
          const stop = world.stops.find(stop => { const n = world.nodes[stop.node]; return M.dist({ x: n.x - 20, y: n.y + 20 }, p) < 20 / this.renderer.camera.zoom; });
          if (stop) this.ui.action('draft-stop', { dataset: { id: String(stop.id) } });
        }
        return;
      }
      if (tool === 'inspect') { this.renderer.selected = this.renderer.hit(p); if (this.renderer.selected) { this.ui.renderInspector(); this.ui.update(); document.body.classList.add('inspector-open'); document.body.classList.remove('panel-open'); } return; }
      if (tool === 'stop') { const node = world.nearestNode(p); if (M.dist(node, p) < 90) this.addStop(node.id); return; }
      if (tool === 'signal') {
        const node = world.nearestNode(p); if (M.dist(node, p) > 80) return;
        if (node.signal || this.sim.spend(450)) { node.signal = !node.signal; world.rebuild(); this.renderer.selected = { type: 'node', id: node.id }; this.ui.renderInspector(); this.sim.notify(node.signal ? 'signalOn' : 'signalOff'); }
        return;
      }
      const { edge, distance } = world.nearestEdge(p);
      if (distance < 40 && this.sim.editRoad(edge, tool)) { this.renderer.selected = { type: 'edge', id: edge.id }; this.ui.renderInspector(); }
    }
    addStop(nodeId) {
      const w = this.sim.world;
      if (w.stops.some(s => s.node === nodeId)) { this.sim.notify('duplicateStop', '', 'warning'); return; }
      if (!this.sim.spend(600)) return;
      const stop = w.addStop(nodeId); this.renderer.selected = { type: 'stop', id: stop.id }; this.ui.renderInspector(); this.sim.notify('stopAdded', '', 'success');
      this.renderer.tool = 'inspect'; this.updateTool(); this.ui.renderPanel(); document.body.classList.add('inspector-open'); document.body.classList.remove('panel-open');
    }
    keydown(event) {
      if (event.key === 'Escape' && this.ui.routeDraft?.flow === 'wizard' && !this.ui.modal.open) { event.preventDefault(); this.ui.cancelRoute(); return; }
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(event.target.tagName) || this.ui.modal.open || event.ctrlKey || event.altKey || event.metaKey) return;
      if (event.code === 'Space' && ['BUTTON', 'SUMMARY'].includes(event.target.tagName)) return;
      if (event.code === 'Space') { event.preventDefault(); this.sim.paused = !this.sim.paused; this.ui.update(); }
      if (['1', '2', '5', '0'].includes(event.key)) { this.sim.speed = event.key === '0' ? 10 : Number(event.key); this.ui.update(); }
      if (event.key === 'Escape') { this.ui.cancelRoute(false); this.renderer.tool = 'inspect'; this.renderer.selected = null; this.followId = null; document.body.classList.remove('panel-open', 'inspector-open'); this.updateTool(); this.ui.render(); }
      if (event.key === '+' || event.key === '=') this.renderer.zoom(1.2);
      if (event.key === '-') this.renderer.zoom(1 / 1.2);
      const pan = { ArrowLeft: [-80, 0], ArrowRight: [80, 0], ArrowUp: [0, -80], ArrowDown: [0, 80] }[event.key];
      if (pan) { event.preventDefault(); this.followId = null; this.renderer.pan(pan[0] / this.renderer.camera.zoom, pan[1] / this.renderer.camera.zoom); }
    }
  }
  window.app = new App();
})(window.Metro);

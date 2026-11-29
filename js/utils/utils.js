/* METROPOLIS — dependency-free shared utilities. Classic scripts support file://. */
'use strict';
window.Metro = window.Metro || {};
(function (M) {
  M.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  M.dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  M.rng = function (seed) {
    let s = seed >>> 0;
    return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
  };
  M.pick = (a, random = Math.random) => a[Math.floor(random() * a.length)];
  M.escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  M.segmentDistance = (p, a, b) => {
    const d = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const t = M.clamp(((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (d || 1), 0, 1);
    return M.dist(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
  };
  M.formatTime = minutes => `${String(Math.floor(minutes / 60) % 24).padStart(2, '0')}:${String(Math.floor(minutes) % 60).padStart(2, '0')}`;
  M.COLORS = ['#4376d5', '#e29348', '#9771ce', '#37a996', '#cf6680', '#bd9c49'];
  M.TYPES = { car: { length: 13, width: 6, speed: 33, capacity: 0 }, taxi: { length: 14, width: 6, speed: 35, capacity: 0 }, truck: { length: 22, width: 8, speed: 26, capacity: 0 }, bus: { length: 25, width: 8, speed: 29, capacity: 45 }, tram: { length: 33, width: 8, speed: 30, capacity: 80 }, metro: { length: 38, width: 9, speed: 56, capacity: 160 }, emergency: { length: 17, width: 7, speed: 45, capacity: 0 } };
})(window.Metro);

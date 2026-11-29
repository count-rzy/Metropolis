/* A minimal DOM/Canvas contract fixture for startup and interaction smoke tests.
 * This deliberately does not emulate layout or constitute a browser/visual test. */
const fs = require('node:fs');
let operations = 0;
const context = () => new Proxy({}, {
  get(target, key) {
    if (key in target) return target[key];
    if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => ({ addColorStop() {} });
    return (...args) => { operations++; for (const arg of args) if (typeof arg === 'number' && !Number.isFinite(arg)) throw new Error(`Canvas ${String(key)} received non-finite geometry`); };
  },
  set(target, key, value) { target[key] = value; return true; }
});
function matches(el, selector) {
  selector = selector.trim();
  const child = selector.split(/\s*>\s*/);
  if (child.length > 1) return matches(el, child.pop()) && el.parentNode && matches(el.parentNode, child.join(' > '));
  if (selector.startsWith('.')) return el.className.split(/\s+/).includes(selector.slice(1));
  if (selector.startsWith('#')) return el.id === selector.slice(1);
  if (selector.startsWith('[')) {
    const match = selector.match(/^\[([^=\]]+)(?:="?([^"\]]+)"?)?\]$/);
    return match && el.hasAttribute(match[1]) && (match[2] === undefined || el.getAttribute(match[1]) === match[2]);
  }
  return el.tagName.toLowerCase() === selector.toLowerCase();
}
class Element {
  constructor(tag = 'div', attrs = {}) {
    this.tagName = tag.toUpperCase(); this.attrs = attrs; this.children = []; this.parentNode = null; this.style = { setProperty(key, value) { this[key] = String(value); } }; this.listeners = {}; this.ownText = ''; this.open = false;
    this.width = Number(attrs.width) || 300; this.height = Number(attrs.height) || 150;
    this.dataset = new Proxy({}, { get: (_, key) => this.attrs['data-' + key.replace(/[A-Z]/g, s => '-' + s.toLowerCase())] });
    this.classList = { add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(' '); }, remove: (...names) => { this.className = this.className.split(/\s+/).filter(c => !names.includes(c)).join(' '); }, contains: name => this.className.split(/\s+/).includes(name), toggle: (name, force) => { const yes = force ?? !this.classList.contains(name); if (yes) this.classList.add(name); else this.classList.remove(name); return yes; } };
  }
  get id() { return this.attrs.id || ''; } set id(v) { this.attrs.id = v; }
  get className() { return this.attrs.class || ''; } set className(v) { this.attrs.class = v; }
  get value() { if (this._value !== undefined) return this._value; if (this.tagName === 'SELECT') return (this.children.find(c => c.hasAttribute('selected')) || this.children[0])?.value || ''; return this.attrs.value || ''; } set value(v) { this._value = String(v); }
  get checked() { return this._checked ?? this.hasAttribute('checked'); } set checked(v) { this._checked = Boolean(v); }
  get disabled() { return this._disabled ?? this.hasAttribute('disabled'); } set disabled(v) { this._disabled = Boolean(v); }
  get firstChild() { return this.children[0]; }
  get textContent() { return this.ownText + this.children.map(c => c.textContent).join(''); } set textContent(v) { this.ownText = String(v); this.children = []; }
  get innerHTML() { return this._html || ''; } set innerHTML(v) { this._html = String(v); this.children = []; this.ownText = ''; parse(this, this._html); }
  setAttribute(k, v) { this.attrs[k] = String(v); } getAttribute(k) { return this.attrs[k]; } hasAttribute(k) { return Object.hasOwn(this.attrs, k); }
  appendChild(el) { if (el.parentNode) el.parentNode.children = el.parentNode.children.filter(c => c !== el); this.children.push(el); el.parentNode = this; return el; }
  remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(c => c !== this); this.parentNode = null; }
  querySelectorAll(selector) { const result = []; for (const child of this.children) { if (matches(child, selector)) result.push(child); result.push(...child.querySelectorAll(selector)); } return result; }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  closest(selector) { if (matches(this, selector)) return this; return this.parentNode?.closest(selector) || null; }
  contains(el) { return el === this || this.children.some(c => c.contains(el)); }
  addEventListener(type, callback) { (this.listeners[type] ||= []).push(callback); }
  getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, right: 940, bottom: 740, width: this.id === 'minimap' ? 240 : 940, height: this.id === 'minimap' ? 180 : 740 }; }
  getContext() { return this.context ||= context(); }
  showModal() { this.open = true; } close() { this.open = false; this.listeners.close?.forEach(cb => cb({ target: this })); }
  click() {} setPointerCapture() {}
}
function parse(root, html) {
  const stack = [root], voids = new Set(['meta', 'link', 'img', 'input', 'br', 'hr', 'path', 'circle', 'rect', 'line']);
  for (const token of html.match(/<[^>]+>|[^<]+/g) || []) {
    if (token.startsWith('<!')) continue;
    if (token.startsWith('</')) { const tag = token.slice(2, -1).trim().toUpperCase(); while (stack.length > 1) { if (stack.pop().tagName === tag) break; } continue; }
    if (token.startsWith('<')) {
      const tag = token.match(/^<([\w-]+)/)?.[1]; if (!tag) continue;
      const attrs = {}; const attrString = token.slice(tag.length + 1).replace(/\/?\s*>$/, '');
      for (const match of attrString.matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[match[1]] = match[2] ?? match[3] ?? match[4] ?? '';
      const el = new Element(tag, attrs); stack.at(-1).appendChild(el); if (!voids.has(tag) && !token.endsWith('/>')) stack.push(el);
    } else stack.at(-1).ownText += token;
  }
}
module.exports = function install(file) {
  const root = new Element('document'); parse(root, fs.readFileSync(file, 'utf8'));
  global.document = root; root.createElement = tag => new Element(tag); root.getElementById = id => root.querySelector('#' + id); root.body = root.querySelector('body'); root.documentElement = root.querySelector('html'); root.activeElement = root.body; root.hidden = false;
  global.window = global; global.devicePixelRatio = 1; global.innerWidth = 1440; global.addEventListener = () => {};
  const storage = new Map(); global.localStorage = { getItem: key => storage.get(key) ?? null, setItem: (key, val) => storage.set(key, String(val)), removeItem: key => storage.delete(key) };
  global.requestAnimationFrame = callback => { global.lastFrame = callback; };
  global.ResizeObserver = class { constructor(cb) { this.cb = cb; } observe() { this.cb(); } };
  return { Element, operations: () => operations };
};

'use strict';
(function (M) {
  const paths = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    overview: '<path d="m3 10 9-7 9 7v10H3Z"/><path d="M9 20v-7h6v7"/>',
    network: '<rect x="5" y="3" width="14" height="17" rx="3"/><path d="M5 11h14M9 20l-2 2m8-2 2 2M9 15h.01M15 15h.01M8 6h8"/>',
    build: '<path d="m4 20 7-7m2-2 7-7M3 3l5 1 1 5-3 3-5-5M15 15l6 6-3 2-6-6"/>',
    analytics: '<path d="M4 3v17h17M8 15l4-5 4 3 5-8"/>',
    events: '<path d="m12 3 10 18H2Z"/><path d="M12 9v5m0 3h.01"/>',
    settings: '<path d="m9 3-1 3-3 1 1 3-2 2 2 2-1 3 3 1 1 3h6l1-3 3-1-1-3 2-2-2-2 1-3-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.2 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4m0 3h.01"/>',
    save: '<path d="M4 3h13l4 4v14H3V3Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',
    wallet: '<path d="M20 8V5H5a2 2 0 0 1 0-4h13v4M3 3v17h18V8H4"/><path d="M21 12h-6v5h6m-3-2.5h.01"/>',
    plus: '<path d="M12 4v16M4 12h16"/>', minus: '<path d="M4 12h16"/>',
    arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>', close: '<path d="m5 5 14 14M19 5 5 19"/>',
    city: '<path d="M3 21V9h6V3h7v10h5v8ZM9 9v12m7-8v8M5 13h1m-1 4h1m6-10h1m-1 4h1m-1 4h1m5 2h1"/>',
    traffic: '<path d="m8 2-3 20M16 2l3 20M12 2v3m0 4v3m0 4v5"/>',
    passengers: '<circle cx="9" cy="7" r="3"/><path d="M3 21v-4a6 6 0 0 1 12 0v4M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5v2"/>',
    fullscreen: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    fit: '<path d="M4 8V4h4m8 0h4v4M4 16v4h4m8 0h4v-4"/><circle cx="12" cy="12" r="3"/>',
    sound: '<path d="m3 9 4 0 5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    mute: '<path d="m3 9 4 0 5-4v14l-5-4H3Zm13 0 6 6m0-6-6 6"/>',
    cloud: '<path d="M6 18a5 5 0 0 1-1-10 7 7 0 0 1 13-2 6 6 0 0 1 0 12Z"/>',
    clear: '<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
    rain: '<path d="M5 14a4 4 0 0 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 2 10M7 17l-1 4m6-4-1 4m6-4-1 4"/>',
    snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1-1-4m12 0-1 4 4 1M3 14l4 1-1 4m12 0-1-4 4-1"/>',
    fog: '<path d="M4 10a4 4 0 0 1 1-8 6 6 0 0 1 11 2 4 4 0 0 1 4 6M3 14h18M1 18h17M6 22h17"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>', play: '<path d="m8 4 12 8-12 8Z" fill="currentColor" stroke="none"/>',
    inspect: '<path d="m5 3 3 17 4-6 7-2Z"/>',
    road: '<path d="M6 3 2 21M18 3l4 18M12 3v3m0 4v4m0 4v3"/><path d="M3 8h6M15 8h6"/>',
    bulldoze: '<path d="m3 14 8-9 10 9-6 7H9ZM7 10l10 9M15 21h7"/>',
    buslane: '<path d="M2 21 5 3m17 18L19 3M12 3v3m0 4v4m0 4v3"/><path d="m15 12 2-3 2 3"/>',
    signal: '<rect x="8" y="2" width="8" height="15" rx="2"/><circle cx="12" cy="6" r="1"/><circle cx="12" cy="10" r="1"/><circle cx="12" cy="14" r="1"/><path d="M12 17v5m-4 0h8"/>',
    stop: '<path d="M4 22V4h16v8H4m6 0v6m-4 0h13m-8 0v4m8-4v4"/><path d="M8 7h8"/>',
    speed: '<path d="M3 19a10 10 0 1 1 18 0M5 12h2m10 0h2M12 5v2m0 9 5-8"/><circle cx="12" cy="16" r="2"/>',
    tram: '<path d="M8 2h8m-4 0v3M6 21l3-3m9 3-3-3"/><rect x="5" y="5" width="14" height="14" rx="3"/><path d="M5 12h14M9 16h.01m6 0h.01"/>',
    metro: '<circle cx="12" cy="12" r="10"/><path d="M6 17V7l6 7 6-7v10"/>',
    car: '<path d="M5 9 7 4h10l2 5 2 2v8H3v-8ZM5 9h14M3 14h18M6 19v2m12-2v2M6 12h.01m12 0h.01"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5"/>',
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    flag: '<path d="M5 22V3l7 2 7-2v11l-7 2-7-2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>'
  };
  M.icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.network}</svg>`;
  const e = M.escape, t = M.t;
  const icon = M.icon;
  const button = (action, text, glyph = '', cls = '', extra = '') => `<button class="button ${cls}" data-action="${action}" ${extra}>${glyph ? icon(glyph) : ''}${text}</button>`;
  const row = (key, value, cls = '') => `<div class="data-row ${cls}"><span>${t(key)}</span><strong>${value}</strong></div>`;
  const bindRow = (key, bind = key, cls = '') => row(key, `<span data-bind="${bind}"></span>`, cls);
  const objectRow = (key, bind, value) => row(key, `<span data-bind="${bind}">${value}</span>`);
  M.toolInfo = {
    road: { label: 'roadShort', hint: 'roadHint', cost: 2500 },
    stop: { label: 'stopShort', hint: 'stopHint', cost: 600 },
    signal: { label: 'signalShort', hint: 'signalHint', cost: 450 },
    close: { label: 'closeShort', hint: 'closureHint', cost: 0 },
    buslane: { label: 'laneShort', hint: 'laneHint', cost: 1200 },
    speed: { label: 'speedShort', hint: 'speedHint', cost: 150 },
    bulldoze: { label: 'removeShort', hint: 'removeHint', cost: 250 }
  };
  class UI {
    constructor(app) {
      this.app = app; this.page = 'overview'; this.modalType = null; this.routeDraft = null; this.lastInspector = 0;
      this.sidebar = document.getElementById('sidebar'); this.inspector = document.getElementById('inspector'); this.modal = document.getElementById('modal');
      this.mini = document.createElement('canvas'); this.mini.id = 'minimap'; this.mini.width = 240; this.mini.height = 180; this.mini.tabIndex = 0;
      this.mini.setAttribute('aria-label', t('map')); this.mini.setAttribute('role', 'img');
      document.getElementById('minimap-mount').appendChild(this.mini);
      this.mini.addEventListener('pointerdown', event => { const rect = this.mini.getBoundingClientRect(); app.followId = null; app.renderer.flyTo((event.clientX - rect.left) / rect.width * 2400, (event.clientY - rect.top) / rect.height * 1800); });
      this.mini.addEventListener('keydown', event => { const movement = { ArrowLeft: [-100, 0], ArrowRight: [100, 0], ArrowUp: [0, -100], ArrowDown: [0, 100] }[event.key]; if (movement) { event.preventDefault(); app.followId = null; app.renderer.pan(movement[0], movement[1]); } });
      document.addEventListener('click', event => { const target = event.target.closest('[data-action]'); if (target && !target.disabled) { event.preventDefault(); this.action(target.dataset.action, target); } });
      document.addEventListener('input', event => this.input(event.target));
      document.addEventListener('change', event => this.change(event.target));
      this.modal.addEventListener('click', event => { if (event.target === this.modal) { const r = this.modal.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) this.closeModal(); } });
      this.modal.addEventListener('close', () => { this.modalType = null; this.modal.classList.remove('modal-closing'); });
      this.modal.addEventListener('cancel', event => { event.preventDefault(); this.closeModal(); });
      document.getElementById('import-file').addEventListener('change', async event => {
        const file = event.target.files[0]; if (!file) return;
        try { if (file.size > 12 * 1024 * 1024) throw new Error('invalidSave'); const data = JSON.parse(await file.text()); app.setSimulation(M.Simulation.restore(data)); this.closeModal(); app.sim.notify('imported', '', 'success'); }
        catch (_) { this.toast({ key: 'invalidSave', level: 'warning' }); }
        event.target.value = '';
      });
    }
    translate(root = document) {
      root.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
      root.querySelectorAll('[data-title]').forEach(el => { el.title = t(el.dataset.title); el.setAttribute('aria-label', t(el.dataset.title)); });
      root.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
    }
    render() {
      document.documentElement.lang = M.lang;
      document.getElementById('city-canvas').setAttribute('aria-label', t('map'));
      this.mini.setAttribute('aria-label', t('map'));
      const nav = document.getElementById('navigation'), pages = [['overview', 'navCity'], ['network', 'navRoutes'], ['build', 'navBuild']];
      if (this.navigationLanguage !== M.lang) {
        nav.innerHTML = `<span class="nav-indicator" aria-hidden="true"></span>` + pages.map(([key, label]) => `<button class="nav-tab" data-action="page" data-page="${key}">${icon(key)}<span>${t(label)}</span></button>`).join('');
        this.navigationLanguage = M.lang;
      }
      const activeIndex = pages.findIndex(([key]) => key === this.page);
      nav.style.setProperty('--nav-index', Math.max(0, activeIndex)); nav.classList.toggle('secondary-view', activeIndex < 0);
      nav.querySelectorAll('.nav-tab').forEach(tab => { const active = tab.dataset.page === this.page; tab.classList.toggle('active', active); tab.setAttribute('aria-current', active ? 'page' : 'false'); });
      document.getElementById('speed-controls').innerHTML = `<label for="time-speed">${t('speed')}</label><select id="time-speed" data-control="time-speed" aria-label="${t('speed')}">${[1, 2, 5, 10].map(speed => `<option value="${speed}">×${speed}</option>`).join('')}</select>`;
      document.getElementById('layers').innerHTML = `<label for="map-layer">${t('view')}</label><select id="map-layer" data-control="map-layer">${[['city', 'city'], ['traffic', 'traffic'], ['transit', 'network'], ['passengers', 'passengerFlow']].map(([layer, label]) => `<option value="${layer}" ${this.app.renderer.layer === layer ? 'selected' : ''}>${t(label)}</option>`).join('')}</select>`;
      this.app.updateTool();
      this.renderPanel(); this.renderInspector(); this.translate(); this.update();
    }
    panelHeading(title, description = '') {
      return `<div class="panel-heading"><button class="mobile-close" data-action="close-panel" aria-label="${t('closePanel')}">${icon('close')}</button><h2>${t(title)}</h2>${description ? `<p>${t(description)}</p>` : ''}</div>`;
    }
    routeCards() {
      const sim = this.app.sim;
      return sim.world.routes.map(r => `<button class="route-card ${this.app.renderer.selected?.type === 'route' && this.app.renderer.selected.id === r.id ? 'selected' : ''}" data-action="select-route" data-id="${r.id}" style="--line-color:${r.color}"><span class="route-card-top"><span class="route-badge">${r.mode === 'metro' ? 'M' : r.mode === 'tram' ? 'T' : ''}${String(r.id).padStart(2, '0')}</span><strong>${t(r.mode)}</strong><span class="route-state ${r.enabled ? '' : 'disabled'}"></span></span><span class="route-title">${e(M.routeName(r))}</span><span class="route-meta">${icon('stop')}<span>${r.stops.length} ${t('stops').toLowerCase()}</span><span data-route-stat="${r.id}"></span></span></button>`).join('');
    }
    renderPanel() {
      const sim = this.app.sim;
      if (this.routeDraft?.flow === 'wizard') { this.renderRouteBuilder(); return; }
      let html = this.panelHeading(this.page === 'build' ? 'navBuild' : this.page, this.page === 'overview' ? 'overviewIntro' : this.page === 'build' ? 'toolsIntro' : '');
      if (this.page === 'overview') {
        const scenario = sim.scenario;
        html += `<section class="panel-section overview-actions">${button('page', t('manageRoutes'), 'network', 'full primary', 'data-page="network"')}${button('page', t('editRoads'), 'road', 'full', 'data-page="build"')}</section>`;
        html += `<section class="panel-section"><div class="section-label"><h3>${t('cityPulse')}</h3><span class="live-dot"></span></div>${bindRow('satisfaction')}${bindRow('delivered')}${bindRow('waitTime', 'wait')}</section>`;
        html += `<section class="panel-section"><div class="mission-card"><span class="eyebrow">${t('scenario')}</span><h3>${t(`${scenario}Goal`)}</h3><p>${t(`${scenario}Desc`)}</p>${scenario === 'sandbox' ? '' : `<div class="objective-progress"><span>${t('progress')}</span><strong data-bind="objectiveProgress"></strong><div class="progress-track"><div id="objective-fill" class="progress-fill"></div></div><small data-bind="scenarioOutcome"></small></div>`}</div></section><p class="sidebar-footnote">${t('mapControls')}</p>`;
      }
      if (this.page === 'network') html += `<section class="panel-section">${button('new-route', t('newRoute'), 'plus', 'full primary')}<div class="section-label route-list-heading"><h3>${t('activeRoutes')}</h3><span>${sim.world.routes.length}</span></div>${this.routeCards()}</section><details class="sidebar-details"><summary>${t('journeyStats')}</summary><div class="details-body">${bindRow('passengers', 'onboard')}${bindRow('waiting')}${bindRow('waitTime', 'wait')}${bindRow('boardings', 'boarded')}</div></details>`;
      if (this.page === 'build') {
        const toolButton = tool => {
          const info = M.toolInfo[tool], active = this.app.renderer.tool === tool;
          return `<button class="build-tool ${active ? 'active' : ''} ${tool === 'bulldoze' ? 'destructive' : ''}" data-action="tool" data-tool="${tool}" aria-pressed="${active}">${icon(tool)}<span><strong>${t(info.label)}</strong><small>${M.money(info.cost)}</small></span><span class="tool-radio" aria-hidden="true">${active ? icon('check') : ''}</span></button>`;
        };
        html += `<section class="panel-section build-tools">${['road', 'stop', 'signal'].map(toolButton).join('')}</section><details class="sidebar-details" ${['close', 'buslane', 'speed', 'bulldoze'].includes(this.app.renderer.tool) ? 'open' : ''}><summary>${t('moreTools')}</summary><div class="details-body build-tools">${['close', 'buslane', 'speed', 'bulldoze'].map(toolButton).join('')}</div></details><div class="build-exit">${this.app.renderer.tool !== 'inspect' ? button('end-tool', t('editDone') + ' · Esc', 'check', 'full') : `<p class="body-copy">${t('inspectHint')}</p>`}</div>`;
      }
      if (this.page === 'analytics') {
        html += `<section class="panel-section"><div class="section-label"><h3>${t('cityPulse')}</h3><span>LIVE</span></div>${bindRow('vehicles', 'active')}${bindRow('passengers', 'onboard')}${bindRow('avgSpeed')}${bindRow('congestion')}${bindRow('waitTime', 'wait')}${bindRow('satisfaction')}</section><section class="panel-section"><h3 style="font-size:12px;font-weight:500">${t('trend')}</h3><canvas id="analytics-chart" class="chart" width="440" height="180"></canvas><div class="chart-labels"><span>${t('lastMinutes')}</span><span>${t('kmh')}</span></div></section><section class="panel-section"><div class="section-label"><h3>${t('districtLoad')}</h3></div><div id="district-bars"></div></section><section class="panel-section">${bindRow('income', 'income', 'positive')}${bindRow('expenses', 'expenses', 'negative')}${bindRow('budget')}</section><section class="panel-section">${button('layer-traffic', t('traffic'), 'traffic', 'full')}${button('layer-passengers', t('passengerFlow'), 'passengers', 'full', 'style="margin-top:9px"')}</section>`;
      }
      if (this.page === 'events') html += `<section class="panel-section"><div class="section-label"><h3>${t('activeEvents')}</h3><span>${sim.events.filter(e => !e.resolved).length}</span></div><div id="events-list">${this.eventsHTML()}</div>${button('event-modal', t('runEvent'), 'plus', 'full outline-add')}</section><section class="panel-section"><div class="section-label"><h3>${t('notifications')}</h3></div><div id="activity-log">${this.logsHTML()}</div></section>`;
      this.sidebar.classList.toggle('page-enter', this.renderedPage !== this.page); this.renderedPage = this.page;
      this.sidebar.innerHTML = html; this.translate(this.sidebar);
    }
    eventsHTML() {
      const sim = this.app.sim, events = sim.events.filter(e => !e.resolved);
      if (!events.length) return `<p class="body-copy" style="margin-bottom:20px">${t('noEvents')}. ${t('noEventsDesc')}</p>`;
      return events.map(event => `<div class="event-card"><strong>${t(event.type)}</strong><p>${t(event.type === 'signalFailure' ? 'signalFailureDesc' : 'eventEffect')}</p><div class="event-meta">${t('junction')} #${event.node + 1} · ${Math.ceil(Math.max(0, event.until - sim.elapsed))} ${t('seconds')}</div>${button('locate-event', t('choose'), 'fit', '', `data-id="${e(event.id)}"`)} ${button('resolve-event', t('resolve'), '', '', `data-id="${e(event.id)}"`)}</div>`).join('');
    }
    logsHTML() {
      return this.app.sim.messages.slice(0, 12).map(m => `<div class="log-item"><small>${M.formatTime(m.time)}</small>${e(t(m.key))}${m.detail ? ` · ${e(t(m.detail))}` : ''}</div>`).join('') || `<p class="body-copy">${t('cityReady')}</p>`;
    }
    renderInspector() {
      if (this.inspector.contains(document.activeElement) && ['INPUT', 'SELECT'].includes(document.activeElement.tagName)) return;
      const sim = this.app.sim, w = sim.world, sel = this.app.renderer.selected;
      if (!sel) { this.inspector.innerHTML = ''; this.inspectorRenderKey = null; this.inspectorSelectionKey = null; document.body.classList.remove('inspector-open'); return; }
      const entity = sel.type === 'vehicle' ? sim.traffic.vehicles.find(v => v.id === sel.id) : sel.type === 'route' ? w.routes.find(r => r.id === sel.id) : sel.type === 'stop' ? w.stops.find(s => s.id === sel.id) : sel.type === 'node' ? w.nodes[sel.id] : sel.type === 'edge' ? w.edges[sel.id] : w.blocks[sel.id];
      if (!entity) { this.app.renderer.selected = null; this.inspector.innerHTML = ''; this.inspectorRenderKey = null; document.body.classList.remove('inspector-open'); return; }
      const selectionKey = `${sel.type}:${sel.id}`;
      const renderKey = `${selectionKey}:${M.lang}:${w.revision}:${sel.type === 'route' ? JSON.stringify([entity.name, entity.fleet, entity.enabled, entity.interval, entity.stops]) : ''}`;
      if (renderKey === this.inspectorRenderKey) return;
      this.inspector.classList.toggle('selection-enter', selectionKey !== this.inspectorSelectionKey);
      this.inspectorRenderKey = renderKey; this.inspectorSelectionKey = selectionKey;
      let html = `<div class="inspector-head"><h2>${t('inspector')}</h2><span class="tiny-status">${sel ? t('selected') : 'LIVE'}</span><button class="mobile-close" data-action="close-inspector" aria-label="${t('closePanel')}">${icon('close')}</button></div>`;
      let object = '';
      if (sel?.type === 'route') {
        const r = w.routes.find(r => r.id === sel.id);
        if (r) {
          const fleet = sim.traffic.vehicles.filter(v => v.routeId === r.id), onboard = fleet.reduce((n, v) => n + v.passengers.length, 0), capacity = fleet.length * M.TYPES[r.mode].capacity;
          object = `<section class="panel-section"><div class="object-title"><span class="route-badge" style="--line-color:${r.color};height:36px;min-width:37px">${r.mode === 'metro' ? 'M' : r.mode === 'tram' ? 'T' : ''}${r.id}</span><div><small>${t(r.mode)}</small><h3>${e(M.routeName(r))}</h3></div></div>${objectRow('fleet', 'objectFleet', fleet.length)}${objectRow('onBoard', 'objectOnboard', `${onboard} / ${capacity}`)}${objectRow('occupancy', 'objectOccupancy', `${M.num(capacity ? onboard / capacity * 100 : 0)}%`)}<div class="progress-track"><div id="line-occupancy" class="progress-fill" style="width:${capacity ? onboard / capacity * 100 : 0}%;background:${r.color}"></div></div><label class="toggle-row">${t('lineEnabled')}<input type="checkbox" data-control="route-enabled" data-id="${r.id}" ${r.enabled ? 'checked' : ''}></label><div class="form-row" style="margin-top:18px"><label for="route-fleet">${t('fleet')}<output>${r.fleet}</output></label><input id="route-fleet" type="range" min="0" max="30" value="${r.fleet}" data-control="route-fleet" data-id="${r.id}"></div><details class="sidebar-details advanced-section"><summary>${t('advanced')}</summary><div class="details-body"><div class="form-row"><label for="route-interval">${t('interval')}<output>${r.interval} ${t('min')}</output></label><input id="route-interval" type="range" min="1" max="20" value="${r.interval}" data-control="route-interval" data-id="${r.id}"></div></div></details><p class="body-copy" style="font-size:9px;margin-bottom:16px">${t('purchase')}: ${M.money(this.vehicleCost(r.mode))}</p>${button('edit-route', t('editRoute'), 'network', 'full', `data-id="${r.id}"`)}</section><section class="panel-section"><div class="section-label"><h3>${t('stopSequence')}</h3><span>${r.stops.length}</span></div><div style="--line-color:${r.color}">${r.stops.map(id => `<div class="line-stop"><button data-action="select-stop" data-id="${id}">${e(M.stopName(w.stops.find(s => s.id === id)))}</button></div>`).join('')}</div></section><section class="panel-section">${button('delete-route-confirm', t('deleteRoute'), 'trash', 'full danger', `data-id="${r.id}"`)}</section>`;
        }
      }
      if (sel?.type === 'vehicle') {
        const v = sim.traffic.vehicles.find(v => v.id === sel.id);
        if (v) object = `<section class="panel-section">${this.objectTitle(t(v.mode), `#${String(v.id).padStart(4, '0')}`, ['car', 'taxi', 'truck', 'emergency'].includes(v.mode) ? 'car' : v.mode === 'bus' ? 'network' : v.mode)}${objectRow('speed', 'objectSpeed', `${M.num(v.speed * 1.28)} ${t('kmh')}`)}${objectRow('destination', 'objectDestination', `${t('junction')} ${v.destination + 1}`)}${v.routeId ? row('route', `${v.routeId}`) + objectRow('onBoard', 'objectPassengers', `${v.passengers.length} / ${M.TYPES[v.mode].capacity}`) : ''}${objectRow('length', 'objectDistance', `${M.num(v.distance || 0)} ${t('meters')}`)}${button('follow', t('follow'), 'fit', 'full', `data-id="${v.id}"`)}</section>`;
      }
      if (sel?.type === 'stop') {
        const s = w.stops.find(s => s.id === sel.id);
        if (s) object = `<section class="panel-section">${this.objectTitle(M.stopName(s), t(s.mode), 'stop')}${button('add-to-route', t('addToRoute'), 'plus', 'full primary', `data-id="${s.id}"`)}${objectRow('passengersWaiting', 'objectWaiting', s.queue.length)}${objectRow('departures', 'objectDepartures', s.boarded)}${objectRow('arrivals', 'objectArrivals', s.arrived)}${objectRow('waitTime', 'objectWait', `${M.num(s.boarded ? s.waitTotal / s.boarded * .5 : 0, 1)} ${t('min')}`)}<div class="form-row" style="margin-top:14px"><label for="stop-mode">${t('stopMode')}</label><select id="stop-mode" data-control="stop-mode" data-id="${s.id}">${['bus', 'tram', 'metro'].map(mode => `<option value="${mode}" ${mode === s.mode ? 'selected' : ''}>${t(mode)}</option>`).join('')}</select></div></section><section class="panel-section"><div class="section-label"><h3>${t('activeRoutes')}</h3></div>${w.routes.filter(r => r.stops.includes(s.id)).map(r => button('select-route', e(M.routeName(r)), 'network', 'full', `data-id="${r.id}" style="margin-bottom:8px"`)).join('')}${button('remove-stop', t('removeStop'), 'trash', 'full danger', `data-id="${s.id}"`)}</section>`;
      }
      if (sel?.type === 'edge') {
        const edge = w.edges[sel.id];
        if (edge) object = `<section class="panel-section">${this.objectTitle(`${t(edge.bridge ? 'bridge' : 'road')} #${edge.id + 1}`, t(!edge.built ? 'roadUnbuilt' : edge.closed || edge.eventUntil ? 'roadClosed' : 'roadOpen'), 'road')}${row('length', `${edge.length} ${t('meters')}`)}${objectRow('vehicles', 'objectTraffic', edge.density)}<div class="form-row" style="margin-top:15px"><label for="edge-speed">${t('speedLimit')}</label><select id="edge-speed" data-control="edge-speed" data-id="${edge.id}">${[30, 40, 60].map(n => `<option value="${n}" ${n === edge.limit ? 'selected' : ''}>${n} ${t('kmh')}</option>`).join('')}</select></div>${button('road-close', t(edge.closed ? 'roadOpen' : 'close'), 'close', 'full', `data-id="${edge.id}" ${!edge.built ? 'disabled' : ''}`)}${button('road-buslane', t('buslane'), 'buslane', `full ${edge.busLane ? 'primary' : ''}`, `data-id="${edge.id}" style="margin-top:8px" ${!edge.built ? 'disabled' : ''}`)}</section>`;
      }
      if (sel?.type === 'node') {
        const n = w.nodes[sel.id];
        if (n) object = `<section class="panel-section">${this.objectTitle(`${t('junction')} #${n.id + 1}`, t(n.signal ? 'signalOn' : 'signalOff'), 'signal')}<details class="sidebar-details advanced-section"><summary>${t('advanced')}</summary><div class="details-body"><div class="form-row"><label for="signal-cycle">${t('signalCycle')}<output>${n.cycle} ${t('seconds')}</output></label><input id="signal-cycle" type="range" min="5" max="60" value="${n.cycle}" data-control="signal-cycle" data-id="${n.id}"></div></div></details>${button('toggle-signal', t(n.signal ? 'switchOff' : 'switchOn'), 'signal', 'full', `data-id="${n.id}"`)}${button('add-stop-node', t('addStop'), 'stop', 'full', `data-id="${n.id}" style="margin-top:9px"`)}</section>`;
      }
      if (sel?.type === 'block') {
        const b = w.blocks[sel.id]; if (b) object = `<section class="panel-section">${this.objectTitle(t(b.kind), `#${String(b.id + 1).padStart(3, '0')}`, b.kind === 'park' ? 'clear' : 'city')}${row('buildings', b.buildings.length)}<p class="body-copy" style="margin-top:14px">${t('streetLights')}</p></section>`;
      }
      if (!object) { this.app.renderer.selected = null; this.inspector.innerHTML = ''; document.body.classList.remove('inspector-open'); return; }
      html += object;
      this.inspector.innerHTML = html; this.translate(this.inspector);
    }
    objectTitle(title, subtitle, glyph) { return `<div class="object-title"><span class="object-icon">${icon(glyph)}</span><div><small>${e(subtitle)}</small><h3>${e(title)}</h3></div></div>`; }
    vehicleCost(mode) { return { bus: 7000, tram: 16000, metro: 30000 }[mode]; }
    startRoute(stopId = null) {
      if (this.app.sim.world.routes.length >= 30) { this.app.sim.notify('maxRoutes', '', 'warning'); return; }
      this.closeModal();
      const renderer = this.app.renderer;
      this.routeDraft = { flow: 'wizard', step: 1, id: null, mode: 'bus', name: '', stops: stopId === null ? [] : [stopId], previousLayer: renderer.layer };
      this.page = 'network'; renderer.tool = 'route'; renderer.selected = null; this.app.followId = null;
      renderer.setLayer('city'); document.body.classList.add('route-planning', 'panel-open'); document.body.classList.remove('inspector-open');
      this.app.updateTool(); this.render();
    }
    cancelRoute(render = true) {
      if (this.routeDraft?.flow !== 'wizard') return;
      const previousLayer = this.routeDraft.previousLayer;
      this.routeDraft = null; this.app.renderer.routePreview = null; this.app.renderer.tool = 'inspect';
      this.app.renderer.setLayer(previousLayer); document.body.classList.remove('route-planning'); this.app.updateTool();
      if (render) this.render();
    }
    routePreview() {
      const d = this.routeDraft, s = this.app.sim;
      const nodes = d.stops.map(id => s.world.stops.find(stop => stop.id === id)?.node);
      const paths = nodes.length < 2 ? [] : nodes.map((node, i) => s.traffic.pathfinder.find(node, nodes[(i + 1) % nodes.length], d.mode === 'tram' ? 'bus' : d.mode));
      const preview = { stops: [...d.stops], paths, valid: nodes.length >= 2 && paths.every(path => path.length >= 2), mode: d.mode };
      this.app.renderer.routePreview = preview;
      return preview;
    }
    renderRouteBuilder() {
      const d = this.routeDraft, w = this.app.sim.world, preview = this.routePreview();
      const listOpen = this.sidebar.querySelector('[data-picker]')?.open;
      const advancedOpen = this.sidebar.querySelector('[data-draft-settings]')?.open;
      const selected = d.stops.map((id, i) => `<li><span class="step-number">${i + 1}</span><span>${e(M.stopName(w.stops.find(stop => stop.id === id)))}</span>${d.step === 1 ? `<button class="icon-button" data-action="draft-stop" data-id="${id}" aria-label="${t('removeFromDraft')}">${icon('close')}</button>` : ''}</li>`).join('');
      const picker = `<details class="sidebar-details" data-picker ${listOpen ? 'open' : ''}><summary>${t('chooseFromList')}</summary><div class="details-body stop-picker">${w.stops.map(stop => `<button class="stop-option ${d.stops.includes(stop.id) ? 'selected' : ''}" data-action="draft-stop" data-id="${stop.id}" aria-pressed="${d.stops.includes(stop.id)}">${e(M.stopName(stop))}</button>`).join('')}</div></details>`;
      let content = `<div class="route-steps" aria-label="${t('routeSteps')}">${['chooseStopsStep', 'previewStep', 'launchStep'].map((key, i) => `<span class="${d.step === i + 1 ? 'current' : ''}" ${d.step === i + 1 ? 'aria-current="step"' : ''}><b>${i + 1}</b>${t(key)}</span>`).join('')}</div><div class="panel-heading"><span class="eyebrow">${t('newRoute')}</span><h2>${t(['', 'chooseStopsTitle', 'previewTitle', 'launchTitle'][d.step])}</h2><p aria-live="polite">${t(['', 'chooseStopsHint', 'previewHint', 'launchHint'][d.step])}</p></div>`;
      content += `<section class="panel-section"><ol class="draft-stops">${selected || `<li class="body-copy">${t('emptyDraft')}</li>`}</ol>${d.step === 1 ? picker : ''}`;
      if (d.step >= 2) content += `<div class="route-summary">${row('vehicles', t(d.mode) + ' × 1')}${row('createCost', M.money(this.vehicleCost(d.mode)))}<p class="body-copy ${preview.valid ? '' : 'negative'}">${t(preview.valid ? 'routeReady' : 'invalidRoute')}</p></div>`;
      if (d.step === 2) content += `<details class="sidebar-details" data-draft-settings ${advancedOpen ? 'open' : ''}><summary>${t('advanced')}</summary><div class="details-body"><div class="form-row"><label for="line-name">${t('routeName')}</label><input id="line-name" type="text" maxlength="45" value="${e(d.name)}" data-control="draft-name"></div><div class="form-row"><label for="line-mode">${t('vehicles')}</label><select id="line-mode" data-control="draft-mode">${['bus', 'tram', 'metro'].map(mode => `<option value="${mode}" ${mode === d.mode ? 'selected' : ''}>${t(mode)}</option>`).join('')}</select></div></div></details>`;
      content += `</section><div class="builder-footer">${d.step > 1 ? button('route-back', t('back'), '', '') : button('cancel-route', t('cancel'))}${button(d.step === 3 ? 'save-route' : 'route-next', t(d.step === 3 ? 'launchRoute' : 'next'), d.step === 3 ? 'play' : 'arrow', 'primary', `${d.step === 1 ? d.stops.length < 2 ? 'disabled' : '' : !preview.valid ? 'disabled' : ''}`)}</div>${d.step > 1 ? `<button class="text-button builder-cancel" data-action="cancel-route">${t('cancel')}</button>` : ''}`;
      this.sidebar.innerHTML = content;
    }
    chooseStopRoute(id) {
      const w = this.app.sim.world;
      if (!w.stops.some(stop => stop.id === id)) return;
      this.modalType = 'stop-route';
      this.modalHTML('addToRoute', `<p class="body-copy">${t('addStopRouteHint')}</p><div class="stop-route-options">${button('route-from-stop', t('newRoute'), 'plus', 'full primary', `data-id="${id}"`)}${w.routes.filter(route => !route.stops.includes(id)).map(route => button('append-route-stop', e(M.routeName(route)), 'network', 'full', `data-id="${id}" data-route="${route.id}"`)).join('')}</div>`);
    }
    update() {
      const s = this.app.sim, m = s.metrics, hour = s.minutes / 60 % 24;
      const objectiveProgress = s.scenario === 'transit' ? `${s.delivered}/100 · ${m.transit}/14` : s.scenario === 'snow' ? `${Math.min(240, Math.floor(s.elapsed))}/240 ${t('seconds')}` : `${M.num(m.congestion)}% · ${M.num(m.avgSpeed)} ${t('kmh')}`;
      const objectiveFraction = s.result === 'won' ? 1 : s.scenario === 'transit' ? Math.min(s.delivered / 100, m.transit / 14) : s.scenario === 'snow' ? s.elapsed / 240 : s.targetHeld / 15;
      const fill = document.getElementById('objective-fill'); if (fill) fill.style.width = `${M.clamp(objectiveFraction, 0, 1) * 100}%`;
      const values = {
        budget: M.money(s.budget), scenario: t(s.scenario === 'snow' ? 'snowScenario' : s.scenario), active: M.num(m.active), avgSpeed: M.num(m.avgSpeed, 1), congestion: M.num(m.congestion, 0), waiting: M.num(m.waiting), onboard: M.num(m.onboard), wait: `${M.num(m.wait, 1)} ${t('min')}`, satisfaction: `${M.num(m.satisfaction)}%`, delivered: M.num(s.delivered), income: M.money(s.income), expenses: M.money(s.expenses), time: M.formatTime(s.minutes), day: 1 + Math.floor(s.minutes / 1440), weather: t(s.weather), trafficPeriod: t(hour >= 7 && hour < 10 ? 'morning' : hour >= 17 && hour < 20 ? 'evening' : hour < 6 || hour >= 22 ? 'night' : 'daytime'), trafficState: t(m.congestion > 60 ? 'heavy' : m.congestion > 35 ? 'busy' : 'flowing'), runState: t(s.paused ? 'paused' : 'running'), boarded: M.num(s.boarded), objectiveProgress, scenarioOutcome: s.result ? t(s.result === 'won' ? 'won' : 'lost') : `${Math.floor(s.elapsed)} / 900 ${t('seconds')}`
      };
      const selection = this.app.renderer.selected;
      const vehicle = selection?.type === 'vehicle' ? s.traffic.vehicles.find(v => v.id === selection.id) : null;
      const route = selection?.type === 'route' ? s.world.routes.find(r => r.id === selection.id) : null;
      const stop = selection?.type === 'stop' ? s.world.stops.find(stop => stop.id === selection.id) : null;
      const fleet = route ? s.traffic.vehicles.filter(v => v.routeId === route.id) : [];
      const onboard = fleet.reduce((count, v) => count + v.passengers.length, 0), capacity = route ? fleet.length * M.TYPES[route.mode].capacity : 0;
      Object.assign(values, {
        objectSpeed: `${M.num((vehicle?.speed || 0) * 1.28)} ${t('kmh')}`, objectDistance: `${M.num(vehicle?.distance || 0)} ${t('meters')}`,
        objectPassengers: `${vehicle?.passengers.length || 0} / ${vehicle ? M.TYPES[vehicle.mode].capacity : 0}`, objectDestination: `${t('junction')} ${(vehicle?.destination ?? 0) + 1}`,
        objectFleet: fleet.length, objectOnboard: `${onboard} / ${capacity}`, objectOccupancy: `${M.num(capacity ? onboard / capacity * 100 : 0)}%`,
        objectWaiting: stop?.queue.length || 0, objectDepartures: stop?.boarded || 0, objectArrivals: stop?.arrived || 0,
        objectWait: `${M.num(stop?.boarded ? stop.waitTotal / stop.boarded * .5 : 0, 1)} ${t('min')}`,
        objectTraffic: selection?.type === 'edge' ? s.world.edges[selection.id]?.density || 0 : 0
      });
      const occupancy = document.getElementById('line-occupancy'); if (occupancy) occupancy.style.width = `${capacity ? onboard / capacity * 100 : 0}%`;
      document.querySelectorAll('[data-bind]').forEach(el => { const value = values[el.dataset.bind]; if (value !== undefined && el.textContent !== String(value)) el.textContent = value; });
      document.querySelectorAll('[data-route-stat]').forEach(el => { const fleet = s.traffic.vehicles.filter(v => v.routeId === Number(el.dataset.routeStat)); el.textContent = `${fleet.length} ${t('fleetUnit')} · ${fleet.reduce((n, v) => n + v.passengers.length, 0)} ${t('passengersUnit')}`; });
      document.getElementById('pause-badge').hidden = !s.paused;
      const pause = document.getElementById('pause-button'); pause.innerHTML = icon(s.paused ? 'play' : 'pause') + `<span>${t(s.paused ? 'resumeShort' : 'pauseShort')}</span>`; pause.title = t(s.paused ? 'resume' : 'pause'); pause.setAttribute('aria-label', pause.title);
      document.getElementById('time-speed').value = s.speed;
      document.getElementById('map-layer').value = this.app.renderer.layer;
      document.getElementById('weather-icon').innerHTML = icon(s.weather);
      document.getElementById('zoom-value').textContent = `${Math.round(this.app.renderer.camera.zoom * 100)}%`;
      const scale = document.querySelector('.map-scale > span'); scale.style.width = `${Math.min(75, 160 * this.app.renderer.camera.zoom)}px`;
      this.drawGraph(document.getElementById('analytics-chart'));
      const bars = document.getElementById('district-bars'); if (bars) bars.innerHTML = ['north', 'south', 'east', 'industrial'].map((key, i) => `<div class="district-row"><div><span>${t(key)}</span><span>${m.districts[i]}</span></div><div class="progress-track"><div class="progress-fill" style="width:${m.districts[i] / (Math.max(...m.districts) || 1) * 100}%"></div></div></div>`).join('');
      const events = document.getElementById('events-list'); if (events && !events.contains(document.activeElement)) events.innerHTML = this.eventsHTML();
      const logs = document.getElementById('activity-log'); if (logs) logs.innerHTML = this.logsHTML();
      const sound = document.querySelector('[data-action="sound"]'); if (sound) sound.setAttribute('aria-pressed', String(this.app.audio.enabled));
    }
    drawGraph(canvas, tiny = false) {
      if (!canvas) return;
      const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height, history = this.app.sim.history;
      c.clearRect(0, 0, w, h);
      if (!tiny) { c.strokeStyle = '#9db58020'; c.lineWidth = 1; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, h * i / 4); c.lineTo(w, h * i / 4); c.stroke(); } }
      if (history.length < 2) return;
      const max = Math.max(45, ...history.map(h => h.speed)), points = history.map((v, i) => ({ x: i / (history.length - 1) * w, y: h - 8 - v.speed / max * (h - 20) }));
      const gradient = c.createLinearGradient(0, 0, 0, h); gradient.addColorStop(0, '#b5cc8960'); gradient.addColorStop(1, '#b5cc8900');
      c.beginPath(); c.moveTo(0, h); points.forEach(p => c.lineTo(p.x, p.y)); c.lineTo(w, h); c.closePath(); c.fillStyle = gradient; c.fill();
      c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.strokeStyle = tiny ? '#6b8a5b' : '#b8ce98'; c.lineWidth = tiny ? 1.3 : 2.2; c.stroke();
    }
    toast(message) {
      const stack = document.getElementById('toasts'), el = document.createElement('div'); el.className = `toast ${message.level || ''}`;
      el.textContent = `${t(message.key)}${message.detail ? ` · ${t(message.detail)}` : ''}`; stack.appendChild(el); while (stack.children.length > 3) stack.firstChild.remove(); setTimeout(() => el.remove(), 5000);
    }
    modalHTML(title, body, footer = '') {
      this.modalCloseAnimation?.cancel(); this.modalCloseAnimation = null;
      this.modal.classList.remove('modal-closing');
      this.modal.setAttribute('data-view', this.modalType || '');
      document.getElementById('modal-content').innerHTML = `<div class="modal-header"><div><span class="eyebrow">METROPOLIS / ${t('control')}</span><h2>${t(title)}</h2></div><button class="icon-button" data-action="close-modal" aria-label="${t('closePanel')}">${icon('close')}</button></div><div class="modal-body">${body}</div>${footer ? `<div class="modal-footer">${footer}</div>` : ''}`;
      if (!this.modal.open) this.modal.showModal();
    }
    closeModal() {
      this.modalType = null;
      if (!this.modal.open || this.app.renderer.reducedMotion || !this.modal.animate) { this.modal.close(); return; }
      this.modalCloseAnimation?.cancel();
      this.modal.classList.add('modal-closing');
      const animation = this.modal.animate([{ opacity: 1, transform: 'translateY(0) scale(1)' }, { opacity: 0, transform: 'translateY(6px) scale(.985)' }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
      this.modalCloseAnimation = animation;
      animation.finished.then(() => { if (this.modalCloseAnimation === animation) { this.modal.close(); animation.cancel(); this.modalCloseAnimation = null; } }).catch(() => {});
    }
    openMenu() {
      this.modalType = 'menu';
      const item = (action, label, glyph, extra = '') => `<button class="menu-item" data-action="${action}" ${extra}>${icon(glyph)}<span>${t(label)}</span>${icon('arrow')}</button>`;
      this.modalHTML('menu', `<section class="menu-group"><h3>${t('reportsMenu')}</h3>${item('page', 'analytics', 'analytics', 'data-page="analytics"')}${item('page', 'events', 'events', 'data-page="events"')}</section><section class="menu-group"><h3>${t('cityMenu')}</h3>${item('saves', 'saves', 'save')}${item('scenarios', 'scenarios', 'flag')}</section><section class="menu-group"><h3>${t('preferencesMenu')}</h3>${item('settings', 'settings', 'settings')}${item('help', 'help', 'help')}</section>`);
    }
    openScenarios() {
      this.modalType = 'scenarios';
      const body = `<p class="body-copy">${t('restartNotice')}</p><div class="scenario-grid">${[['sandbox', 'city', 'sandbox'], ['gridlock', 'traffic', 'gridlock'], ['transit', 'network', 'transit'], ['snow', 'snow', 'snowScenario']].map(([scenario, glyph, label]) => `<button class="scenario-card" data-action="start-scenario" data-scenario="${scenario}">${icon(glyph)}<h3>${t(label)}</h3><p>${t(`${scenario}Desc`)}</p><span>${t('startScenario')}${icon('arrow')}</span></button>`).join('')}</div><p class="body-copy">${t('loseRule')}</p>`;
      this.modalHTML('scenarios', body);
    }
    openSaves() {
      this.modalType = 'saves';
      const saves = M.Storage.list();
      this.modalHTML('saveCity', `<p class="body-copy">${t('storageHint')}</p>${['1', '2', '3', 'auto'].map(slot => { const saved = saves[slot]; return `<div class="save-slot"><div class="slot-icon">${icon('save')}</div><div class="save-slot-text"><strong>${slot === 'auto' ? t('auto') : `${t('slot')} 0${slot}`}</strong><small>${saved ? `${M.formatTime(saved.minutes)} · ${new Date(saved.savedAt).toLocaleString(M.lang === 'ru' ? 'ru-RU' : 'en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}` : t('empty')}</small></div>${slot !== 'auto' ? button('save-slot', t('save'), '', '', `data-slot="${slot}"`) : ''}${button('load-slot', t('load'), '', '', `data-slot="${slot}" ${saved ? '' : 'disabled'}`)}${saved ? `<button class="icon-button" data-action="delete-save" data-slot="${slot}" aria-label="${t('delete')}">${icon('trash')}</button>` : ''}</div>`; }).join('')}<div class="button-pair">${button('export', t('export'), 'download', 'full')}${button('import', t('import'), 'upload', 'full')}</div>`);
    }
    openSettings() {
      this.modalType = 'settings'; const s = this.app.sim;
      const range = (id, label, control, value, min, max, step, output) => `<div class="form-row"><label for="${id}">${t(label)}<output>${output}</output></label><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-control="${control}"></div>`;
      const weather = `<div class="form-row"><label for="weather-setting">${t('weather')}</label><select id="weather-setting" data-control="weather" ${s.scenario === 'snow' && !s.result ? 'disabled' : ''}>${['clear', 'rain', 'fog', 'snow'].map(k => `<option value="${k}" ${k === s.weather ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></div>`;
      const language = `<div class="form-row"><label for="language-setting">${t('language')}</label><select id="language-setting" data-control="language"><option value="ru" ${M.lang === 'ru' ? 'selected' : ''}>${t('russian')}</option><option value="en" ${M.lang === 'en' ? 'selected' : ''}>English</option></select></div>`;
      const advanced = range('time-setting', 'displayTime', 'city-time', Math.floor(s.minutes % 1440), 0, 1439, 1, M.formatTime(s.minutes)) + range('density-setting', 'density', 'density', s.density, 200, 700, 10, s.density) + range('fare-setting', 'fare', 'fare', s.fare, 0, 10, .5, '$' + s.fare.toFixed(1)) + `<label class="toggle-row">${t('randomEvents')}<input type="checkbox" data-control="auto-events" ${s.autoEvents ? 'checked' : ''}></label><div class="form-row"><label for="quality-setting">${t('quality')}</label><select id="quality-setting" data-control="quality">${['high', 'low'].map(k => `<option value="${k}" ${k === this.app.renderer.quality ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></div>`;
      this.modalHTML('settings', `<section class="settings-group"><div class="two-columns">${weather}${language}</div>${s.scenario === 'snow' && !s.result ? `<p class="body-copy">${t('snowLocked')}</p>` : ''}${button('fullscreen', t('fullscreen'), 'fullscreen')}</section><section class="settings-group"><h3>${t('sound')}</h3>${range('volume-setting', 'volume', 'volume', this.app.audio.volume, 0, 1, .05, Math.round(this.app.audio.volume * 100) + '%')}${button('sound', t(this.app.audio.enabled ? 'soundOff' : 'soundOn'), 'sound')}</section><details class="sidebar-details advanced-section"><summary>${t('advanced')}</summary><div class="details-body">${advanced}</div></details>`, button('close-modal', t('done'), 'check', 'primary'));
    }
    openRoute(id = null) {
      const r = this.app.sim.world.routes.find(r => r.id === id);
      this.modalType = 'route'; this.routeDraft = { id, name: r?.name || '', mode: r?.mode || 'bus', stops: r ? [...r.stops] : [] };
      this.modalHTML(r ? 'editRoute' : 'newRoute', `<div class="two-columns"><div class="form-row"><label for="line-name">${t('routeName')}</label><input id="line-name" type="text" maxlength="45" value="${e(this.routeDraft.name)}" data-control="draft-name"></div><div class="form-row"><label for="line-mode">${t('vehicles')}</label><select id="line-mode" data-control="draft-mode" ${r ? 'disabled' : ''}>${['bus', 'tram', 'metro'].map(mode => `<option value="${mode}" ${mode === this.routeDraft.mode ? 'selected' : ''}>${t(mode)}</option>`).join('')}</select></div></div><p class="body-copy">${t('selectStops')}</p><div class="stop-picker" id="stop-picker"></div>`, `<div class="cost-label">${t(r ? 'updateRoute' : 'createCost')}<strong id="route-cost">${M.money(r ? 0 : this.vehicleCost('bus'))}</strong></div>${button('close-modal', t('cancel'))}${button('save-route', t(r ? 'save' : 'newRoute'), 'check', 'primary', 'id="save-route-button"')}`);
      this.renderStopPicker();
    }
    renderStopPicker() {
      const draft = this.routeDraft, stops = this.app.sim.world.stops;
      document.getElementById('stop-picker').innerHTML = stops.map(stop => { const i = draft.stops.indexOf(stop.id); return `<button class="stop-option ${i >= 0 ? 'selected' : ''}" data-action="draft-stop" data-id="${stop.id}" aria-pressed="${i >= 0}"><span>${i >= 0 ? i + 1 : '+'}</span>${e(M.stopName(stop))}</button>`; }).join('');
      document.getElementById('save-route-button').disabled = draft.stops.length < 2;
      document.getElementById('route-cost').textContent = M.money(draft.id ? 0 : this.vehicleCost(draft.mode));
    }
    input(el) {
      const c = el.dataset.control, s = this.app.sim; if (!c) return;
      const output = el.closest('.form-row')?.querySelector('output');
      if (['route-fleet', 'route-interval', 'signal-cycle', 'density'].includes(c) && output) output.textContent = el.value + (c === 'route-interval' ? ` ${t('min')}` : c === 'signal-cycle' ? ` ${t('seconds')}` : '');
      if (c === 'city-time') { s.minutes = Math.floor(s.minutes / 1440) * 1440 + Number(el.value); if (output) output.textContent = M.formatTime(s.minutes); }
      if (c === 'density') s.density = Number(el.value);
      if (c === 'fare') { s.fare = Number(el.value); if (output) output.textContent = `$${s.fare.toFixed(1)}`; }
      if (c === 'volume') { this.app.audio.setVolume(Number(el.value)); if (output) output.textContent = `${Math.round(Number(el.value) * 100)}%`; }
      if (c === 'signal-cycle') s.world.nodes[Number(el.dataset.id)].cycle = Number(el.value);
      if (c === 'draft-name') this.routeDraft.name = el.value;
      if (c === 'route-interval') { const route = s.world.routes.find(r => r.id === Number(el.dataset.id)); route.interval = Number(el.value); }
    }
    change(el) {
      const c = el.dataset.control, s = this.app.sim, id = Number(el.dataset.id); if (!c) return;
      if (c === 'route-fleet') {
        const route = s.world.routes.find(r => r.id === id), target = Number(el.value), cost = Math.max(0, target - route.fleet) * this.vehicleCost(route.mode);
        if (s.spend(cost)) { route.fleet = target; s.traffic.syncFleet(); }
        el.value = route.fleet; const output = el.closest('.form-row')?.querySelector('output'); if (output) output.textContent = route.fleet; this.renderInspector();
      }
      if (c === 'route-enabled') { const r = s.world.routes.find(r => r.id === id); if (r.stops.length < 2) { el.checked = false; s.notify('invalidRoute', '', 'warning'); return; } r.enabled = el.checked; s.traffic.syncFleet(); this.renderPanel(); }
      if (c === 'edge-speed') { if (s.spend(150)) { s.world.edges[id].limit = Number(el.value); s.world.rebuild(); } else el.value = s.world.edges[id].limit; }
      if (c === 'stop-mode') { const stop = s.world.stops.find(stop => stop.id === id); stop.mode = el.value; s.world.revision++; }
      if (c === 'time-speed') { s.speed = Number(el.value); this.update(); }
      if (c === 'map-layer') { this.app.renderer.setLayer(el.value); this.update(); }
      if (c === 'weather') s.weather = el.value;
      if (c === 'auto-events') s.autoEvents = el.checked;
      if (c === 'quality') { this.app.renderer.quality = el.value; this.app.renderer.resize(); this.app.savePreferences(); }
      if (c === 'language') { M.lang = el.value; this.app.savePreferences(); this.render(); this.openSettings(); }
      if (c === 'draft-mode') { this.routeDraft.mode = el.value; if (this.routeDraft.flow === 'wizard') { this.renderRouteBuilder(); document.getElementById('line-mode')?.focus?.({ preventScroll: true }); } else this.renderStopPicker(); }
    }
    async action(action, target) {
      const app = this.app, s = app.sim, id = Number(target?.dataset.id);
      if (['page', 'home', 'tool', 'select-route'].includes(action)) this.cancelRoute(false);
      if (action === 'cancel-route') this.cancelRoute();
      if (action === 'route-next' && this.routeDraft?.flow === 'wizard' && (this.routeDraft.step === 1 ? this.routeDraft.stops.length >= 2 : this.routePreview().valid)) { this.routeDraft.step = Math.min(3, this.routeDraft.step + 1); this.renderRouteBuilder(); }
      if (action === 'route-back' && this.routeDraft?.flow === 'wizard') { this.routeDraft.step = Math.max(1, this.routeDraft.step - 1); this.renderRouteBuilder(); }
      if (action === 'add-to-route') this.chooseStopRoute(id);
      if (action === 'route-from-stop') this.startRoute(id);
      if (action === 'append-route-stop') {
        const route = s.world.routes.find(route => route.id === Number(target.dataset.route));
        if (!route || route.stops.includes(id) || !s.world.stops.some(stop => stop.id === id)) return;
        const stops = [...route.stops, id], nodes = stops.map(id => s.world.stops.find(stop => stop.id === id).node);
        if (!nodes.every((node, i) => s.traffic.pathfinder.find(node, nodes[(i + 1) % nodes.length], route.mode === 'tram' ? 'bus' : route.mode).length >= 2)) { this.toast({ key: 'invalidRoute', level: 'warning' }); return; }
        route.stops = stops; if (route.mode === 'tram') s.layTracks(stops); if (route.mode === 'metro') s.world.stops.find(stop => stop.id === id).mode = 'metro';
        s.world.rebuild(); s.resetTransitPaths(); this.closeModal(); app.renderer.selected = { type: 'route', id: route.id }; app.renderer.tool = 'inspect'; app.updateTool(); this.render(); document.body.classList.add('inspector-open');
      }
      if (action === 'page') { const wasOpen = this.page === target.dataset.page && document.body.classList.contains('panel-open'); if (this.modal.open) this.closeModal(); this.page = target.dataset.page; app.renderer.tool = 'inspect'; app.renderer.selected = null; app.updateTool(); this.render(); document.body.classList.toggle('panel-open', !wasOpen); }
      if (action === 'home') { app.renderer.selected = null; app.renderer.tool = 'inspect'; app.updateTool(); this.page = 'overview'; this.render(); }
      if (action === 'close-panel') document.body.classList.remove('panel-open');
      if (action === 'close-inspector') { app.renderer.selected = null; document.body.classList.remove('inspector-open'); this.renderInspector(); }
      if (action === 'pause') { s.paused = !s.paused; this.update(); }
      if (action === 'time-speed') { s.speed = Number(target.dataset.speed); this.update(); }
      if (action === 'zoom-in') app.renderer.zoom(1.25);
      if (action === 'zoom-out') app.renderer.zoom(.8);
      if (action === 'fit') app.renderer.fit();
      if (action === 'language') { M.lang = M.lang === 'ru' ? 'en' : 'ru'; app.savePreferences(); this.render(); }
      if (action === 'layer') { app.renderer.setLayer(target.dataset.layer); this.render(); }
      if (action === 'layer-traffic' || action === 'layer-passengers') { app.renderer.setLayer(action === 'layer-traffic' ? 'traffic' : 'passengers'); this.render(); document.body.classList.remove('panel-open'); }
      if (action === 'tool') { app.renderer.tool = target.dataset.tool; app.renderer.selected = null; app.followId = null; app.renderer.stopMotion(); app.updateTool(); this.renderPanel(); document.body.classList.remove('panel-open', 'inspector-open'); }
      if (action === 'end-tool') { app.renderer.tool = 'inspect'; app.updateTool(); this.renderPanel(); }
      if (action === 'menu') this.openMenu();
      if (action === 'fullscreen') {
        try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
        catch (_) { this.toast({ key: 'fullscreenUnavailable', level: 'warning' }); }
      }
      if (action === 'sound') {
        try { await app.audio.toggle(); this.update(); if (this.modalType === 'settings') this.openSettings(); }
        catch (_) { this.toast({ key: 'audioUnavailable', level: 'warning' }); }
      }
      if (action === 'select-route') { app.renderer.selected = { type: 'route', id }; app.renderer.setLayer('transit'); app.followId = null; this.render(); document.body.classList.add('inspector-open'); if (window.innerWidth <= 760) document.body.classList.remove('panel-open'); }
      if (action === 'select-stop') { const stop = s.world.stops.find(x => x.id === id); if (stop) { app.renderer.selected = { type: 'stop', id }; app.followId = null; const node = s.world.nodes[stop.node]; app.renderer.flyTo(node.x, node.y); this.renderInspector(); } }
      if (action === 'follow') { app.followId = id; document.body.classList.remove('inspector-open'); }
      if (action === 'scenarios') this.openScenarios();
      if (action === 'start-scenario') {
        try { M.Storage.save('auto', s); } catch (_) { this.toast({ key: 'saveError', level: 'warning' }); return; }
        app.setSimulation(new M.Simulation(target.dataset.scenario)); this.closeModal(); document.body.classList.remove('panel-open', 'inspector-open'); app.sim.notify('welcome', '', 'success');
      }
      if (action === 'settings') this.openSettings();
      if (action === 'saves') this.openSaves();
      if (action === 'save-slot') { try { M.Storage.save(target.dataset.slot, s); this.openSaves(); this.toast({ key: 'saved' }); } catch (_) { this.toast({ key: 'saveError', level: 'warning' }); } }
      if (action === 'load-slot') { try { app.setSimulation(M.Storage.load(target.dataset.slot)); this.closeModal(); app.sim.notify('loaded', '', 'success'); } catch (err) { this.toast({ key: err.message === 'emptySave' ? 'emptySave' : 'invalidSave', level: 'warning' }); } }
      if (action === 'delete-save') { try { M.Storage.remove(target.dataset.slot); this.openSaves(); } catch (_) { this.toast({ key: 'saveError', level: 'warning' }); } }
      if (action === 'export') M.Storage.export(s);
      if (action === 'import') document.getElementById('import-file').click();
      if (action === 'close-modal') this.closeModal();
      if (action === 'new-route') this.startRoute();
      if (action === 'edit-route') this.openRoute(id);
      if (action === 'draft-stop') { if (!this.routeDraft || !s.world.stops.some(stop => stop.id === id) || this.routeDraft.flow === 'wizard' && this.routeDraft.step !== 1) return; const focused = target === document.activeElement; const i = this.routeDraft.stops.indexOf(id); if (i >= 0) this.routeDraft.stops.splice(i, 1); else this.routeDraft.stops.push(id); if (this.routeDraft.flow === 'wizard') { this.renderRouteBuilder(); if (focused) this.sidebar.querySelector(`[data-picker] [data-id="${id}"]`)?.focus?.({ preventScroll: true }); } else this.renderStopPicker(); }
      if (action === 'save-route') {
        const draft = this.routeDraft, nodes = draft.stops.map(id => s.world.stops.find(x => x.id === id)?.node);
        if (draft.flow === 'wizard' && draft.step !== 3) return;
        const reachable = nodes.length >= 2 && nodes.every((n, i) => s.traffic.pathfinder.find(n, nodes[(i + 1) % nodes.length], draft.mode === 'tram' ? 'bus' : draft.mode).length >= 2);
        if (!reachable) { this.toast({ key: 'invalidRoute', level: 'warning' }); return; }
        let route;
        if (draft.id) { route = s.world.routes.find(r => r.id === draft.id); route.name = draft.name.slice(0, 45); route.stops = [...draft.stops]; if (route.mode === 'tram') s.layTracks(route.stops); s.world.rebuild(); s.resetTransitPaths(); }
        else route = s.addRoute(draft.mode, draft.stops, draft.name);
        if (route) { this.cancelRoute(false); app.renderer.selected = { type: 'route', id: route.id }; app.renderer.setLayer('transit'); this.closeModal(); this.render(); document.body.classList.add('inspector-open'); }
      }
      if (action === 'delete-route-confirm') { this.modalType = 'delete-route'; this.modalHTML('removeLine', `<p class="body-copy">${t('confirmDelete')}</p>`, button('close-modal', t('cancel')) + button('delete-route', t('delete'), 'trash', 'danger', `data-id="${id}"`)); }
      if (action === 'delete-route') { s.world.routes = s.world.routes.filter(r => r.id !== id); s.traffic.syncFleet(); s.world.rebuild(); app.renderer.selected = null; this.closeModal(); this.render(); s.notify('routeDeleted'); }
      if (action === 'remove-stop') { s.removeStop(id); app.renderer.selected = null; this.render(); s.notify('stopRemoved'); }
      if (action === 'road-close' || action === 'road-buslane') { s.editRoad(s.world.edges[id], action === 'road-close' ? 'close' : 'buslane'); this.renderInspector(); }
      if (action === 'toggle-signal') { const n = s.world.nodes[id]; if (n.signal || s.spend(450)) { n.signal = !n.signal; s.world.rebuild(); this.renderInspector(); } }
      if (action === 'add-stop-node') app.addStop(id);
      if (action === 'help') { this.modalType = 'help'; this.modalHTML('help', `<div class="object-title"><span class="object-icon">${icon('city')}</span><h3>METROPOLIS</h3></div><p class="body-copy">${t('helpText')}</p><p class="body-copy" style="margin-top:18px">${t('lossBudget')}</p>`, button('close-modal', t('done'), 'check', 'primary')); }
      if (action === 'event-modal') { this.modalType = 'event'; this.modalHTML('runEvent', `<p class="body-copy" style="margin-bottom:20px">${t('eventEffect')}</p><div class="tool-grid">${['accident', 'roadworks', 'signalFailure', 'closure', 'breakdown', 'emergency'].map(type => `<button class="tool-button" data-action="trigger-event" data-event="${type}">${icon(type === 'signalFailure' ? 'signal' : type === 'breakdown' ? 'network' : 'events')}<strong>${t(type)}</strong></button>`).join('')}</div>`); }
      if (action === 'trigger-event') { const event = s.createEvent(target.dataset.event); this.closeModal(); this.renderPanel(); if (event) this.locateEvent(event); }
      if (action === 'resolve-event') { s.resolveEvent(target.dataset.id); this.renderPanel(); }
      if (action === 'locate-event') { const event = s.events.find(x => x.id === target.dataset.id); if (event) this.locateEvent(event); }
    }
    locateEvent(event) {
      const n = this.app.sim.world.nodes[event.node]; this.app.followId = null; this.app.renderer.flyTo(n.x, n.y); this.app.renderer.selected = { type: 'edge', id: event.edgeId }; this.renderInspector(); document.body.classList.remove('panel-open');
    }
  }
  M.UI = UI;
})(window.Metro);

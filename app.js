'use strict';

const el = id => document.getElementById(id);
const storageKey = 'es-correos-size.language';
const stateKey = 'es-correos-size.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  lengthCm: 35,
  widthCm: 25,
  heightCm: 20,
  weightGrams: 2200,
  service: 'paq_std',
  tariffYear: '2026',
  weightUnit: 'kg'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatEur(price) {
  if (price === null || !Number.isFinite(price)) return '—';
  const num = price.toFixed(2).replace('.', ',');
  return num + ' €';
}

function formatKg(kg) {
  return kg.toFixed(2) + ' kg';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'es-correos-size', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderGauge(active, t) {
  const svg = el('limitSvg');
  if (!svg) return;
  const W = 600;
  const padL = 120;
  const barW = 380;
  const barX = padL;
  const m = active.metrics;
  const isCarta = active.service === 'carta_ord' || active.service === 'carta_cert';

  const nodes = [];

  // Row 1: L+W+H bar
  const sumMaxScale = isCarta ? 110 : 280;
  const sumRatio = Math.min(1, m.sumCm / sumMaxScale);
  const sumLimRatio = active.sumLimitCm / sumMaxScale;
  const sumColor = m.sumCm > active.sumExtraCm ? '#a63429' : m.sumCm > active.sumLimitCm ? '#9a5b13' : '#2f5746';

  nodes.push(svgEl('text', { x: 14, y: 36, fill: '#222930', 'font-size': 13, 'font-weight': 600 }, t.gaugeSumLabel));
  nodes.push(svgEl('rect', { x: barX, y: 21, width: barW, height: 18, rx: 6, fill: '#e8e5da' }));
  if (!isCarta) {
    const stdW = (210 / sumMaxScale) * barW;
    const extW = (270 / sumMaxScale) * barW - stdW;
    nodes.push(svgEl('rect', { x: barX + stdW, y: 21, width: extW, height: 18, fill: '#fbf2e1' }));
  }
  nodes.push(svgEl('rect', { x: barX, y: 21, width: Math.max(4, sumRatio * barW), height: 18, rx: 6, fill: sumColor }));
  nodes.push(svgEl('line', {
    x1: barX + sumLimRatio * barW, y1: 16, x2: barX + sumLimRatio * barW, y2: 44,
    stroke: '#222930', 'stroke-width': 2
  }));
  nodes.push(svgEl('text', {
    x: barX + barW + 12, y: 35, fill: sumColor, 'font-size': 13, 'font-weight': 700
  }, `${m.sumCm} / ${active.sumLimitCm} cm`));

  // Row 2: Max side bar
  const sideMaxScale = isCarta ? 80 : 180;
  const sideRatio = Math.min(1, m.maxSideCm / sideMaxScale);
  const sideLimRatio = active.sideLimitCm / sideMaxScale;
  const sideColor = m.maxSideCm > active.sideExtraCm ? '#a63429' : m.maxSideCm > active.sideLimitCm ? '#9a5b13' : '#254b6e';

  nodes.push(svgEl('text', { x: 14, y: 82, fill: '#222930', 'font-size': 13, 'font-weight': 600 }, t.gaugeSideLabel));
  nodes.push(svgEl('rect', { x: barX, y: 67, width: barW, height: 18, rx: 6, fill: '#e8e5da' }));
  nodes.push(svgEl('rect', { x: barX, y: 67, width: Math.max(4, sideRatio * barW), height: 18, rx: 6, fill: sideColor }));
  nodes.push(svgEl('line', {
    x1: barX + sideLimRatio * barW, y1: 62, x2: barX + sideLimRatio * barW, y2: 90,
    stroke: '#222930', 'stroke-width': 2
  }));
  nodes.push(svgEl('text', {
    x: barX + barW + 12, y: 81, fill: sideColor, 'font-size': 13, 'font-weight': 700
  }, `${m.maxSideCm} / ${active.sideLimitCm} cm`));

  // Row 3: Actual vs Volumetric weight comparison
  const wMaxScale = Math.max(isCarta ? 2.5 : 30, m.actualKg, m.volumetricKg, 1);
  const actW = Math.max(4, Math.min(1, m.actualKg / wMaxScale) * barW);
  const volW = Math.max(4, Math.min(1, m.volumetricKg / wMaxScale) * barW);
  const volApplies = !isCarta && m.volumetricKg > m.actualKg;

  nodes.push(svgEl('text', { x: 14, y: 128, fill: '#222930', 'font-size': 13, 'font-weight': 600 }, t.gaugeVolLabel));
  nodes.push(svgEl('rect', { x: barX, y: 110, width: barW, height: 10, rx: 4, fill: '#e8e5da' }));
  nodes.push(svgEl('rect', { x: barX, y: 110, width: actW, height: 10, rx: 4, fill: '#254b6e' }));
  nodes.push(svgEl('rect', { x: barX, y: 124, width: barW, height: 10, rx: 4, fill: '#e8e5da' }));
  nodes.push(svgEl('rect', {
    x: barX, y: 124, width: volW, height: 10, rx: 4,
    fill: volApplies ? '#9a5b13' : '#94a3b8'
  }));
  nodes.push(svgEl('text', {
    x: barX + barW + 12, y: 120, fill: '#254b6e', 'font-size': 11.5, 'font-weight': 600
  }, `${m.actualKg.toFixed(2)} kg`));
  nodes.push(svgEl('text', {
    x: barX + barW + 12, y: 134, fill: volApplies ? '#9a5b13' : '#55606b', 'font-size': 11.5, 'font-weight': 600
  }, `${m.volumetricKg.toFixed(2)} vol`));

  svg.replaceChildren(...nodes);
}

function renderCompare(res, t) {
  const list = el('compareList');
  if (!list) return;
  const rows = res.all.map(item => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cmp-row';
    btn.setAttribute('aria-current', item.service === state.service ? 'true' : 'false');
    btn.onclick = () => {
      state = normalizeConfig({ ...state, service: item.service });
      saveState();
      render();
    };

    const name = document.createElement('span');
    name.className = 'cmp-name';
    name.textContent = t['svc_' + item.service];

    const badge = document.createElement('span');
    badge.className = 'cmp-badge';
    badge.dataset.status = item.status;
    badge.textContent = item.status === 'ok' ? t.fitOk
      : item.status === 'extra' ? t.fitExtra
      : item.status === 'warn' ? t.fitNonNorm
      : t.fitOver;

    const price = document.createElement('span');
    price.className = 'cmp-price';
    price.dir = 'ltr';
    price.textContent = formatEur(item.price);

    btn.append(name, badge, price);
    return btn;
  });
  list.replaceChildren(...rows);
}

function renderTip(res, t) {
  const tip = el('heroTip');
  const active = res.active;
  const m = active.metrics;
  if (active.issues.length > 0) {
    const key = 'issue_' + active.issues[0];
    tip.dataset.tone = 'danger';
    tip.textContent = (t[key] || '')
      .replace('{sum}', String(m.sumCm))
      .replace('{side}', String(m.maxSideCm));
    return;
  }
  if (active.extraSurcharge) {
    tip.dataset.tone = 'warn';
    tip.textContent = t.tipExtra
      .replace('{sum}', String(m.sumCm))
      .replace('{side}', String(m.maxSideCm));
    return;
  }
  if (active.nonNormalizedReason) {
    tip.dataset.tone = 'warn';
    tip.textContent = t.tipNonNorm;
    return;
  }
  if (active.volumetricApplied) {
    tip.dataset.tone = 'warn';
    tip.textContent = t.tipVolumetric
      .replace('{vol}', m.volumetricKg.toFixed(2))
      .replace('{act}', m.actualKg.toFixed(2));
    return;
  }
  if (active.isNormalized) {
    tip.dataset.tone = '';
    tip.textContent = t.tipNormalized;
    return;
  }
  if (res.cheapestEligible && res.cheapestEligible.service !== active.service && res.cheapestEligible.price < active.price) {
    const save = formatEur(active.price - res.cheapestEligible.price);
    tip.dataset.tone = '';
    tip.textContent = t.tipCheaper
      .replace('{svc}', t['svc_' + res.cheapestEligible.service])
      .replace('{price}', formatEur(res.cheapestEligible.price))
      .replace('{save}', save);
    return;
  }
  tip.dataset.tone = '';
  tip.textContent = '';
}

function matchesPreset(p) {
  return Math.abs(state.lengthCm - p.lengthCm) < 0.05 &&
    Math.abs(state.widthCm - p.widthCm) < 0.05 &&
    Math.abs(state.heightCm - p.heightCm) < 0.05 &&
    state.weightGrams === p.weightGrams &&
    state.service === p.service;
}

function render() {
  const t = messages[currentLang()];
  const res = evaluateAll(state);
  state = res.config;
  const active = res.active;
  const m = active.metrics;

  const pill = el('statusPill');
  const statusMap = {
    ok: t.statusOk,
    warn: t.statusWarn,
    extra: t.statusExtra,
    over: t.statusOver
  };
  pill.dataset.status = active.status;
  pill.textContent = statusMap[active.status];

  el('priceValue').textContent = active.price !== null ? formatEur(active.price) : t.notEligible;
  const metaParts = [t['svc_' + active.service], state.tariffYear];
  if (active.volumetricApplied) {
    metaParts.push(t.volAppliedTag
      .replace('{vol}', m.volumetricKg.toFixed(2))
      .replace('{act}', m.actualKg.toFixed(2)));
  } else {
    metaParts.push(t.actualWeightTag.replace('{act}', m.actualKg.toFixed(2)));
  }
  el('serviceMeta').textContent = metaParts.join(' · ');

  el('sumMetricVal').textContent = `${m.sumCm} / ${active.sumLimitCm} cm`;
  el('sideMetricVal').textContent = `${m.maxSideCm} / ${active.sideLimitCm} cm`;
  el('weightMetricVal').textContent = formatKg(active.billedKg);

  renderTip(res, t);
  renderGauge(active, t);
  renderCompare(res, t);

  // Active button states
  for (const btn of document.querySelectorAll('[data-service]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.service === state.service));
  }
  for (const btn of document.querySelectorAll('[data-preset]')) {
    const p = PRESETS[btn.dataset.preset];
    btn.setAttribute('aria-pressed', String(Boolean(p && matchesPreset(p))));
  }
  for (const btn of document.querySelectorAll('[data-year]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.year === state.tariffYear));
  }

  // Sync numeric inputs without disturbing active typing
  const syncInput = (id, val) => {
    const node = el(id);
    if (node && document.activeElement !== node) node.value = String(val);
  };
  syncInput('lenInput', state.lengthCm);
  syncInput('widInput', state.widthCm);
  syncInput('heiInput', state.heightCm);

  const unitBtn = el('unitToggle');
  unitBtn.textContent = state.weightUnit;
  const wDown = el('weightDown');
  const wUp = el('weightUp');
  const wInput = el('weightInput');
  if (state.weightUnit === 'g') {
    wDown.textContent = '−10';
    wUp.textContent = '+10';
    wInput.min = '1';
    wInput.max = '100000';
    wInput.step = '5';
    syncInput('weightInput', state.weightGrams);
  } else {
    wDown.textContent = '−0.5';
    wUp.textContent = '+0.5';
    wInput.min = '0.01';
    wInput.max = '100';
    wInput.step = '0.1';
    syncInput('weightInput', +(state.weightGrams / 1000).toFixed(2));
  }
}

function patchState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  saveState();
  render();
}

for (const btn of document.querySelectorAll('[data-service]')) {
  btn.onclick = () => patchState({ service: btn.dataset.service });
}

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    const weightUnit = p.weightGrams < 1000 ? 'g' : 'kg';
    patchState({ ...p, weightUnit });
  };
}

for (const btn of document.querySelectorAll('[data-year]')) {
  btn.onclick = () => patchState({ tariffYear: btn.dataset.year });
}

el('lenDown').onclick = () => patchState({ lengthCm: state.lengthCm - 1 });
el('lenUp').onclick = () => patchState({ lengthCm: state.lengthCm + 1 });
el('lenInput').oninput = () => {
  const v = Number(el('lenInput').value);
  if (Number.isFinite(v) && v > 0) patchState({ lengthCm: v });
};
el('lenInput').onblur = () => { el('lenInput').value = String(state.lengthCm); };

el('widDown').onclick = () => patchState({ widthCm: state.widthCm - 1 });
el('widUp').onclick = () => patchState({ widthCm: state.widthCm + 1 });
el('widInput').oninput = () => {
  const v = Number(el('widInput').value);
  if (Number.isFinite(v) && v > 0) patchState({ widthCm: v });
};
el('widInput').onblur = () => { el('widInput').value = String(state.widthCm); };

el('heiDown').onclick = () => patchState({ heightCm: state.heightCm - 0.5 });
el('heiUp').onclick = () => patchState({ heightCm: state.heightCm + 0.5 });
el('heiInput').oninput = () => {
  const v = Number(el('heiInput').value);
  if (Number.isFinite(v) && v > 0) patchState({ heightCm: v });
};
el('heiInput').onblur = () => { el('heiInput').value = String(state.heightCm); };

el('unitToggle').onclick = () => {
  patchState({ weightUnit: state.weightUnit === 'g' ? 'kg' : 'g' });
};

el('weightDown').onclick = () => {
  const delta = state.weightUnit === 'g' ? -10 : -500;
  patchState({ weightGrams: Math.max(1, state.weightGrams + delta) });
};
el('weightUp').onclick = () => {
  const delta = state.weightUnit === 'g' ? 10 : 500;
  patchState({ weightGrams: Math.min(100000, state.weightGrams + delta) });
};
el('weightInput').oninput = () => {
  const v = Number(el('weightInput').value);
  if (!Number.isFinite(v) || v <= 0) return;
  const grams = state.weightUnit === 'g' ? Math.round(v) : Math.round(v * 1000);
  patchState({ weightGrams: grams });
};
el('weightInput').onblur = () => {
  el('weightInput').value = state.weightUnit === 'g'
    ? String(state.weightGrams)
    : String(+(state.weightGrams / 1000).toFixed(2));
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = evaluateAll(state);
  const a = res.active;
  const m = a.metrics;
  const statusMap = {
    ok: t.statusOk,
    warn: t.statusWarn,
    extra: t.statusExtra,
    over: t.statusOver
  };
  const text = t.summaryTemplate
    .replace('{year}', state.tariffYear)
    .replace('{service}', t['svc_' + a.service])
    .replace('{status}', statusMap[a.status])
    .replace('{l}', String(m.lengthCm))
    .replace('{w}', String(m.widthCm))
    .replace('{h}', String(m.heightCm))
    .replace('{sum}', String(m.sumCm))
    .replace('{act}', m.actualKg.toFixed(2))
    .replace('{vol}', m.volumetricKg.toFixed(2))
    .replace('{billed}', a.billedKg.toFixed(2))
    .replace('{price}', a.price !== null ? formatEur(a.price) : t.notEligible);
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
    } else {
      showToast(t.copyFallback);
    }
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

'use strict';

const el = id => document.getElementById(id);
const Calc = window.BuyVsRentCalc;
const Chart = window.BuyVsRentChart;

const LANG_KEY = 'buy-vs-rent.language';
const STATE_KEY = 'buy-vs-rent.state.v1';
const SCENARIOS_KEY = 'buy-vs-rent.scenarios.v1';
const MAX_SCENARIOS = 8;

const languageSelect = el('language');
const currencySelect = el('currency');
const dialog = el('helpDialog');
const toast = el('toast');
const toastMsg = el('toastMsg');
const undoResetBtn = el('undoResetBtn');

let toastTimer = 0;
let undoSnapshot = null;
let activeTab = 'cost';
let activePreset = 'us';
let lastResult = null;
let scenarios = [];

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function showToast(message, opts = {}) {
  if (!toast || !toastMsg) return;
  clearTimeout(toastTimer);
  toastMsg.textContent = String(message ?? '');
  const showUndo = Boolean(opts.undo);
  undoResetBtn.hidden = !showUndo;
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    undoResetBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, opts.duration || (showUndo ? 4000 : 2000));
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}

el('version').textContent = RELEASE + ' · Beta';
languageSelect.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) {
  languageSelect.add(new Option(text.name, code));
}
for (const code of Object.keys(Calc.CURRENCIES)) {
  currencySelect.add(new Option(code, code));
}

function detectInitialPreset() {
  const code = currentLang();
  return code === 'zh-TW' ? 'taipei' : 'us';
}

function loadInitialState() {
  const fromHash = Calc.decodeHash(location.hash);
  if (fromHash) {
    activePreset = '';
    return fromHash;
  }
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        if (parsed.preset && Object.hasOwn(Calc.PRESETS, parsed.preset)) activePreset = parsed.preset;
        else activePreset = '';
        return Calc.sanitizeParams(parsed.params || parsed, detectInitialPreset());
      }
    }
  } catch {}
  const preset = detectInitialPreset();
  activePreset = preset;
  return Calc.sanitizeParams(Calc.PRESETS[preset], preset);
}

function loadScenarios() {
  try {
    const raw = localStorage.getItem(SCENARIOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(s => s && typeof s === 'object' && typeof s.name === 'string' && s.params)
      .slice(0, MAX_SCENARIOS)
      .map(s => ({
        id: String(s.id || Date.now() + Math.random()),
        name: s.name.trim().slice(0, 40) || 'Scenario',
        savedAt: typeof s.savedAt === 'string' ? s.savedAt : new Date().toISOString(),
        params: Calc.sanitizeParams(s.params)
      }));
  } catch {
    return [];
  }
}

let params = loadInitialState();
scenarios = loadScenarios();

function persistState() {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify({ preset: activePreset, params }));
  } catch {}
}

function persistScenarios() {
  try {
    localStorage.setItem(SCENARIOS_KEY, JSON.stringify(scenarios));
  } catch {}
}

function updateCurrencyMeta() {
  const cfg = Calc.CURRENCIES[params.currency] || Calc.CURRENCIES.USD;
  for (const node of document.querySelectorAll('.cur-sym')) {
    node.textContent = cfg.symbol;
  }
  currencySelect.value = params.currency;
  const priceRange = el('priceRange');
  priceRange.min = String(cfg.priceStep * 5);
  priceRange.max = String(cfg.priceMax);
  priceRange.step = String(cfg.priceStep);
  el('priceInput').step = String(cfg.priceStep);

  const rentRange = el('rentRange');
  rentRange.min = '0';
  rentRange.max = String(cfg.rentMax);
  rentRange.step = String(cfg.rentStep);
  el('rentInput').step = String(cfg.rentStep);

  el('renoInput').step = String(cfg.renoStep);
  el('hoaInput').step = String(cfg.hoaStep);
  el('homeInsInput').step = String(cfg.insStep);
  el('renterInsInput').step = String(cfg.insStep);
  el('taxSaveInput').step = String(cfg.taxStep);
}

const INPUT_BINDINGS = [
  ['horizonInput', 'horizonYears', 'horizonRange'],
  ['priceInput', 'homePrice', 'priceRange'],
  ['downInput', 'downPaymentPct', 'downRange'],
  ['rateInput', 'mortgageRatePct', 'rateRange'],
  ['rentInput', 'monthlyRent', 'rentRange'],
  ['loanTermInput', 'loanTermYears', null],
  ['graceInput', 'graceYears', null],
  ['apprInput', 'homeAppreciationPct', null],
  ['rentInfInput', 'rentInflationPct', null],
  ['invInput', 'investmentReturnPct', null],
  ['buyCloseInput', 'buyClosingPct', null],
  ['sellCloseInput', 'sellClosingPct', null],
  ['renoInput', 'renovationCost', null],
  ['propTaxInput', 'propertyTaxPct', null],
  ['maintInput', 'maintenancePct', null],
  ['hoaInput', 'hoaMonthly', null],
  ['homeInsInput', 'homeInsuranceAnnual', null],
  ['depositInput', 'depositMonths', null],
  ['renterInsInput', 'renterInsuranceAnnual', null],
  ['taxSaveInput', 'taxSavingsAnnual', null]
];

function syncInputsFromParams(skipId = null) {
  updateCurrencyMeta();
  for (const [inputId, key, rangeId] of INPUT_BINDINGS) {
    const val = params[key];
    if (inputId !== skipId) {
      el(inputId).value = String(val);
    }
    if (rangeId && rangeId !== skipId) {
      const r = el(rangeId);
      const min = Number(r.min);
      const max = Number(r.max);
      r.value = String(Math.min(max, Math.max(min, val)));
    }
  }
  el('presetTaipei').classList.toggle('is-active', activePreset === 'taipei');
  el('presetUs').classList.toggle('is-active', activePreset === 'us');
  el('presetTokyo').classList.toggle('is-active', activePreset === 'tokyo');
}

function renderVerdictAndKpis(result, t, code) {
  const cur = params.currency;
  const h = String(params.horizonYears);
  const lead = result.final.advantageBuy;
  const leadAbs = Calc.formatMoney(Math.abs(lead), cur, { compact: true, lang: code });
  const card = el('verdictCard');
  card.classList.toggle('is-buy', result.winner === 'buy');
  card.classList.toggle('is-rent', result.winner === 'rent');

  if (result.buysFromStart) {
    el('verdictHeadline').textContent = t.verdictBuyStart;
    el('verdictSub').textContent = t.verdictBuyGain.replace('{h}', h).replace('{diff}', leadAbs);
  } else if (result.flippedBackToRent) {
    const xYr = Math.ceil(result.firstCrossoverMonth / 12);
    el('verdictHeadline').textContent = t.verdictRentFlipTitle.replace('{h}', h);
    el('verdictSub').textContent = t.verdictFlipped.replace('{x}', String(xYr)).replace('{h}', h) + ' ' +
      t.verdictRentGain.replace('{h}', h).replace('{diff}', leadAbs);
  } else if (result.crossoverInHorizon) {
    const ym = Calc.formatYearsMonths(result.firstCrossoverMonth, code);
    el('verdictHeadline').textContent = `${t.verdictBuy} ${ym}`;
    el('verdictSub').textContent = t.verdictBuyGain.replace('{h}', h).replace('{diff}', leadAbs);
  } else if (result.crossoverBeyondHorizon) {
    const xYr = Math.ceil(result.extendedCrossoverMonth / 12);
    el('verdictHeadline').textContent = t.verdictRent.replace('{h}', h);
    el('verdictSub').textContent = t.verdictRentBeyond.replace('{h}', h).replace('{x}', String(xYr)) + ' ' +
      t.verdictRentGain.replace('{h}', h).replace('{diff}', leadAbs);
  } else {
    el('verdictHeadline').textContent = t.verdictRent.replace('{h}', h);
    el('verdictSub').textContent = t.verdictRentGain.replace('{h}', h).replace('{diff}', leadAbs);
  }

  const be = result.breakevenRent;
  if (be.status === 'always-buy') {
    el('breakevenRent').textContent = t.breakevenAlwaysBuy;
    el('breakevenSub').textContent = '';
  } else if (be.status === 'above-range') {
    el('breakevenRent').textContent = t.breakevenAboveRange.replace('{rent}', Calc.formatMoney(be.value, cur, { lang: code }));
    el('breakevenSub').textContent = '';
  } else {
    el('breakevenRent').textContent = t.breakevenRentLine.replace('{rent}', Calc.formatMoney(be.value, cur, { lang: code }));
    el('breakevenSub').textContent = t.breakevenRentSub.replace('{h}', h);
  }

  el('cashflowMeta').textContent = t.year1CashCompare
    .replace('{buy}', Calc.formatMoney(result.year1BuyMonthlyAvg, cur, { compact: true, lang: code }))
    .replace('{rent}', Calc.formatMoney(result.year1RentMonthlyAvg, cur, { compact: true, lang: code }));
  el('upfrontMeta').textContent = t.upfrontCompare
    .replace('{buy}', Calc.formatMoney(result.buyInitialCash, cur, { compact: true, lang: code }))
    .replace('{rent}', Calc.formatMoney(result.rentInitialCash, cur, { compact: true, lang: code }));

  el('kpiCrossoverVal').textContent = result.crossoverInHorizon
    ? Calc.formatYearsMonths(result.firstCrossoverMonth, code)
    : t.kpiNever.replace('{h}', h);
  el('kpiAdvantageLabel').textContent = t.kpiAdvantage.replace('{h}', h);
  el('kpiAdvantageVal').textContent = lead >= 0
    ? t.kpiBuyWins.replace('{diff}', leadAbs)
    : t.kpiRentWins.replace('{diff}', leadAbs);
  el('kpiBuyCostVal').textContent = Calc.formatMoney(result.final.buyNetCost, cur, { compact: true, lang: code });
  el('kpiRentCostVal').textContent = Calc.formatMoney(result.final.rentNetCost, cur, { compact: true, lang: code });
}

function renderActiveView(result, t, code) {
  const isTable = activeTab === 'table';
  const showLegend = activeTab === 'cost' || activeTab === 'wealth';
  el('chartArea').hidden = isTable;
  el('tableArea').hidden = !isTable;
  el('chartLegend').hidden = !showLegend;
  el('netGainNote').hidden = activeTab === 'wealth';

  for (const [id, key] of [['tabCost', 'cost'], ['tabWealth', 'wealth'], ['tabBreakdown', 'breakdown'], ['tabTable', 'table']]) {
    const active = activeTab === key;
    el(id).classList.toggle('is-active', active);
    el(id).setAttribute('aria-selected', String(active));
  }

  if (activeTab === 'cost' || activeTab === 'wealth') {
    Chart.renderLineChart(el('chartArea'), {
      result,
      mode: activeTab,
      lang: code,
      t,
      formatMoney: Calc.formatMoney
    });
  } else if (activeTab === 'breakdown') {
    Chart.renderBreakdown(el('chartArea'), {
      result,
      lang: code,
      t,
      formatMoney: Calc.formatMoney
    });
  } else {
    renderTable(result, t, code);
  }
}

function renderTable(result, t, code) {
  const tbody = el('tableBody');
  tbody.replaceChildren();
  const cur = params.currency;
  const crossYr = result.crossoverInHorizon ? Math.ceil(result.firstCrossoverMonth / 12) : null;
  for (const row of result.yearly) {
    const tr = document.createElement('tr');
    tr.className = (row.advantageBuy >= 0 ? 'is-buy-row' : 'is-rent-row') +
      (crossYr === row.year ? ' is-cross-row' : '');
    const cells = [
      String(row.year),
      Calc.formatMoney(row.homeValue, cur, { compact: true, lang: code }),
      Calc.formatMoney(row.loanBalance, cur, { compact: true, lang: code }),
      Calc.formatMoney(row.buyNetWealth, cur, { compact: true, lang: code }),
      Calc.formatMoney(row.rentNetWealth, cur, { compact: true, lang: code }),
      Calc.formatMoney(row.buyNetCost, cur, { compact: true, lang: code }),
      Calc.formatMoney(row.rentNetCost, cur, { compact: true, lang: code }),
      row.advantageBuy >= 0
        ? t.kpiBuyWins.replace('{diff}', Calc.formatMoney(Math.abs(row.advantageBuy), cur, { compact: true, lang: code }))
        : t.kpiRentWins.replace('{diff}', Calc.formatMoney(Math.abs(row.advantageBuy), cur, { compact: true, lang: code }))
    ];
    cells.forEach((txt, idx) => {
      const td = document.createElement('td');
      if (idx === cells.length - 1) td.className = 'lead-cell';
      td.textContent = txt;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  }
}

function renderSensitivity(result, t, code) {
  const list = el('sensitivityList');
  list.replaceChildren();
  for (const item of result.sensitivity) {
    const box = document.createElement('div');
    box.className = 'sens-item';
    const lbl = document.createElement('span');
    lbl.className = 'sens-lbl';
    lbl.textContent = t[item.labelKey];
    const val = document.createElement('span');
    val.className = 'sens-val';
    const delta = document.createElement('span');
    delta.className = 'sens-delta';

    if (item.crossoverYear !== null && item.crossoverMonth <= 40 * 12) {
      val.textContent = t.sensYr.replace('{y}', (item.crossoverYear).toFixed(1).replace(/\.0$/, ''));
      if (item.shiftYears !== null && Math.abs(item.shiftYears) >= 0.08) {
        const sign = item.shiftYears > 0 ? '+' : '−';
        delta.textContent = t.sensDelta.replace('{d}', sign + Math.abs(item.shiftYears).toFixed(1).replace(/\.0$/, ''));
        delta.classList.add(item.shiftYears < 0 ? 'is-faster' : 'is-slower');
      } else {
        delta.textContent = '≈ 0';
      }
    } else {
      val.textContent = t.sensNoCross;
      delta.textContent = item.advantageBuyAtHorizon >= 0
        ? t.kpiBuyWins.replace('{diff}', Calc.formatMoney(Math.abs(item.advantageBuyAtHorizon), params.currency, { compact: true, lang: code }))
        : t.kpiRentWins.replace('{diff}', Calc.formatMoney(Math.abs(item.advantageBuyAtHorizon), params.currency, { compact: true, lang: code }));
    }
    box.append(lbl, val, delta);
    list.appendChild(box);
  }
}

function renderScenarios(t, code) {
  const container = el('scenarioList');
  container.replaceChildren();
  if (!scenarios.length) {
    const empty = document.createElement('p');
    empty.className = 'scenario-empty';
    empty.textContent = t.noScenarios;
    container.appendChild(empty);
    return;
  }
  for (const s of scenarios) {
    const sim = Calc.calculate(s.params);
    const crossText = sim.crossoverInHorizon
      ? Calc.formatYearsMonths(sim.firstCrossoverMonth, code)
      : t.kpiNever.replace('{h}', String(s.params.horizonYears));
    const cur = s.params.currency;
    const row = document.createElement('div');
    row.className = 'scenario-row';
    const meta = document.createElement('div');
    meta.className = 'scenario-meta';
    const title = document.createElement('strong');
    title.textContent = s.name;
    const sub = document.createElement('small');
    sub.textContent = `${Calc.formatMoney(s.params.homePrice, cur, { compact: true, lang: code })} · ${s.params.mortgageRatePct}% · ${Calc.formatMoney(s.params.monthlyRent, cur, { compact: true, lang: code })}/mo · ${t.kpiCrossover}: ${crossText}`;
    meta.append(title, sub);

    const actions = document.createElement('div');
    actions.className = 'scenario-actions';
    const loadBtn = document.createElement('button');
    loadBtn.type = 'button';
    loadBtn.className = 'btn-secondary';
    loadBtn.textContent = t.loadBtn;
    loadBtn.onclick = () => {
      activePreset = '';
      params = Calc.sanitizeParams(s.params);
      syncInputsFromParams();
      recalc();
      showToast(t.scenarioLoaded.replace('{name}', s.name));
    };
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-quiet';
    delBtn.textContent = t.deleteBtn;
    delBtn.onclick = () => {
      scenarios = scenarios.filter(x => x.id !== s.id);
      persistScenarios();
      renderScenarios(messages[currentLang()], currentLang());
      showToast(t.scenarioDeleted);
    };
    actions.append(loadBtn, delBtn);
    row.append(meta, actions);
    container.appendChild(row);
  }
}

function recalc() {
  const code = currentLang();
  const t = messages[code];
  lastResult = Calc.calculate(params);
  renderVerdictAndKpis(lastResult, t, code);
  renderActiveView(lastResult, t, code);
  renderSensitivity(lastResult, t, code);
  persistState();
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  languageSelect.options[0].textContent = t.auto;
  languageSelect.value = choice || 'auto';
  for (const [id, key] of [['language', 'language'], ['help', 'help'], ['close', 'close'], ['shareBtn', 'share'], ['currency', 'currency']]) {
    el(id).setAttribute('aria-label', t[key]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    node.textContent = t[node.dataset.text];
  }
  for (const node of document.querySelectorAll('[data-aria]')) {
    node.setAttribute('aria-label', t[node.dataset.aria]);
  }
  el('scenarioName').placeholder = t.scenarioNamePlaceholder;

  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const sp = new URLSearchParams({ app: 'buy-vs-rent', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + sp.toString());
  }

  recalc();
  renderScenarios(t, code);
}

// Wire sliders and numeric inputs.
for (const [inputId, key, rangeId] of INPUT_BINDINGS) {
  const numInput = el(inputId);
  numInput.addEventListener('input', () => {
    const raw = numInput.value.trim();
    if (raw === '' || raw === '-') return;
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    activePreset = '';
    const next = { ...params, [key]: val };
    params = Calc.sanitizeParams(next);
    if (rangeId) {
      const r = el(rangeId);
      r.value = String(Math.min(Number(r.max), Math.max(Number(r.min), params[key])));
    }
    syncInputsFromParams(inputId);
    recalc();
  });
  numInput.addEventListener('blur', () => {
    syncInputsFromParams();
  });
  if (rangeId) {
    const rangeInput = el(rangeId);
    rangeInput.addEventListener('input', () => {
      activePreset = '';
      params = Calc.sanitizeParams({ ...params, [key]: Number(rangeInput.value) });
      syncInputsFromParams(rangeId);
      recalc();
    });
  }
}

currencySelect.onchange = () => {
  activePreset = '';
  params = Calc.sanitizeParams({ ...params, currency: currencySelect.value });
  syncInputsFromParams();
  recalc();
};

for (const [btnId, presetKey] of [['presetTaipei', 'taipei'], ['presetUs', 'us'], ['presetTokyo', 'tokyo']]) {
  el(btnId).onclick = () => {
    activePreset = presetKey;
    params = Calc.sanitizeParams(Calc.PRESETS[presetKey], presetKey);
    syncInputsFromParams();
    recalc();
  };
}

el('reset').onclick = () => {
  const preset = detectInitialPreset();
  undoSnapshot = { preset: activePreset, params: { ...params } };
  activePreset = preset;
  params = Calc.sanitizeParams(Calc.PRESETS[preset], preset);
  syncInputsFromParams();
  recalc();
  showToast(messages[currentLang()].resetUndo, { undo: true });
};

undoResetBtn.onclick = () => {
  if (!undoSnapshot) return;
  activePreset = undoSnapshot.preset;
  params = Calc.sanitizeParams(undoSnapshot.params);
  undoSnapshot = null;
  undoResetBtn.hidden = true;
  syncInputsFromParams();
  recalc();
};

for (const [id, key] of [['tabCost', 'cost'], ['tabWealth', 'wealth'], ['tabBreakdown', 'breakdown'], ['tabTable', 'table']]) {
  el(id).onclick = () => {
    activeTab = key;
    const code = currentLang();
    renderActiveView(lastResult, messages[code], code);
  };
}

el('shareBtn').onclick = async () => {
  const t = messages[currentLang()];
  const hash = Calc.encodeHash(params);
  const url = location.href.split('#')[0] + hash;
  try {
    if (location.protocol !== 'file:') {
      history.replaceState(null, '', url);
    }
  } catch {}
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(url);
      showToast(t.sharedToast);
      return;
    }
  } catch {}
  // Fallback copy
  const ta = document.createElement('textarea');
  ta.value = url;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch {}
  ta.remove();
  showToast(ok ? t.sharedToast : t.shareFail);
};

function triggerDownload(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

el('exportCsvBtn').onclick = () => {
  if (!lastResult) return;
  const code = currentLang();
  const csv = '\uFEFF' + Calc.buildCSV(lastResult, code);
  triggerDownload(`buy-vs-rent-${params.currency}-${params.horizonYears}y.csv`, csv, 'text/csv;charset=utf-8');
  showToast(messages[code].csvExported);
};

el('saveScenarioBtn').onclick = () => {
  const code = currentLang();
  const t = messages[code];
  if (scenarios.length >= MAX_SCENARIOS) {
    showToast(t.scenarioLimit);
    return;
  }
  const customName = el('scenarioName').value.trim().slice(0, 40);
  const fallbackName = `${params.currency} ${Calc.formatMoney(params.homePrice, params.currency, { compact: true, lang: code })} / ${params.horizonYears}${t.yrsSuffix}`;
  scenarios.unshift({
    id: String(Date.now()) + '-' + Math.random().toString(36).slice(2, 6),
    name: customName || fallbackName,
    savedAt: new Date().toISOString(),
    params: { ...params }
  });
  el('scenarioName').value = '';
  persistScenarios();
  renderScenarios(t, code);
  showToast(t.scenarioSaved);
};

el('exportJsonBtn').onclick = () => {
  const code = currentLang();
  const payload = {
    app: 'buy-vs-rent',
    version: typeof RELEASE === 'string' ? RELEASE : 'v001',
    exportedAt: new Date().toISOString(),
    current: params,
    scenarios
  };
  triggerDownload('buy-vs-rent-backup.json', JSON.stringify(payload, null, 2), 'application/json');
  showToast(messages[code].jsonExported);
};

el('importJsonBtn').onclick = () => el('importJsonInput').click();
el('importJsonInput').onchange = async e => {
  const file = e.target.files?.[0];
  e.target.value = '';
  if (!file) return;
  const code = currentLang();
  const t = messages[code];
  try {
    if (file.size > 200000) throw Error('Too large');
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || parsed.app !== 'buy-vs-rent') {
      throw Error('Invalid app header');
    }
    if (parsed.current && typeof parsed.current === 'object') {
      activePreset = '';
      params = Calc.sanitizeParams(parsed.current);
      syncInputsFromParams();
    }
    const list = Array.isArray(parsed.scenarios) ? parsed.scenarios : [];
    const cleaned = list
      .filter(s => s && typeof s === 'object' && typeof s.name === 'string' && s.params)
      .slice(0, MAX_SCENARIOS)
      .map(s => ({
        id: String(s.id || Date.now() + Math.random()),
        name: s.name.trim().slice(0, 40) || 'Scenario',
        savedAt: typeof s.savedAt === 'string' ? s.savedAt : new Date().toISOString(),
        params: Calc.sanitizeParams(s.params)
      }));
    scenarios = cleaned;
    persistScenarios();
    recalc();
    renderScenarios(t, code);
    showToast(t.jsonImported.replace('{n}', String(cleaned.length)));
  } catch {
    showToast(t.jsonError);
  }
};

languageSelect.onchange = () => {
  choice = matchLanguage(languageSelect.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});
el('help').onclick = () => dialog.showModal();

syncInputsFromParams();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  const L = {en:'Share this app','zh-TW':'分享這個 App','zh-CN':'分享这个 App',ja:'このアプリを共有',ko:'이 앱 공유하기',es:'Compartir esta app',pt:'Compartilhar este app',fr:'Partager cette app',de:'Diese App teilen',it:'Condividi questa app',ru:'Поделиться приложением',tr:'Bu uygulamayı paylaş',ar:'شارك هذا التطبيق',hi:'यह ऐप शेयर करें',bn:'এই অ্যাপটি শেয়ার করুন',id:'Bagikan aplikasi ini',vi:'Chia sẻ ứng dụng này',th:'แชร์แอปนี้',da:'Del denne app',fi:'Jaa tämä sovellus',nl:'Deel deze app',no:'Del denne appen',nb:'Del denne appen',pl:'Udostępnij tę aplikację',sv:'Dela den här appen',ms:'Kongsi aplikasi ini',tl:'Ibahagi ang app na ito',fil:'Ibahagi ang app na ito'};
  const syncLabel = () => {
    const lang = (document.documentElement.lang || 'en').trim();
    b.textContent = L[lang] || L[lang.split('-')[0]] || L.en;
  };
  syncLabel();
  if (typeof MutationObserver !== 'undefined') {
    new MutationObserver(syncLabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

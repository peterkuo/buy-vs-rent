'use strict';

// Pure inline SVG chart renderer (zero external libraries, Retina-sharp, touch-scrubbable).
(function (root) {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== null && v !== undefined) node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function niceTicks(minVal, maxVal, count = 4) {
    if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) return [0, 1];
    if (minVal === maxVal) {
      const pad = Math.abs(minVal) * 0.1 || 1000;
      minVal -= pad;
      maxVal += pad;
    }
    const span = maxVal - minVal;
    const rawStep = span / Math.max(1, count);
    const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
    const norm = rawStep / mag;
    const niceNorm = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
    const step = niceNorm * mag;
    const start = Math.floor(minVal / step) * step;
    const end = Math.ceil(maxVal / step) * step;
    const ticks = [];
    for (let v = start; v <= end + step * 0.001; v += step) {
      ticks.push(Math.abs(v) < 1e-9 ? 0 : v);
    }
    return ticks;
  }

  function renderLineChart(container, opts) {
    const {
      result,
      mode, // 'cost' | 'wealth'
      lang,
      t,
      formatMoney
    } = opts;
    container.replaceChildren();
    const rows = result?.yearly || [];
    if (!rows.length) return;

    const currency = result.params.currency;
    const W = 680;
    const H = 290;
    const padL = 88;
    const padR = 20;
    const padT = 30;
    const padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const buyKey = mode === 'cost' ? 'buyNetCost' : 'buyNetWealth';
    const rentKey = mode === 'cost' ? 'rentNetCost' : 'rentNetWealth';
    const allVals = [0];
    for (const r of rows) {
      allVals.push(r[buyKey], r[rentKey]);
    }
    const ticks = niceTicks(Math.min(...allVals), Math.max(...allVals), 4);
    const minY = ticks[0];
    const maxY = ticks[ticks.length - 1];
    const ySpan = Math.max(1, maxY - minY);

    const maxYear = rows[rows.length - 1].year;
    const xOf = year => padL + ((year - 1) / Math.max(1, maxYear - 1)) * plotW;
    const yOf = val => padT + plotH - ((val - minY) / ySpan) * plotH;

    const wrap = document.createElement('div');
    wrap.className = 'chart-stage';

    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'chart-svg',
      role: 'img',
      'aria-label': mode === 'cost' ? t.tabCost : t.tabWealth
    }, wrap);

    // Subtle horizontal gridlines + Y labels.
    for (const tv of ticks) {
      const y = yOf(tv);
      svgEl('line', {
        x1: padL, x2: W - padR, y1: y, y2: y,
        class: tv === 0 ? 'chart-axis-zero' : 'chart-grid'
      }, svg);
      const label = svgEl('text', {
        x: padL - 8, y: y + 4,
        'text-anchor': 'end',
        class: 'chart-tick'
      }, svg);
      label.textContent = formatMoney(tv, currency, { compact: true, lang });
    }

    // X axis labels.
    const xStep = maxYear <= 10 ? 1 : maxYear <= 20 ? 5 : maxYear <= 35 ? 5 : 10;
    const xYears = new Set([1, maxYear]);
    for (let y = xStep; y < maxYear; y += xStep) xYears.add(y);
    for (const yr of [...xYears].sort((a, b) => a - b)) {
      const x = xOf(yr);
      const label = svgEl('text', {
        x, y: H - 12,
        'text-anchor': yr === 1 ? 'start' : yr === maxYear ? 'end' : 'middle',
        class: 'chart-tick'
      }, svg);
      label.textContent = lang === 'zh-TW' ? `${yr}年` : `Y${yr}`;
    }

    // Build path geometry.
    const buyPts = rows.map(r => [xOf(r.year), yOf(r[buyKey])]);
    const rentPts = rows.map(r => [xOf(r.year), yOf(r[rentKey])]);
    const toPath = pts => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

    // Subtle winning fill between the two curves.
    if (rows.length > 1) {
      const polyPts = [
        ...buyPts.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`),
        ...[...rentPts].reverse().map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`)
      ].join(' ');
      svgEl('polygon', { points: polyPts, class: 'chart-spread' }, svg);
    }

    svgEl('path', { d: toPath(rentPts), class: 'chart-line-rent', fill: 'none' }, svg);
    svgEl('path', { d: toPath(buyPts), class: 'chart-line-buy', fill: 'none' }, svg);

    // Highlight crossover point if inside visible horizon.
    if (result.crossoverInHorizon && result.firstCrossoverMonth > 1) {
      const exactYear = Math.min(maxYear, result.firstCrossoverMonth / 12);
      const idxLo = Math.max(0, Math.min(rows.length - 1, Math.floor(exactYear) - 1));
      const idxHi = Math.max(0, Math.min(rows.length - 1, idxLo + 1));
      const frac = Math.max(0, Math.min(1, exactYear - rows[idxLo].year));
      const cx = xOf(exactYear);
      const cyVal = rows[idxLo][buyKey] + (rows[idxHi][buyKey] - rows[idxLo][buyKey]) * frac;
      const cy = yOf(cyVal);

      svgEl('line', {
        x1: cx, x2: cx, y1: padT, y2: padT + plotH,
        class: 'chart-cross-line'
      }, svg);
      svgEl('circle', { cx, cy, r: 5.5, class: 'chart-cross-dot' }, svg);

      const tagText = `${t.crossoverLabel} · ${lang === 'zh-TW' ? `第 ${Math.ceil(result.firstCrossoverMonth / 12)} 年` : `Y${Math.ceil(result.firstCrossoverMonth / 12)}`}`;
      const alignRight = cx > W - 150;
      const tag = svgEl('text', {
        x: alignRight ? cx - 8 : cx + 8,
        y: padT - 9,
        'text-anchor': alignRight ? 'end' : 'start',
        class: 'chart-cross-label'
      }, svg);
      tag.textContent = tagText;
    }

    // End dots.
    const lastBuy = buyPts[buyPts.length - 1];
    const lastRent = rentPts[rentPts.length - 1];
    svgEl('circle', { cx: lastRent[0], cy: lastRent[1], r: 3.5, class: 'chart-dot-rent' }, svg);
    svgEl('circle', { cx: lastBuy[0], cy: lastBuy[1], r: 3.5, class: 'chart-dot-buy' }, svg);

    // Interactive scrub crosshair & tooltip.
    const hoverLine = svgEl('line', { x1: 0, x2: 0, y1: padT, y2: padT + plotH, class: 'chart-hover-line', visibility: 'hidden' }, svg);
    const hoverBuy = svgEl('circle', { cx: 0, cy: 0, r: 4.5, class: 'chart-dot-buy', visibility: 'hidden' }, svg);
    const hoverRent = svgEl('circle', { cx: 0, cy: 0, r: 4.5, class: 'chart-dot-rent', visibility: 'hidden' }, svg);

    const tooltip = document.createElement('div');
    tooltip.className = 'chart-tooltip';
    tooltip.hidden = true;
    wrap.appendChild(tooltip);

    const hitRect = svgEl('rect', {
      x: padL, y: padT, width: plotW, height: plotH,
      fill: 'transparent', class: 'chart-hit'
    }, svg);

    function showAtClientX(clientX) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width) return;
      const svgX = ((clientX - rect.left) / rect.width) * W;
      const ratio = Math.max(0, Math.min(1, (svgX - padL) / plotW));
      const idx = Math.round(ratio * (rows.length - 1));
      const row = rows[idx];
      const cx = xOf(row.year);
      const by = yOf(row[buyKey]);
      const ry = yOf(row[rentKey]);

      hoverLine.setAttribute('x1', cx);
      hoverLine.setAttribute('x2', cx);
      hoverLine.setAttribute('visibility', 'visible');
      hoverBuy.setAttribute('cx', cx);
      hoverBuy.setAttribute('cy', by);
      hoverBuy.setAttribute('visibility', 'visible');
      hoverRent.setAttribute('cx', cx);
      hoverRent.setAttribute('cy', ry);
      hoverRent.setAttribute('visibility', 'visible');

      const lead = row.advantageBuy;
      const leadText = lead >= 0
        ? t.kpiBuyWins.replace('{diff}', formatMoney(Math.abs(lead), currency, { compact: true, lang }))
        : t.kpiRentWins.replace('{diff}', formatMoney(Math.abs(lead), currency, { compact: true, lang }));

      tooltip.replaceChildren();
      const head = document.createElement('strong');
      head.textContent = t.yearLabel.replace('{y}', String(row.year));
      const lBuy = document.createElement('div');
      lBuy.className = 'tt-row tt-buy';
      lBuy.textContent = `${t.buySeries}: ${formatMoney(row[buyKey], currency, { compact: true, lang })}`;
      const lRent = document.createElement('div');
      lRent.className = 'tt-row tt-rent';
      lRent.textContent = `${t.rentSeries}: ${formatMoney(row[rentKey], currency, { compact: true, lang })}`;
      const lLead = document.createElement('div');
      lLead.className = 'tt-lead ' + (lead >= 0 ? 'is-buy' : 'is-rent');
      lLead.textContent = leadText;
      tooltip.append(head, lBuy, lRent, lLead);
      tooltip.hidden = false;

      const pctX = (cx / W) * 100;
      if (pctX > 62) {
        tooltip.style.left = 'auto';
        tooltip.style.right = `${Math.max(2, 100 - pctX + 2)}%`;
      } else {
        tooltip.style.right = 'auto';
        tooltip.style.left = `${Math.max(2, pctX + 2)}%`;
      }
    }

    function hideTip() {
      hoverLine.setAttribute('visibility', 'hidden');
      hoverBuy.setAttribute('visibility', 'hidden');
      hoverRent.setAttribute('visibility', 'hidden');
      tooltip.hidden = true;
    }

    hitRect.addEventListener('pointermove', e => showAtClientX(e.clientX));
    hitRect.addEventListener('pointerdown', e => showAtClientX(e.clientX));
    hitRect.addEventListener('pointerleave', hideTip);
    wrap.addEventListener('mouseleave', hideTip);

    container.appendChild(wrap);
  }

  function renderBreakdown(container, opts) {
    const { result, lang, t, formatMoney } = opts;
    container.replaceChildren();
    const row = result.final;
    const currency = result.params.currency;
    const bd = row.buyBreakdown;
    const rb = row.rentBreakdown;
    const h = String(result.params.horizonYears);

    const maxAbs = Math.max(
      1,
      Math.abs(bd.interest),
      Math.abs(bd.taxMaint),
      Math.abs(bd.hoaIns),
      Math.abs(bd.closingRenoSell),
      Math.abs(bd.appreciationOffset),
      Math.abs(bd.investOffset),
      Math.abs(rb.rent),
      Math.abs(rb.renterIns),
      Math.abs(rb.investOffset),
      Math.abs(row.buyNetCost),
      Math.abs(row.rentNetCost)
    );

    const makeSection = (title, items, totalVal, sideClass) => {
      const card = document.createElement('div');
      card.className = `bd-card ${sideClass}`;
      const heading = document.createElement('h4');
      heading.textContent = title;
      card.appendChild(heading);

      for (const item of items) {
        if (Math.abs(item.value) < 0.5 && !item.always) continue;
        const line = document.createElement('div');
        line.className = 'bd-row';
        const lbl = document.createElement('span');
        lbl.className = 'bd-label';
        lbl.textContent = item.label;
        const barTrack = document.createElement('div');
        barTrack.className = 'bd-track';
        const bar = document.createElement('div');
        bar.className = 'bd-bar ' + (item.value < 0 ? 'is-credit' : 'is-cost');
        bar.style.width = `${Math.min(100, (Math.abs(item.value) / maxAbs) * 100).toFixed(1)}%`;
        barTrack.appendChild(bar);
        const amt = document.createElement('span');
        amt.className = 'bd-val ' + (item.value < 0 ? 'is-credit' : '');
        amt.textContent = formatMoney(item.value, currency, { compact: true, lang, plus: item.value > 0 });
        line.append(lbl, barTrack, amt);
        card.appendChild(line);
      }

      const tot = document.createElement('div');
      tot.className = 'bd-total';
      const tl = document.createElement('span');
      tl.textContent = t.bdNetTotal;
      const tv = document.createElement('strong');
      tv.textContent = formatMoney(totalVal, currency, { compact: true, lang });
      tot.append(tl, tv);
      card.appendChild(tot);
      return card;
    };

    const grid = document.createElement('div');
    grid.className = 'bd-grid';
    grid.appendChild(makeSection(
      t.bdBuyTitle.replace('{h}', h),
      [
        { label: t.bdInterest, value: bd.interest, always: true },
        { label: t.bdTaxMaint, value: bd.taxMaint, always: true },
        { label: t.bdHoaIns, value: bd.hoaIns },
        { label: t.bdClosingRenoSell, value: bd.closingRenoSell, always: true },
        { label: t.bdApprOffset, value: bd.appreciationOffset, always: true },
        { label: t.bdInvestOffset, value: bd.investOffset }
      ],
      row.buyNetCost,
      'is-buy'
    ));
    grid.appendChild(makeSection(
      t.bdRentTitle.replace('{h}', h),
      [
        { label: t.bdRentPaid, value: rb.rent, always: true },
        { label: t.bdRenterIns, value: rb.renterIns },
        { label: t.bdInvestOffset, value: rb.investOffset, always: true }
      ],
      row.rentNetCost,
      'is-rent'
    ));
    container.appendChild(grid);
  }

  root.BuyVsRentChart = { renderLineChart, renderBreakdown };
})(typeof globalThis !== 'undefined' ? globalThis : this);

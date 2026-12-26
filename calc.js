'use strict';

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BuyVsRentCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {

  const CURRENCIES = Object.freeze({
    TWD: { symbol: 'NT$', decimals: 0, unitMode: 'wan', priceStep: 100000, priceMax: 80000000, rentStep: 1000, rentMax: 200000, renoStep: 50000, renoMax: 10000000, hoaStep: 500, hoaMax: 30000, insStep: 1000, insMax: 100000, taxStep: 5000, taxMax: 500000 },
    USD: { symbol: '$', decimals: 0, unitMode: 'k', priceStep: 5000, priceMax: 3000000, rentStep: 50, rentMax: 15000, renoStep: 1000, renoMax: 300000, hoaStep: 25, hoaMax: 3000, insStep: 100, insMax: 20000, taxStep: 250, taxMax: 50000 },
    EUR: { symbol: '€', decimals: 0, unitMode: 'k', priceStep: 5000, priceMax: 3000000, rentStep: 50, rentMax: 15000, renoStep: 1000, renoMax: 300000, hoaStep: 25, hoaMax: 3000, insStep: 100, insMax: 20000, taxStep: 250, taxMax: 50000 },
    GBP: { symbol: '£', decimals: 0, unitMode: 'k', priceStep: 5000, priceMax: 3000000, rentStep: 50, rentMax: 15000, renoStep: 1000, renoMax: 300000, hoaStep: 25, hoaMax: 3000, insStep: 100, insMax: 20000, taxStep: 250, taxMax: 50000 },
    JPY: { symbol: '¥', decimals: 0, unitMode: 'man', priceStep: 500000, priceMax: 300000000, rentStep: 5000, rentMax: 1000000, renoStep: 100000, renoMax: 30000000, hoaStep: 1000, hoaMax: 150000, insStep: 5000, insMax: 500000, taxStep: 10000, taxMax: 2000000 },
    HKD: { symbol: 'HK$', decimals: 0, unitMode: 'k', priceStep: 100000, priceMax: 50000000, rentStep: 500, rentMax: 150000, renoStep: 10000, renoMax: 5000000, hoaStep: 100, hoaMax: 20000, insStep: 500, insMax: 50000, taxStep: 1000, taxMax: 200000 },
    SGD: { symbol: 'S$', decimals: 0, unitMode: 'k', priceStep: 10000, priceMax: 5000000, rentStep: 50, rentMax: 20000, renoStep: 2000, renoMax: 400000, hoaStep: 25, hoaMax: 3000, insStep: 100, insMax: 20000, taxStep: 250, taxMax: 50000 },
    AUD: { symbol: 'A$', decimals: 0, unitMode: 'k', priceStep: 10000, priceMax: 5000000, rentStep: 50, rentMax: 15000, renoStep: 2000, renoMax: 400000, hoaStep: 25, hoaMax: 3000, insStep: 100, insMax: 20000, taxStep: 250, taxMax: 50000 },
    CAD: { symbol: 'C$', decimals: 0, unitMode: 'k', priceStep: 10000, priceMax: 5000000, rentStep: 50, rentMax: 15000, renoStep: 2000, renoMax: 400000, hoaStep: 25, hoaMax: 3000, insStep: 100, insMax: 20000, taxStep: 250, taxMax: 50000 }
  });

  const PRESETS = Object.freeze({
    taipei: Object.freeze({
      currency: 'TWD',
      homePrice: 16000000,
      downPaymentPct: 20,
      mortgageRatePct: 2.2,
      loanTermYears: 30,
      graceYears: 0,
      horizonYears: 30,
      monthlyRent: 34000,
      homeAppreciationPct: 2.8,
      rentInflationPct: 2.2,
      investmentReturnPct: 5.5,
      buyClosingPct: 1.5,
      sellClosingPct: 4.0,
      renovationCost: 800000,
      propertyTaxPct: 0.15,
      maintenancePct: 0.35,
      hoaMonthly: 3200,
      homeInsuranceAnnual: 10000,
      depositMonths: 2,
      renterInsuranceAnnual: 0,
      taxSavingsAnnual: 0
    }),
    us: Object.freeze({
      currency: 'USD',
      homePrice: 450000,
      downPaymentPct: 20,
      mortgageRatePct: 6.25,
      loanTermYears: 30,
      graceYears: 0,
      horizonYears: 30,
      monthlyRent: 2600,
      homeAppreciationPct: 3.5,
      rentInflationPct: 3.0,
      investmentReturnPct: 6.5,
      buyClosingPct: 3.0,
      sellClosingPct: 6.0,
      renovationCost: 12000,
      propertyTaxPct: 1.1,
      maintenancePct: 1.0,
      hoaMonthly: 200,
      homeInsuranceAnnual: 1800,
      depositMonths: 1,
      renterInsuranceAnnual: 300,
      taxSavingsAnnual: 0
    }),
    tokyo: Object.freeze({
      currency: 'JPY',
      homePrice: 68000000,
      downPaymentPct: 15,
      mortgageRatePct: 1.1,
      loanTermYears: 35,
      graceYears: 0,
      horizonYears: 30,
      monthlyRent: 195000,
      homeAppreciationPct: 1.5,
      rentInflationPct: 1.2,
      investmentReturnPct: 5.0,
      buyClosingPct: 4.5,
      sellClosingPct: 3.5,
      renovationCost: 2000000,
      propertyTaxPct: 0.35,
      maintenancePct: 0.45,
      hoaMonthly: 25000,
      homeInsuranceAnnual: 40000,
      depositMonths: 2,
      renterInsuranceAnnual: 15000,
      taxSavingsAnnual: 0
    })
  });

  const FIELD_LIMITS = Object.freeze({
    homePrice: [1000, 1000000000],
    downPaymentPct: [0, 100],
    mortgageRatePct: [0, 20],
    loanTermYears: [5, 40],
    graceYears: [0, 10],
    horizonYears: [1, 40],
    monthlyRent: [0, 50000000],
    homeAppreciationPct: [-5, 15],
    rentInflationPct: [-3, 15],
    investmentReturnPct: [-5, 20],
    buyClosingPct: [0, 15],
    sellClosingPct: [0, 15],
    renovationCost: [0, 500000000],
    propertyTaxPct: [0, 8],
    maintenancePct: [0, 8],
    hoaMonthly: [0, 5000000],
    homeInsuranceAnnual: [0, 5000000],
    depositMonths: [0, 12],
    renterInsuranceAnnual: [0, 2000000],
    taxSavingsAnnual: [0, 10000000]
  });

  const NUMERIC_KEYS = Object.freeze(Object.keys(FIELD_LIMITS));

  function clamp(value, min, max, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function sanitizeParams(input, fallbackPreset = 'us') {
    const base = PRESETS[fallbackPreset] || PRESETS.us;
    const source = input && typeof input === 'object' ? input : {};
    const currency = Object.hasOwn(CURRENCIES, source.currency) ? source.currency : base.currency;
    const out = { currency };
    for (const key of NUMERIC_KEYS) {
      const [min, max] = FIELD_LIMITS[key];
      out[key] = clamp(source[key], min, max, base[key]);
    }
    out.loanTermYears = Math.round(out.loanTermYears);
    out.horizonYears = Math.round(out.horizonYears);
    out.graceYears = Math.min(Math.round(out.graceYears), Math.max(0, out.loanTermYears - 1));
    return out;
  }

  function simulateMonthSeries(rawParams, totalYears) {
    const p = sanitizeParams(rawParams);
    const years = Math.max(1, Math.min(60, Math.round(totalYears ?? p.horizonYears)));
    const months = years * 12;

    const downPayment = p.homePrice * (p.downPaymentPct / 100);
    const principal = Math.max(0, p.homePrice - downPayment);
    const buyClosing = p.homePrice * (p.buyClosingPct / 100);
    const renovation = p.renovationCost;
    const buyInitialCash = downPayment + buyClosing + renovation;

    const rentDeposit = p.monthlyRent * p.depositMonths;
    const rentInitialCash = rentDeposit;

    const initialPool = Math.max(buyInitialCash, rentInitialCash);
    let buyPortfolio = initialPool - buyInitialCash;
    let rentPortfolio = initialPool - rentInitialCash;
    let buyPortContrib = buyPortfolio;
    let rentPortContrib = rentPortfolio;

    const loanTermMonths = p.loanTermYears * 12;
    const graceMonths = loanTermMonths > 12 ? Math.min(Math.round(p.graceYears * 12), loanTermMonths - 12) : 0;
    const amortMonths = Math.max(1, loanTermMonths - graceMonths);
    const monthlyLoanRate = p.mortgageRatePct / 100 / 12;
    const amortPayment = principal <= 0
      ? 0
      : monthlyLoanRate === 0
        ? principal / amortMonths
        : (principal * monthlyLoanRate * Math.pow(1 + monthlyLoanRate, amortMonths)) /
          (Math.pow(1 + monthlyLoanRate, amortMonths) - 1);

    const monthlyAppr = Math.pow(1 + p.homeAppreciationPct / 100, 1 / 12) - 1;
    const monthlyInvest = Math.pow(1 + p.investmentReturnPct / 100, 1 / 12) - 1;
    const rentInf = p.rentInflationPct / 100;
    const sellPct = p.sellClosingPct / 100;
    const taxPct = p.propertyTaxPct / 100;
    const maintPct = p.maintenancePct / 100;

    let loanBalance = principal;
    let homeValue = p.homePrice;
    let cumExtraCash = 0;

    let cumInterest = 0;
    let cumPrincipal = 0;
    let cumTax = 0;
    let cumMaint = 0;
    let cumTaxSave = 0;
    let cumHoa = 0;
    let cumHomeIns = 0;
    let cumRent = 0;
    let cumRenterIns = 0;
    let year1BuyMonthlySum = 0;
    let year1RentMonthlySum = 0;

    let firstCrossoverMonth = null;
    const crossings = [];
    let prevDiffSign = 0; // buyNetCost - rentNetCost

    const yearly = [];
    const monthlyDiff = [];

    for (let m = 1; m <= months; m++) {
      const leaseYearIdx = Math.floor((m - 1) / 12);
      const inflFactor = Math.pow(1 + rentInf, leaseYearIdx);

      // Grow both portfolios before this month's contributions.
      buyPortfolio *= 1 + monthlyInvest;
      rentPortfolio *= 1 + monthlyInvest;

      // Mortgage cash flow.
      let interest = 0;
      let principalPaid = 0;
      let mortgagePmt = 0;
      if (m <= loanTermMonths && loanBalance > 0) {
        interest = loanBalance * monthlyLoanRate;
        if (m <= graceMonths) {
          mortgagePmt = interest;
          principalPaid = 0;
        } else {
          mortgagePmt = Math.min(amortPayment, loanBalance + interest);
          principalPaid = Math.max(0, mortgagePmt - interest);
        }
        loanBalance = Math.max(0, loanBalance - principalPaid);
        if (loanBalance < 1e-6) loanBalance = 0;
      }

      // Appreciate home value across the month.
      homeValue *= 1 + monthlyAppr;

      const propertyTax = (homeValue * taxPct) / 12;
      const maintenance = (homeValue * maintPct) / 12;
      const hoa = p.hoaMonthly * inflFactor;
      const homeIns = (p.homeInsuranceAnnual / 12) * inflFactor;

      // Country-agnostic annual tax benefit, capped to active loan interest + property tax.
      const rawTaxSave = m <= loanTermMonths ? p.taxSavingsAnnual / 12 : 0;
      const taxSave = Math.min(Math.max(0, rawTaxSave), interest + propertyTax);

      const buyOutflow = mortgagePmt + propertyTax + maintenance + hoa + homeIns - taxSave;

      const currentRent = p.monthlyRent * inflFactor;
      const renterIns = (p.renterInsuranceAnnual / 12) * inflFactor;
      const rentOutflow = currentRent + renterIns;

      if (m <= 12) {
        year1BuyMonthlySum += buyOutflow;
        year1RentMonthlySum += rentOutflow;
      }

      // Equalized monthly contribution rule guarantees exact wealth/cost conservation.
      const maxOut = Math.max(buyOutflow, rentOutflow);
      cumExtraCash += maxOut;
      if (buyOutflow > rentOutflow) {
        const surplus = buyOutflow - rentOutflow;
        rentPortfolio += surplus;
        rentPortContrib += surplus;
      } else if (rentOutflow > buyOutflow) {
        const surplus = rentOutflow - buyOutflow;
        buyPortfolio += surplus;
        buyPortContrib += surplus;
      }

      cumInterest += interest;
      cumPrincipal += principalPaid;
      cumTax += propertyTax;
      cumMaint += maintenance;
      cumTaxSave += taxSave;
      cumHoa += hoa;
      cumHomeIns += homeIns;
      cumRent += currentRent;
      cumRenterIns += renterIns;

      const sellCost = homeValue * sellPct;
      const buyNetEquity = homeValue - sellCost - loanBalance;
      const buyNetWealth = buyNetEquity + buyPortfolio;
      const rentNetWealth = rentInitialCash + rentPortfolio;
      const totalCommitted = initialPool + cumExtraCash;
      const buyNetCost = totalCommitted - buyNetWealth;
      const rentNetCost = totalCommitted - rentNetWealth;
      const costDiff = buyNetCost - rentNetCost; // < 0 means BUY wins
      const advantageBuy = -costDiff; // > 0 means BUY wins

      monthlyDiff.push(costDiff);
      const sign = costDiff <= 0 ? -1 : 1;
      if (m > 1 && prevDiffSign !== 0 && sign !== prevDiffSign) {
        crossings.push({ month: m, year: Math.ceil(m / 12), to: sign < 0 ? 'buy' : 'rent' });
      }
      if (firstCrossoverMonth === null && costDiff <= 0) {
        firstCrossoverMonth = m;
      }
      prevDiffSign = sign;

      if (m % 12 === 0) {
        const year = m / 12;
        const buyInvestGain = buyPortfolio - buyPortContrib;
        const rentInvestGain = rentPortfolio - rentPortContrib;
        yearly.push({
          year,
          homeValue,
          loanBalance,
          sellCost,
          buyNetEquity,
          buyPortfolio,
          rentPortfolio,
          buyNetWealth,
          rentNetWealth,
          buyNetCost,
          rentNetCost,
          advantageBuy, // positive => buying ahead
          monthlyRent: currentRent,
          monthlyBuyYearAvg: mortgagePmt + propertyTax + maintenance + hoa + homeIns - taxSave,
          totalCommitted,
          buyBreakdown: {
            interest: cumInterest,
            taxMaint: cumTax + cumMaint - cumTaxSave,
            hoaIns: cumHoa + cumHomeIns,
            closingRenoSell: buyClosing + renovation + sellCost,
            appreciationOffset: -(homeValue - p.homePrice),
            investOffset: -buyInvestGain
          },
          rentBreakdown: {
            rent: cumRent,
            renterIns: cumRenterIns,
            investOffset: -rentInvestGain
          },
          rawTotals: {
            cumInterest,
            cumPrincipal,
            cumTax,
            cumMaint,
            cumTaxSave,
            cumHoa,
            cumHomeIns,
            buyClosing,
            renovation,
            sellCost,
            cumRent,
            cumRenterIns,
            buyInvestGain,
            rentInvestGain,
            buyInitialCash,
            rentInitialCash,
            downPayment,
            principal
          }
        });
      }
    }

    return {
      params: p,
      yearly,
      firstCrossoverMonth,
      crossings,
      year1BuyMonthlyAvg: year1BuyMonthlySum / Math.min(12, months),
      year1RentMonthlyAvg: year1RentMonthlySum / Math.min(12, months),
      year1MortgageMonthly: amortPayment,
      year1GraceMonthly: graceMonths > 0 ? principal * monthlyLoanRate : null,
      buyInitialCash,
      rentInitialCash,
      downPayment,
      principal,
      buyClosing,
      graceMonths
    };
  }

  function solveBreakevenRent(params) {
    const p = sanitizeParams(params);
    const horizon = p.horizonYears;
    const evalAdv = rent => {
      const sim = simulateMonthSeries({ ...p, monthlyRent: rent }, horizon);
      return sim.yearly[sim.yearly.length - 1].advantageBuy; // > 0 means buy wins
    };

    const lowRent = 0;
    if (evalAdv(lowRent) >= 0) {
      return { value: 0, status: 'always-buy' };
    }
    let highRent = Math.max(p.monthlyRent * 2, (p.homePrice * 0.02), 1000);
    let guard = 0;
    while (evalAdv(highRent) < 0 && guard < 12) {
      highRent *= 2;
      guard++;
    }
    if (evalAdv(highRent) < 0) {
      return { value: highRent, status: 'above-range' };
    }

    let lo = lowRent;
    let hi = highRent;
    for (let i = 0; i < 42; i++) {
      const mid = (lo + hi) / 2;
      if (evalAdv(mid) >= 0) hi = mid;
      else lo = mid;
    }
    return { value: (lo + hi) / 2, status: 'ok' };
  }

  function computeSensitivity(params, baseCrossoverMonth) {
    const p = sanitizeParams(params);
    const tests = [
      { key: 'mortgageRatePct', delta: -1, labelKey: 'sensRateDown' },
      { key: 'mortgageRatePct', delta: 1, labelKey: 'sensRateUp' },
      { key: 'homeAppreciationPct', delta: 1, labelKey: 'sensApprUp' },
      { key: 'homeAppreciationPct', delta: -1, labelKey: 'sensApprDown' },
      { key: 'investmentReturnPct', delta: -1, labelKey: 'sensInvDown' },
      { key: 'investmentReturnPct', delta: 1, labelKey: 'sensInvUp' },
      { key: 'rentInflationPct', delta: 1, labelKey: 'sensRentUp' },
      { key: 'rentInflationPct', delta: -1, labelKey: 'sensRentDown' }
    ];
    const baseYear = baseCrossoverMonth ? baseCrossoverMonth / 12 : null;
    return tests.map(t => {
      const [min, max] = FIELD_LIMITS[t.key];
      const nextVal = clamp(p[t.key] + t.delta, min, max, p[t.key]);
      const actualDelta = Number((nextVal - p[t.key]).toFixed(2));
      const sim = simulateMonthSeries({ ...p, [t.key]: nextVal }, Math.max(p.horizonYears, 40));
      const lastInHorizon = sim.yearly[Math.min(p.horizonYears, sim.yearly.length) - 1];
      const crossMonth = sim.firstCrossoverMonth;
      const crossYear = crossMonth ? crossMonth / 12 : null;
      return {
        key: t.key,
        labelKey: t.labelKey,
        delta: actualDelta,
        newValue: nextVal,
        crossoverMonth: crossMonth,
        crossoverYear: crossYear,
        inHorizon: crossMonth !== null && crossMonth <= p.horizonYears * 12,
        advantageBuyAtHorizon: lastInHorizon.advantageBuy,
        shiftYears: (baseYear !== null && crossYear !== null) ? (crossYear - baseYear) : null
      };
    });
  }

  function calculate(rawParams) {
    const p = sanitizeParams(rawParams);
    const series = simulateMonthSeries(p, p.horizonYears);
    const extended = p.horizonYears < 50 ? simulateMonthSeries(p, 50) : series;
    const finalRow = series.yearly[series.yearly.length - 1];
    const breakevenRent = solveBreakevenRent(p);
    const sensitivity = computeSensitivity(p, extended.firstCrossoverMonth);

    let winner = finalRow.advantageBuy >= 0 ? 'buy' : 'rent';
    const crossoverInHorizon = series.firstCrossoverMonth !== null;
    const crossoverBeyondHorizon = !crossoverInHorizon && extended.firstCrossoverMonth !== null;
    const buysFromStart = series.firstCrossoverMonth === 1;
    const finalSwitch = series.crossings.length ? series.crossings[series.crossings.length - 1] : null;
    const flippedBackToRent = crossoverInHorizon && winner === 'rent' && finalSwitch?.to === 'rent';

    return {
      ...series,
      final: finalRow,
      winner,
      crossoverInHorizon,
      crossoverBeyondHorizon,
      extendedCrossoverMonth: extended.firstCrossoverMonth,
      buysFromStart,
      flippedBackToRent,
      breakevenRent,
      sensitivity
    };
  }

  function formatMoney(value, currency = 'USD', opts = {}) {
    const cfg = CURRENCIES[currency] || CURRENCIES.USD;
    const abs = Math.abs(value);
    const sign = value < 0 ? '−' : (opts.plus && value > 0 ? '+' : '');
    if (opts.compact) {
      const lang = opts.lang || 'en';
      if (lang === 'zh-TW' && (currency === 'TWD' || currency === 'JPY' || currency === 'HKD')) {
        if (abs >= 1e8) return `${sign}${cfg.symbol}${(abs / 1e8).toFixed(2).replace(/\.?0+$/, '')}億`;
        if (abs >= 1e4) return `${sign}${cfg.symbol}${(abs / 1e4).toFixed(abs >= 1e6 ? 0 : 1).replace(/\.0$/, '')}萬`;
      }
      if (abs >= 1e6) return `${sign}${cfg.symbol}${(abs / 1e6).toFixed(abs >= 1e7 ? 1 : 2).replace(/\.?0+$/, '')}M`;
      if (abs >= 1e3) return `${sign}${cfg.symbol}${(abs / 1e3).toFixed(abs >= 1e5 ? 0 : 1).replace(/\.0$/, '')}K`;
    }
    return `${sign}${cfg.symbol}${Math.round(abs).toLocaleString('en-US')}`;
  }

  function formatYearsMonths(months, lang = 'en') {
    if (!months || months <= 0) return lang === 'zh-TW' ? '第 1 年起' : 'Year 1';
    const y = Math.floor(months / 12);
    const m = months % 12;
    if (lang === 'zh-TW') {
      if (y === 0) return `${m} 個月`;
      if (m === 0) return `${y} 年`;
      return `${y} 年 ${m} 個月`;
    }
    const yLabel = y === 1 ? '1 yr' : `${y} yrs`;
    const mLabel = m === 1 ? '1 mo' : `${m} mos`;
    if (y === 0) return mLabel;
    if (m === 0) return yLabel;
    return `${yLabel} ${mLabel}`;
  }

  const HASH_KEYS = [
    ['c', 'currency'], ['p', 'homePrice'], ['d', 'downPaymentPct'], ['r', 'mortgageRatePct'],
    ['t', 'loanTermYears'], ['g', 'graceYears'], ['h', 'horizonYears'], ['m', 'monthlyRent'],
    ['a', 'homeAppreciationPct'], ['ri', 'rentInflationPct'], ['iv', 'investmentReturnPct'],
    ['bc', 'buyClosingPct'], ['sc', 'sellClosingPct'], ['rn', 'renovationCost'],
    ['pt', 'propertyTaxPct'], ['mn', 'maintenancePct'], ['ho', 'hoaMonthly'],
    ['hi', 'homeInsuranceAnnual'], ['dp', 'depositMonths'], ['in', 'renterInsuranceAnnual'],
    ['tx', 'taxSavingsAnnual']
  ];

  function encodeHash(params) {
    const p = sanitizeParams(params);
    const sp = new URLSearchParams();
    for (const [shortKey, fullKey] of HASH_KEYS) {
      sp.set(shortKey, String(p[fullKey]));
    }
    return '#' + sp.toString();
  }

  function decodeHash(hashStr) {
    if (!hashStr || typeof hashStr !== 'string') return null;
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    if (!raw || !raw.includes('=')) return null;
    const sp = new URLSearchParams(raw);
    if (!sp.has('p') || !sp.has('m')) return null;
    const out = {};
    for (const [shortKey, fullKey] of HASH_KEYS) {
      if (!sp.has(shortKey)) continue;
      out[fullKey] = fullKey === 'currency' ? sp.get(shortKey) : Number(sp.get(shortKey));
    }
    const presetHint = out.currency === 'TWD' ? 'taipei' : out.currency === 'JPY' ? 'tokyo' : 'us';
    return sanitizeParams(out, presetHint);
  }

  function buildCSV(result, lang = 'en') {
    const headers = lang === 'zh-TW'
      ? ['年份', '房價估值', '剩餘房貸', '買方淨資產', '租方淨資產', '買方淨成本', '租方淨成本', '買方領先差額(正=買贏)', '當年每月租金']
      : ['Year', 'Home Value', 'Loan Balance', 'Buy Net Wealth', 'Rent Net Wealth', 'Buy Net Cost', 'Rent Net Cost', 'Buy Advantage (+ = Buy Wins)', 'Monthly Rent'];
    const rows = [headers.join(',')];
    for (const row of result.yearly) {
      rows.push([
        row.year,
        Math.round(row.homeValue),
        Math.round(row.loanBalance),
        Math.round(row.buyNetWealth),
        Math.round(row.rentNetWealth),
        Math.round(row.buyNetCost),
        Math.round(row.rentNetCost),
        Math.round(row.advantageBuy),
        Math.round(row.monthlyRent)
      ].join(','));
    }
    return rows.join('\n');
  }

  return {
    CURRENCIES,
    PRESETS,
    FIELD_LIMITS,
    NUMERIC_KEYS,
    sanitizeParams,
    simulateMonthSeries,
    solveBreakevenRent,
    calculate,
    formatMoney,
    formatYearsMonths,
    encodeHash,
    decodeHash,
    buildCSV
  };
});

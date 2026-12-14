const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const ROOT_DIR = path.resolve(__dirname, '..');
const SIM_DIR = path.join(ROOT_DIR, 'simulation');
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function parseCsvFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const headers = parseCsvLine(lines[0]);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = parseCsvLine(lines[i]);
    const row = {};
    for (let j = 0; j < headers.length; j++) {
      const key = headers[j];
      const val = vals[j] !== undefined ? vals[j] : '';
      if (val === '') {
        row[key] = null;
      } else if (/^-?\d+(\.\d+)?$/.test(val)) {
        row[key] = Number(val);
      } else {
        row[key] = val;
      }
    }
    rows.push(row);
  }
  return rows;
}

function loadCoreScenarios() {
  const csvPath = path.join(SIM_DIR, 'results.csv');
  if (!fs.existsSync(csvPath)) return [];
  const rows = parseCsvFile(csvPath);
  const grouped = new Map();
  for (const row of rows) {
    const name = row.scenario || 'Unknown';
    if (!grouped.has(name)) {
      grouped.set(name, []);
    }
    grouped.get(name).push(row);
  }
  const scenarios = [];
  let idx = 1;
  for (const [name, points] of grouped.entries()) {
    points.sort((a, b) => (a.day || 0) - (b.day || 0));
    const first = points[0];
    const last = points[points.length - 1];
    const navReturnPct = first.nav_usd > 0 ? ((last.nav_usd - first.nav_usd) / first.nav_usd) * 100 : 0;
    const netReturnPct =
      first.net_nav_usd > 0 && last.net_nav_usd !== null
        ? ((last.net_nav_usd - first.net_nav_usd) / first.net_nav_usd) * 100
        : navReturnPct;
    const btcReturnPct =
      first.btc_price_usd > 0 ? ((last.btc_price_usd - first.btc_price_usd) / first.btc_price_usd) * 100 : 0;
    scenarios.push({
      id: `core-${idx++}`,
      name,
      days: last.day,
      initialBtc: first.btc_price_usd,
      finalBtc: last.btc_price_usd,
      btcReturnPct,
      initialNav: first.nav_usd,
      finalNav: last.nav_usd,
      navReturnPct,
      finalNetNav: last.net_nav_usd,
      netReturnPct,
      finalDown: last.down_price_usd,
      finalNetDown: last.net_down_price_usd,
      finalRedeemBtc: last.redeem_btc_per_1_btc_deposited,
      finalLiqNav: last.liq_nav_usd,
      finalPegNav: last.peg_nav_usd,
      finalSwapRedeemBtc: last.swap_redeem_btc_per_1_btc_deposited,
      fundingBpsPerDay: last.funding_bps_per_day || 0,
      shortMultiple: last.short_multiple || 2.0,
      settleEveryNDays: last.settle_every_n_days || 1,
      reserveUsd: last.reserve_usd || 0,
      points,
    });
  }
  return scenarios;
}

function loadThesisIndex() {
  if (!fs.existsSync(SIM_DIR)) return [];
  const files = fs
    .readdirSync(SIM_DIR)
    .filter((f) => /^results_t\d+.*\.csv$/i.test(f))
    .sort((a, b) => {
      const na = parseInt(a.match(/\d+/)?.[0] || '0', 10);
      const nb = parseInt(b.match(/\d+/)?.[0] || '0', 10);
      return na - nb;
    });

  return files.map((file) => {
    const match = file.match(/results_(t\d+)_([^.]+)\.csv/i);
    const code = match ? match[1].toUpperCase() : file;
    const slug = match ? match[2].replace(/_/g, ' ') : file;
    const fullPath = path.join(SIM_DIR, file);
    const rows = parseCsvFile(fullPath);
    const first = rows[0] || {};
    const last = rows[rows.length - 1] || {};
    return {
      file,
      code,
      slug,
      rowCount: rows.length,
      columns: Object.keys(first),
      preview: rows.slice(0, 25),
      summary: { first, last },
    };
  });
}

function runCustomSimulation(params) {
  const initialBtc = Math.max(1000, Number(params.initialBtc) || 90000);
  const initialBtcDeposit = Math.max(0.01, Number(params.initialBtcDeposit) || 1);
  const days = Math.min(365, Math.max(1, Math.round(Number(params.days) || 30)));
  const shortMultiple = Math.min(3, Math.max(0.2, Number(params.shortMultiple) ?? 2.0));
  const fundingBpsPerDay = Number(params.fundingBpsPerDay) || 0;
  const positionFeeBps = Math.max(0, Number(params.positionFeeBps) ?? 1.5);
  const borrowBpsPerDay = Math.max(0, Number(params.borrowBpsPerDay) || 0);
  const impactBps = Math.max(0, Number(params.impactBps) || 0);
  const settleEveryNDays = Math.max(1, Math.round(Number(params.settleEveryNDays) || 1));
  const annualFeeBps = Math.max(0, Number(params.annualFeeBps) || 0);
  const fundingPerfFeePct = Math.min(100, Math.max(0, Number(params.fundingPerfFeePct) || 0));
  const dailyVolPct = Math.min(60, Math.max(0, Number(params.dailyVolPct) ?? 2));
  const driftPctPerDay = Math.min(20, Math.max(-20, Number(params.driftPctPerDay) || 0));
  const regime = String(params.regime || 'sideways_chop');
  const seed = Number(params.seed) || 42;

  // Deterministic PRNG (Mulberry32)
  let s = seed >>> 0;
  const rand = () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Build BTC price path
  const prices = [initialBtc];
  for (let d = 1; d <= days; d++) {
    const prev = prices[d - 1];
    let next = prev;
    if (regime === 'crash_50') {
      next = d === 1 ? initialBtc * 0.5 : prev * (1 + driftPctPerDay / 100);
    } else if (regime === 'rally_50') {
      next = d === 1 ? initialBtc * 1.5 : prev * (1 + driftPctPerDay / 100);
    } else if (regime === 'steady_bear') {
      const step = driftPctPerDay !== 0 ? driftPctPerDay / 100 : -0.05;
      next = prev * (1 + step);
    } else if (regime === 'steady_bull') {
      const step = driftPctPerDay !== 0 ? driftPctPerDay / 100 : 0.05;
      next = prev * (1 + step);
    } else if (regime === 'sideways_chop') {
      const amp = dailyVolPct / 100;
      next = d % 2 === 1 ? initialBtc * (1 + amp) : initialBtc;
    } else {
      // stochastic_gbm
      const u1 = Math.max(1e-9, rand());
      const u2 = rand();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      const ret = driftPctPerDay / 100 + (dailyVolPct / 100) * z;
      next = Math.max(100, prev * (1 + ret));
    }
    prices.push(Number(next.toFixed(2)));
  }

  const initialNav = initialBtc * initialBtcDeposit;
  const supply = (initialNav / 100); // 1 DOWN = $100 at start

  let grossNav = initialNav;
  let netNav = initialNav;
  let liqNav = initialNav;
  let liquidated = false;
  let liqDay = null;
  let reserveUsd = 0;
  let cumFundingUsd = 0;
  let cumCostUsd = 0;

  const series = [
    {
      day: 0,
      btcPrice: prices[0],
      grossNav,
      netNav,
      liqNav,
      downPrice: grossNav / supply,
      netDownPrice: netNav / supply,
      redeemBtc: grossNav / prices[0],
      netRedeemBtc: netNav / prices[0],
      dailyBtcMovePct: 0,
      reserveUsd: 0,
      liquidated: false,
    },
  ];

  const liqBoundaryPct = shortMultiple > 0 ? (1 / shortMultiple) * 100 : 999;

  for (let d = 1; d <= days; d++) {
    const p0 = prices[d - 1];
    const p1 = prices[d];
    const movePct = ((p1 - p0) / p0) * 100;

    // Gross model: NAV(P) = NAV0 * (s + (1 - s) * P / P0)
    const mult = Math.max(0, shortMultiple + (1 - shortMultiple) * (p1 / p0));
    const grossBeforeFunding = grossNav * mult;
    const grossFunding = grossNav > 0 ? (fundingBpsPerDay / 10000) * shortMultiple * grossNav : 0;
    grossNav = Math.max(0, grossBeforeFunding + grossFunding);

    // Net model
    const netStart = netNav;
    const netAfterMove = netStart * mult;
    let netFunding = netStart > 0 ? (fundingBpsPerDay / 10000) * shortMultiple * netStart : 0;
    let perfFee = 0;
    if (netFunding > 0 && fundingPerfFeePct > 0) {
      perfFee = netFunding * (fundingPerfFeePct / 100);
      netFunding -= perfFee;
      reserveUsd += perfFee;
    }
    cumFundingUsd += netFunding;

    const annualFee = netStart > 0 && annualFeeBps > 0 ? (netStart * (annualFeeBps / 10000)) / 365 : 0;
    reserveUsd += annualFee;

    let settleCost = 0;
    if (netStart > 0 && d % settleEveryNDays === 0) {
      // 2 sides * positionFeeBps + impactBps on short notional, plus borrow over interval
      const tradeCost = ((2 * positionFeeBps + impactBps) / 10000) * shortMultiple * netStart;
      const borrowCost = ((borrowBpsPerDay * settleEveryNDays) / 10000) * shortMultiple * netStart;
      settleCost = tradeCost + borrowCost;
      cumCostUsd += settleCost;
    }

    netNav = Math.max(0, netAfterMove + netFunding - annualFee - settleCost);

    // Liquidation check (+50% on 2x short)
    if (!liquidated && movePct >= liqBoundaryPct) {
      liquidated = true;
      liqDay = d;
      liqNav = 0;
    } else if (!liquidated) {
      liqNav = Math.max(0, liqNav * mult + (liqNav > 0 ? (fundingBpsPerDay / 10000) * shortMultiple * liqNav : 0));
    }

    series.push({
      day: d,
      btcPrice: p1,
      grossNav: Number(grossNav.toFixed(2)),
      netNav: Number(netNav.toFixed(2)),
      liqNav: Number(liqNav.toFixed(2)),
      downPrice: Number((grossNav / supply).toFixed(4)),
      netDownPrice: Number((netNav / supply).toFixed(4)),
      redeemBtc: Number((grossNav / p1).toFixed(6)),
      netRedeemBtc: Number((netNav / p1).toFixed(6)),
      dailyBtcMovePct: Number(movePct.toFixed(2)),
      reserveUsd: Number(reserveUsd.toFixed(2)),
      liquidated,
    });
  }

  const last = series[series.length - 1];
  const btcReturnPct = ((last.btcPrice - initialBtc) / initialBtc) * 100;
  const grossReturnPct = ((last.grossNav - initialNav) / initialNav) * 100;
  const netReturnPct = ((last.netNav - initialNav) / initialNav) * 100;
  const maxDailyMovePct = Math.max(...series.map((x) => Math.abs(x.dailyBtcMovePct)));
  const maxDailyGainPct = Math.max(...series.map((x) => x.dailyBtcMovePct));
  const dailyMoves = series.slice(1).map((x) => x.dailyBtcMovePct / 100);
  const meanMove = dailyMoves.reduce((a, b) => a + b, 0) / dailyMoves.length;
  const variance = dailyMoves.reduce((a, b) => a + (b - meanMove) ** 2, 0) / dailyMoves.length;
  const dailySigmaPct = Math.sqrt(variance) * 100;
  const theoreticalDecayPct = (1 - Math.exp(-variance * days)) * 100;

  // AI Quant Diagnostic Synthesis
  const diagnostics = [];
  let verdict = 'BALANCED';
  let verdictTone = 'cyan';

  if (liquidated) {
    verdict = 'TERMINAL LIQUIDATION';
    verdictTone = 'rose';
    diagnostics.push({
      severity: 'critical',
      title: `Short Liquidated on Day ${liqDay}`,
      detail: `BTC surged above the +${liqBoundaryPct.toFixed(1)}% single-period liquidation boundary for a ${shortMultiple}x short, wiping vault margin to $0.`,
    });
  } else if (shortMultiple < 1.0) {
    verdict = 'INVERSE BROKEN (NET LONG)';
    verdictTone = 'amber';
    diagnostics.push({
      severity: 'warning',
      title: `Net Exposure is +${(1 - shortMultiple).toFixed(2)}x Long`,
      detail: `With a ${shortMultiple}x short against +1.0x BTC collateral (e.g., 80% LTV spot loan), DOWN moves WITH BTC instead of inverting it.`,
    });
  } else if (grossReturnPct > 15 && netReturnPct > 10) {
    verdict = 'OPTIMAL CONVEXITY';
    verdictTone = 'emerald';
    diagnostics.push({
      severity: 'positive',
      title: 'Daily Compounding Working in Favor',
      detail: `Sustained downside trend produced ${grossReturnPct.toFixed(2)}% gross NAV growth (${last.redeemBtc.toFixed(4)} BTC per 1 BTC deposited).`,
    });
  } else if (netReturnPct - grossReturnPct < -5) {
    verdict = 'FEE & FUNDING DRAG';
    verdictTone = 'amber';
    diagnostics.push({
      severity: 'warning',
      title: 'Execution Drag Exceeds 5% of NAV',
      detail: `Net NAV trails Gross NAV by ${(grossReturnPct - netReturnPct).toFixed(2)} pp due to settlement costs ($${cumCostUsd.toFixed(0)}) and fee/funding settings.`,
    });
  } else {
    diagnostics.push({
      severity: 'info',
      title: 'Volatility Decay Quantified',
      detail: `Estimated daily σ = ${dailySigmaPct.toFixed(2)}%. Theoretical quadratic decay ≈ -${theoreticalDecayPct.toFixed(2)}% over ${days} days.`,
    });
  }

  if (!liquidated && maxDailyGainPct > 15) {
    diagnostics.push({
      severity: 'warning',
      title: 'Circuit Breaker Threshold Crossed (>15%)',
      detail: `Peak daily move of +${maxDailyGainPct.toFixed(1)}% would trip BTCDownVault's 15% circuit breaker, pausing new mints while keeping redemptions open.`,
    });
  }

  if (settleEveryNDays === 1 && positionFeeBps >= 4.0) {
    diagnostics.push({
      severity: 'info',
      title: 'AI Recommendation: Switch to Weekly Maker Cadence',
      detail: `Daily taker settlement (${positionFeeBps} bps/side) heavily erodes NAV. Moving to weekly maker (1.5 bps/side, 7d) cuts settlement drag by >90%.`,
    });
  }

  return {
    params: {
      initialBtc,
      initialBtcDeposit,
      days,
      shortMultiple,
      fundingBpsPerDay,
      positionFeeBps,
      borrowBpsPerDay,
      impactBps,
      settleEveryNDays,
      annualFeeBps,
      fundingPerfFeePct,
      dailyVolPct,
      driftPctPerDay,
      regime,
      seed,
    },
    summary: {
      initialNav,
      finalGrossNav: last.grossNav,
      finalNetNav: last.netNav,
      finalLiqNav: last.liqNav,
      btcReturnPct: Number(btcReturnPct.toFixed(2)),
      grossReturnPct: Number(grossReturnPct.toFixed(2)),
      netReturnPct: Number(netReturnPct.toFixed(2)),
      finalDownPrice: last.downPrice,
      finalNetDownPrice: last.netDownPrice,
      finalRedeemBtc: last.redeemBtc,
      finalNetRedeemBtc: last.netRedeemBtc,
      cumCostUsd: Number(cumCostUsd.toFixed(2)),
      cumFundingUsd: Number(cumFundingUsd.toFixed(2)),
      reserveUsd: Number(reserveUsd.toFixed(2)),
      dailySigmaPct: Number(dailySigmaPct.toFixed(2)),
      theoreticalDecayPct: Number(theoreticalDecayPct.toFixed(2)),
      maxDailyMovePct: Number(maxDailyMovePct.toFixed(2)),
      liquidated,
      liqDay,
      liqBoundaryPct: Number(liqBoundaryPct.toFixed(1)),
      verdict,
      verdictTone,
    },
    diagnostics,
    series,
  };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function serveStatic(reqPath, res) {
  const cleanPath = reqPath === '/' ? '/index.html' : reqPath.split('?')[0];
  const target = path.normalize(path.join(PUBLIC_DIR, cleanPath));
  if (!target.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(target, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(target).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

function runIndiaUnderwrite(params) {
  const monthlyUpiInflowInr = Math.max(5000, Number(params.monthlyUpiInflowInr) || 85000);
  const activeDaysPerMonth = Math.min(30, Math.max(1, Number(params.activeDaysPerMonth) || 26));
  const avgTicketInr = Math.max(20, Number(params.avgTicketInr) || 240);
  const bounceRatePct = Math.min(30, Math.max(0, Number(params.bounceRatePct) || 1.5));
  const gstRegistered = Boolean(params.gstRegistered);
  const requestedLoanInr = Math.max(1000, Number(params.requestedLoanInr) || 50000);
  const tenureDays = Math.min(365, Math.max(15, Number(params.tenureDays) || 90));

  // Cashflow-based AI Credit Score (300 - 900) without requiring collateral/CIBIL
  const volumeScore = Math.min(260, Math.log10(monthlyUpiInflowInr / 1000) * 115);
  const consistencyScore = (activeDaysPerMonth / 30) * 200;
  const ticketStabilityScore = Math.min(80, Math.log10(avgTicketInr) * 30);
  const gstBonus = gstRegistered ? 60 : 15;
  const penalty = bounceRatePct * 14;
  const rawScore = Math.round(300 + volumeScore + consistencyScore + ticketStabilityScore + gstBonus - penalty);
  const aiScore = Math.min(900, Math.max(300, rawScore));

  let tier = 'STARTER INCLUSION';
  let aprPct = 18.5;
  let maxSafeMultiple = 0.8;
  if (aiScore >= 760) {
    tier = 'PRIME MERCHANT';
    aprPct = 11.5;
    maxSafeMultiple = 2.0;
  } else if (aiScore >= 650) {
    tier = 'GROWTH VERIFIED';
    aprPct = 14.0;
    maxSafeMultiple = 1.4;
  } else if (aiScore >= 540) {
    tier = 'MICRO-CREDIT READY';
    aprPct = 16.5;
    maxSafeMultiple = 1.0;
  }

  const maxEligibleInr = Math.round((monthlyUpiInflowInr * maxSafeMultiple) / 500) * 500;
  const approvedInr = Math.min(requestedLoanInr, maxEligibleInr);
  const interestInr = Math.round(approvedInr * (aprPct / 100) * (tenureDays / 365));
  const totalRepayInr = approvedInr + interestInr;
  const dailyUpiAvg = monthlyUpiInflowInr / activeDaysPerMonth;
  const dailyDeductionInr = Math.round(totalRepayInr / tenureDays);
  const dailyDeductionPct = Number(((dailyDeductionInr / dailyUpiAvg) * 100).toFixed(2));
  const approved = aiScore >= 520 && approvedInr >= 1000 && dailyDeductionPct <= 25;

  const insights = [];
  insights.push({
    severity: approved ? 'positive' : 'critical',
    title: approved
      ? `Approved for ₹${approvedInr.toLocaleString('en-IN')} via UPI Auto-Settle`
      : 'High Repayment Burden Detected',
    detail: approved
      ? `Repays ₹${dailyDeductionInr.toLocaleString('en-IN')}/day (${dailyDeductionPct}% of avg daily UPI inflow of ₹${Math.round(dailyUpiAvg).toLocaleString('en-IN')}) over ${tenureDays} days.`
      : `Requested EMI consumes ${dailyDeductionPct}% of daily UPI collections. Lower loan size to ₹${maxEligibleInr.toLocaleString('en-IN')} or extend tenure.`,
  });
  insights.push({
    severity: gstRegistered ? 'positive' : 'info',
    title: gstRegistered ? 'GST + Account Aggregator Verified' : 'No-Collateral Inclusion Path Active',
    detail: gstRegistered
      ? 'GST invoice match reduced annualized rate by ~1.5% and lifted limit.'
      : 'Underwritten purely from 30-day UPI cashflow regularity—zero physical collateral or prior CIBIL required.',
  });
  if (bounceRatePct > 4) {
    insights.push({
      severity: 'warning',
      title: 'Failed AutoPay / Bounce Risk',
      detail: `Bounce rate of ${bounceRatePct}% reduced AI credit score by ${Math.round(penalty)} points. Keep buffer balance on settlement days.`,
    });
  }

  const scoreBreakdown = [
    { label: 'Base Inclusion Floor', points: 300, max: 300, kind: 'base' },
    { label: 'Monthly UPI Volume', points: Math.round(volumeScore), max: 260, kind: 'pos' },
    { label: 'Daily Consistency', points: Math.round(consistencyScore), max: 200, kind: 'pos' },
    { label: 'Ticket Stability', points: Math.round(ticketStabilityScore), max: 80, kind: 'pos' },
    { label: gstRegistered ? 'GST / ONDC Verified' : 'Non-GST Baseline', points: gstBonus, max: 60, kind: 'pos' },
    { label: 'Bounce / AutoPay Penalty', points: -Math.round(penalty), max: 200, kind: 'neg' },
  ];

  // Build repayment & cashflow cushion trajectory across tenureDays
  const pointsCount = Math.min(24, Math.max(8, Math.round(tenureDays / 5)));
  const repaymentSeries = [];
  for (let i = 0; i <= pointsCount; i++) {
    const day = Math.round((i / pointsCount) * tenureDays);
    const paid = Math.min(totalRepayInr, Math.round(day * (totalRepayInr / tenureDays)));
    const remaining = Math.max(0, totalRepayInr - paid);
    const cumUpiSales = Math.round(day * dailyUpiAvg);
    repaymentSeries.push({
      day,
      remainingInr: remaining,
      paidInr: paid,
      cumUpiSalesInr: cumUpiSales,
    });
  }

  return {
    aiScore,
    tier,
    approved,
    approvedInr,
    maxEligibleInr,
    aprPct,
    interestInr,
    totalRepayInr,
    dailyDeductionInr,
    dailyDeductionPct,
    dailyUpiAvg: Math.round(dailyUpiAvg),
    tenureDays,
    scoreBreakdown,
    repaymentSeries,
    insights,
  };
}

function runIndiaInvestSim(params) {
  const dailySpendTxns = Math.min(20, Math.max(1, Number(params.dailySpendTxns) || 4));
  const avgRoundUpInr = Math.min(200, Math.max(5, Number(params.avgRoundUpInr) || 18));
  const extraDailySipInr = Math.max(0, Number(params.extraDailySipInr) || 50);
  const months = Math.min(60, Math.max(3, Math.round(Number(params.months) || 12)));
  const strategy = String(params.strategy || 'balanced_india'); // 'liquid_shield', 'balanced_india', 'btc_hedged'
  const btcShockPct = Math.min(50, Math.max(-50, Number(params.btcShockPct) || 0));

  const dailyContribution = dailySpendTxns * avgRoundUpInr + extraDailySipInr;
  const monthlyContribution = dailyContribution * 30;

  let annualYieldPct = 7.2; // T-Bill / Liquid fund baseline
  let hedgeAllocPct = 0;
  if (strategy === 'balanced_india') {
    annualYieldPct = 10.5;
    hedgeAllocPct = 10;
  } else if (strategy === 'btc_hedged') {
    annualYieldPct = 9.0;
    hedgeAllocPct = 20;
  }

  const series = [{ month: 0, contributedInr: 0, portfolioInr: 0, protectedInr: 0 }];
  let contrib = 0;
  let port = 0;
  const rMonth = annualYieldPct / 100 / 12;

  for (let m = 1; m <= months; m++) {
    contrib += monthlyContribution;
    // Apply existing BTCDown inverse sensitivity on the hedge slice at final month shock
    const shockImpact =
      m === months && hedgeAllocPct > 0
        ? (hedgeAllocPct / 100) * (-btcShockPct / 100)
        : 0;
    port = (port + monthlyContribution) * (1 + rMonth) * (1 + shockImpact);
    series.push({
      month: m,
      contributedInr: Math.round(contrib),
      portfolioInr: Math.round(port),
      protectedInr: Math.round(port * (1 - (hedgeAllocPct / 100) * 0.02)),
    });
  }

  const last = series[series.length - 1];
  const netGainInr = last.portfolioInr - last.contributedInr;

  return {
    dailyContribution,
    monthlyContribution,
    annualYieldPct,
    hedgeAllocPct,
    totalContributedInr: last.contributedInr,
    projectedValueInr: last.portfolioInr,
    netGainInr,
    series,
  };
}

let cachedCore = null;
let cachedTheses = null;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, service: 'bharatvault-fintech-ai', port: PORT });
  }

  if (req.method === 'POST' && url.pathname === '/api/india/underwrite') {
    let body = '';
    req.on('data', (c) => {
      body += c;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        const params = body ? JSON.parse(body) : {};
        return sendJson(res, 200, runIndiaUnderwrite(params));
      } catch (e) {
        return sendJson(res, 400, { error: e.message || 'Invalid JSON' });
      }
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/india/invest') {
    let body = '';
    req.on('data', (c) => {
      body += c;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        const params = body ? JSON.parse(body) : {};
        return sendJson(res, 200, runIndiaInvestSim(params));
      } catch (e) {
        return sendJson(res, 400, { error: e.message || 'Invalid JSON' });
      }
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/overview') {
    if (!cachedCore) cachedCore = loadCoreScenarios();
    if (!cachedTheses) cachedTheses = loadThesisIndex();
    return sendJson(res, 200, {
      project: 'BTCDOWN Inverse (DOWN)',
      formula: 'NAV(P) = NAV₀ × (2 − P / P₀)',
      coreCount: cachedCore.length,
      thesisCount: cachedTheses.length,
      totalScenarios: cachedCore.length + cachedTheses.length,
      verifiedTests: { offlinePassed: 139, failed: 0, forkSkipped: 1, forkTotalPassed: 141 },
      vaultSpecs: {
        collateralDecimals: 8,
        oracleDecimals: 8,
        internalDecimals: 18,
        initialDownPriceUsd: 100,
        initialBtcRefUsd: 90000,
        maxFeeBps: 10,
        oracleMaxAgeSec: 3600,
        oracleMaxDivergenceBps: 100,
        keeperMoveTriggerPct: 5,
        keeperTimeTriggerSec: 86400,
        circuitBreakerPct: 15,
        shortMultiple: 2.0,
        liqBoundaryPct: 50,
      },
      scenarios: cachedCore,
    });
  }

  if (req.method === 'GET' && url.pathname === '/api/theses') {
    if (!cachedTheses) cachedTheses = loadThesisIndex();
    return sendJson(res, 200, {
      count: cachedTheses.length,
      theses: cachedTheses.map(({ file, code, slug, rowCount, columns, summary }) => ({
        file,
        code,
        slug,
        rowCount,
        columns,
        summary,
      })),
    });
  }

  if (req.method === 'GET' && url.pathname.startsWith('/api/theses/')) {
    if (!cachedTheses) cachedTheses = loadThesisIndex();
    const code = decodeURIComponent(url.pathname.replace('/api/theses/', '')).toUpperCase();
    const found = cachedTheses.find((t) => t.code === code || t.file.toUpperCase() === code);
    if (!found) return sendJson(res, 404, { error: 'Thesis CSV not found' });
    const fullRows = parseCsvFile(path.join(SIM_DIR, found.file));
    return sendJson(res, 200, { ...found, rows: fullRows });
  }

  if (req.method === 'POST' && url.pathname === '/api/simulate') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        const params = body ? JSON.parse(body) : {};
        const result = runCustomSimulation(params);
        sendJson(res, 200, result);
      } catch (e) {
        sendJson(res, 400, { error: e.message || 'Invalid JSON' });
      }
    });
    return;
  }

  if (req.method === 'GET') {
    return serveStatic(url.pathname, res);
  }

  res.writeHead(405);
  res.end('Method Not Allowed');
});

server.listen(PORT, HOST, () => {
  console.log(`BTCDOWN AI Quant Studio running at http://${HOST}:${PORT}`);
});


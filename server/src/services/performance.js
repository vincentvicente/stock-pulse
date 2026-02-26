import prisma from '../lib/db.js';
import { getCandles } from './market.js';

/**
 * Create a portfolio snapshot for the given account.
 * Uses avgCost as proxy for current price since we don't have live prices in backend.
 */
export async function createSnapshot(accountId) {
  const account = await prisma.virtualAccount.findUnique({
    where: { id: accountId },
    include: { holdings: true },
  });

  if (!account) {
    throw new Error('Account not found');
  }

  const holdingsValue = account.holdings.reduce(
    (sum, h) => sum + h.quantity * h.avgCost,
    0,
  );
  const totalValue = account.currentCash + holdingsValue;

  const snapshot = await prisma.portfolioSnapshot.create({
    data: {
      accountId,
      totalValue,
      cash: account.currentCash,
      holdingsValue,
      snapshotDate: new Date(),
    },
  });

  return snapshot;
}

/**
 * Calculate start date from a range string.
 */
function rangeToStartDate(range) {
  const now = new Date();
  switch (range) {
    case '1W':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case '1M':
      return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
    case '3M':
      return new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
    case '1Y':
      return new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
    default:
      return new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
  }
}

/**
 * Get performance data for an account within a given range.
 * Returns time series, benchmark (SPY), and computed metrics.
 */
export async function getPerformanceData(accountId, range = '1M') {
  const startDate = rangeToStartDate(range);
  const endDate = new Date();

  // Fetch snapshots in the date range
  const snapshots = await prisma.portfolioSnapshot.findMany({
    where: {
      accountId,
      snapshotDate: {
        gte: startDate,
        lte: endDate,
      },
    },
    orderBy: { snapshotDate: 'asc' },
  });

  if (snapshots.length === 0) {
    return {
      snapshots: [],
      benchmark: [],
      metrics: {
        totalReturn: 0,
        annualizedReturn: 0,
        maxDrawdown: 0,
        sharpeRatio: 0,
      },
    };
  }

  // Calculate metrics
  const earliest = snapshots[0];
  const latest = snapshots[snapshots.length - 1];

  const totalReturn =
    earliest.totalValue > 0
      ? ((latest.totalValue - earliest.totalValue) / earliest.totalValue) * 100
      : 0;

  // Annualized return
  const daysDiff = Math.max(
    1,
    (latest.snapshotDate.getTime() - earliest.snapshotDate.getTime()) /
      (1000 * 60 * 60 * 24),
  );
  const annualizedReturn =
    earliest.totalValue > 0 && daysDiff > 0
      ? (Math.pow(latest.totalValue / earliest.totalValue, 365 / daysDiff) -
          1) *
        100
      : 0;

  // Max drawdown
  let peak = snapshots[0].totalValue;
  let maxDrawdown = 0;
  for (const snap of snapshots) {
    if (snap.totalValue > peak) {
      peak = snap.totalValue;
    }
    const drawdown = peak > 0 ? ((peak - snap.totalValue) / peak) * 100 : 0;
    if (drawdown > maxDrawdown) {
      maxDrawdown = drawdown;
    }
  }

  // Sharpe ratio: (mean daily return - risk-free rate) / stddev of daily returns
  const ANNUAL_RISK_FREE_RATE = 0.05;
  const dailyRiskFree = ANNUAL_RISK_FREE_RATE / 252;
  let sharpeRatio = 0;

  if (snapshots.length >= 2) {
    const dailyReturns = [];
    for (let i = 1; i < snapshots.length; i++) {
      const prev = snapshots[i - 1].totalValue;
      if (prev > 0) {
        dailyReturns.push((snapshots[i].totalValue - prev) / prev);
      }
    }

    if (dailyReturns.length > 0) {
      const mean =
        dailyReturns.reduce((s, r) => s + r, 0) / dailyReturns.length;
      const variance =
        dailyReturns.reduce((s, r) => s + (r - mean) ** 2, 0) /
        dailyReturns.length;
      const stddev = Math.sqrt(variance);

      if (stddev > 0) {
        sharpeRatio = ((mean - dailyRiskFree) / stddev) * Math.sqrt(252);
      }
    }
  }

  // Normalize portfolio to % change from start
  const startValue = earliest.totalValue;
  const portfolioSeries = snapshots.map((s) => ({
    time: s.snapshotDate.toISOString().slice(0, 10),
    value:
      startValue > 0
        ? ((s.totalValue - startValue) / startValue) * 100
        : 0,
  }));

  // Fetch S&P 500 (SPY) benchmark data for same period
  let benchmarkSeries = [];
  try {
    const fromTs = Math.floor(startDate.getTime() / 1000);
    const toTs = Math.floor(endDate.getTime() / 1000);
    const spyData = await getCandles('SPY', 'D', fromTs, toTs);

    if (spyData && spyData.s === 'ok' && spyData.c && spyData.c.length > 0) {
      const spyStart = spyData.c[0];
      benchmarkSeries = spyData.t.map((ts, i) => ({
        time: new Date(ts * 1000).toISOString().slice(0, 10),
        value: spyStart > 0 ? ((spyData.c[i] - spyStart) / spyStart) * 100 : 0,
      }));
    }
  } catch {
    // If SPY data fails, return empty benchmark — non-critical
    benchmarkSeries = [];
  }

  return {
    snapshots: portfolioSeries,
    benchmark: benchmarkSeries,
    metrics: {
      totalReturn: Math.round(totalReturn * 100) / 100,
      annualizedReturn: Math.round(annualizedReturn * 100) / 100,
      maxDrawdown: Math.round(maxDrawdown * 100) / 100,
      sharpeRatio: Math.round(sharpeRatio * 100) / 100,
    },
  };
}

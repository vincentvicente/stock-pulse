/**
 * Technical indicator calculation functions.
 * All functions accept an array of closing prices (numbers) and return computed indicator values.
 */

/**
 * Simple Moving Average.
 * @param {number[]} prices - array of closing prices
 * @param {number} period - SMA window size
 * @returns {{ index: number, value: number }[]}
 */
export function calculateMA(prices, period) {
  if (!Array.isArray(prices) || prices.length < period || period < 1) {
    return [];
  }

  const result = [];
  let sum = 0;

  // Compute the initial window sum
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  result.push({ index: period - 1, value: sum / period });

  // Slide the window
  for (let i = period; i < prices.length; i++) {
    sum += prices[i] - prices[i - period];
    result.push({ index: i, value: sum / period });
  }

  return result;
}

/**
 * Exponential Moving Average.
 * @param {number[]} prices - array of closing prices
 * @param {number} period - EMA period
 * @returns {{ index: number, value: number }[]}
 */
export function calculateEMA(prices, period) {
  if (!Array.isArray(prices) || prices.length < period || period < 1) {
    return [];
  }

  const multiplier = 2 / (period + 1);
  const result = [];

  // Seed with SMA of the first `period` values
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
  }
  let ema = sum / period;
  result.push({ index: period - 1, value: ema });

  // Compute EMA for subsequent values
  for (let i = period; i < prices.length; i++) {
    ema = (prices[i] - ema) * multiplier + ema;
    result.push({ index: i, value: ema });
  }

  return result;
}

/**
 * MACD — Moving Average Convergence Divergence.
 * Standard parameters: fast=12, slow=26, signal=9.
 * @param {number[]} prices - array of closing prices
 * @returns {{ macd: { index: number, value: number }[], signal: { index: number, value: number }[], histogram: { index: number, value: number }[] }}
 */
export function calculateMACD(prices) {
  const fastPeriod = 12;
  const slowPeriod = 26;
  const signalPeriod = 9;

  if (!Array.isArray(prices) || prices.length < slowPeriod + signalPeriod - 1) {
    return { macd: [], signal: [], histogram: [] };
  }

  const ema12 = calculateEMA(prices, fastPeriod);
  const ema26 = calculateEMA(prices, slowPeriod);

  // MACD line = EMA12 - EMA26
  // Both EMA arrays are keyed by index, so we need to align them.
  // EMA26 starts at index 25 (slowPeriod - 1)
  const macdLine = [];
  const ema12Map = new Map(ema12.map((e) => [e.index, e.value]));

  for (const point of ema26) {
    const ema12Val = ema12Map.get(point.index);
    if (ema12Val !== undefined) {
      macdLine.push({ index: point.index, value: ema12Val - point.value });
    }
  }

  // Signal line = 9-period EMA of MACD values
  const macdValues = macdLine.map((m) => m.value);
  const signalEma = calculateEMA(macdValues, signalPeriod);

  // Map signal back to original indices
  const signal = signalEma.map((s) => ({
    index: macdLine[s.index].index,
    value: s.value,
  }));

  // Histogram = MACD - Signal
  const signalMap = new Map(signal.map((s) => [s.index, s.value]));
  const histogram = [];
  for (const m of macdLine) {
    const sig = signalMap.get(m.index);
    if (sig !== undefined) {
      histogram.push({ index: m.index, value: m.value - sig });
    }
  }

  return { macd: macdLine, signal, histogram };
}

/**
 * Relative Strength Index (RSI).
 * @param {number[]} prices - array of closing prices
 * @param {number} period - RSI period (default 14)
 * @returns {{ index: number, value: number }[]}
 */
export function calculateRSI(prices, period = 14) {
  if (!Array.isArray(prices) || prices.length < period + 1 || period < 1) {
    return [];
  }

  const result = [];

  // Calculate initial gains and losses
  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) avgGain += change;
    else avgLoss += Math.abs(change);
  }
  avgGain /= period;
  avgLoss /= period;

  // First RSI value
  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
  const rsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + rs);
  result.push({ index: period, value: rsi });

  // Subsequent RSI values using smoothed averages
  for (let i = period + 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? Math.abs(change) : 0;

    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;

    const currentRs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const currentRsi = avgLoss === 0 ? 100 : 100 - 100 / (1 + currentRs);
    result.push({ index: i, value: currentRsi });
  }

  return result;
}

/**
 * Bollinger Bands.
 * @param {number[]} prices - array of closing prices
 * @param {number} period - BB period (default 20)
 * @returns {{ upper: { index: number, value: number }[], middle: { index: number, value: number }[], lower: { index: number, value: number }[] }}
 */
export function calculateBollingerBands(prices, period = 20) {
  if (!Array.isArray(prices) || prices.length < period || period < 1) {
    return { upper: [], middle: [], lower: [] };
  }

  const middle = calculateMA(prices, period);
  const upper = [];
  const lower = [];

  for (const point of middle) {
    // Calculate standard deviation for the window ending at point.index
    const start = point.index - period + 1;
    let sumSqDiff = 0;
    for (let i = start; i <= point.index; i++) {
      const diff = prices[i] - point.value;
      sumSqDiff += diff * diff;
    }
    const stdDev = Math.sqrt(sumSqDiff / period);

    upper.push({ index: point.index, value: point.value + 2 * stdDev });
    lower.push({ index: point.index, value: point.value - 2 * stdDev });
  }

  return { upper, middle, lower };
}

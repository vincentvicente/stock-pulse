import { describe, it, expect } from 'vitest';
import {
  calculateMA,
  calculateEMA,
  calculateMACD,
  calculateRSI,
  calculateBollingerBands,
} from '../services/indicators.js';

// ---------------------------------------------------------------------------
// Helper: known price series (20 values for compact tests)
// ---------------------------------------------------------------------------
const PRICES_20 = [
  44, 44.34, 44.09, 43.61, 44.33,
  44.83, 45.10, 45.42, 45.84, 46.08,
  45.89, 46.03, 45.61, 46.28, 46.28,
  46.00, 46.03, 46.41, 46.22, 45.64,
];

// Longer series for MACD (needs at least 34 values)
const PRICES_50 = [
  22.27, 22.19, 22.08, 22.17, 22.18, 22.13, 22.23, 22.43, 22.24, 22.29,
  22.15, 22.39, 22.38, 22.61, 23.36, 24.05, 23.75, 23.83, 23.95, 23.63,
  23.82, 23.87, 23.65, 23.19, 23.10, 23.33, 22.68, 23.10, 22.40, 22.17,
  22.39, 22.38, 22.61, 23.36, 24.05, 23.75, 23.83, 23.95, 23.63, 23.82,
  23.87, 23.65, 23.19, 23.10, 23.33, 22.68, 23.10, 22.40, 22.17, 22.39,
];

describe('calculateMA', () => {
  it('returns correct SMA values for period 5', () => {
    const prices = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const result = calculateMA(prices, 5);
    expect(result).toHaveLength(6);
    // First SMA = (1+2+3+4+5)/5 = 3
    expect(result[0]).toEqual({ index: 4, value: 3 });
    // Second SMA = (2+3+4+5+6)/5 = 4
    expect(result[1]).toEqual({ index: 5, value: 4 });
    // Last SMA = (6+7+8+9+10)/5 = 8
    expect(result[5]).toEqual({ index: 9, value: 8 });
  });

  it('returns single value when prices.length === period', () => {
    const result = calculateMA([10, 20, 30], 3);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({ index: 2, value: 20 });
  });

  it('returns empty array when insufficient data', () => {
    expect(calculateMA([1, 2], 5)).toEqual([]);
  });

  it('returns empty array for empty input', () => {
    expect(calculateMA([], 5)).toEqual([]);
  });

  it('returns empty array for invalid input', () => {
    expect(calculateMA(null, 5)).toEqual([]);
    expect(calculateMA(undefined, 5)).toEqual([]);
  });

  it('returns empty array for period < 1', () => {
    expect(calculateMA([1, 2, 3], 0)).toEqual([]);
    expect(calculateMA([1, 2, 3], -1)).toEqual([]);
  });
});

describe('calculateEMA', () => {
  it('seeds with SMA and applies multiplier', () => {
    const prices = [10, 11, 12, 13, 14, 15];
    const result = calculateEMA(prices, 3);
    // Seed SMA = (10+11+12)/3 = 11
    expect(result[0]).toEqual({ index: 2, value: 11 });
    // EMA = (13 - 11) * (2/4) + 11 = 12
    expect(result[1].index).toBe(3);
    expect(result[1].value).toBeCloseTo(12, 5);
  });

  it('returns empty array when insufficient data', () => {
    expect(calculateEMA([1, 2], 5)).toEqual([]);
  });

  it('returns empty array for empty input', () => {
    expect(calculateEMA([], 5)).toEqual([]);
  });

  it('returns correct number of results', () => {
    const result = calculateEMA(PRICES_20, 10);
    // 20 prices, period 10 => 11 results (indices 9..19)
    expect(result).toHaveLength(11);
    expect(result[0].index).toBe(9);
    expect(result[10].index).toBe(19);
  });
});

describe('calculateMACD', () => {
  it('returns macd, signal, and histogram arrays', () => {
    const result = calculateMACD(PRICES_50);
    expect(result).toHaveProperty('macd');
    expect(result).toHaveProperty('signal');
    expect(result).toHaveProperty('histogram');
    // MACD line starts at index 25 (slow period - 1)
    expect(result.macd.length).toBeGreaterThan(0);
    expect(result.macd[0].index).toBe(25);
  });

  it('signal line starts 8 values after MACD line', () => {
    const result = calculateMACD(PRICES_50);
    // Signal is 9-EMA of MACD, so it starts 8 entries into the MACD array
    expect(result.signal.length).toBeGreaterThan(0);
    expect(result.signal[0].index).toBe(result.macd[8].index);
  });

  it('histogram equals MACD minus signal at each point', () => {
    const result = calculateMACD(PRICES_50);
    const signalMap = new Map(result.signal.map((s) => [s.index, s.value]));
    const macdMap = new Map(result.macd.map((m) => [m.index, m.value]));
    for (const h of result.histogram) {
      const expected = macdMap.get(h.index) - signalMap.get(h.index);
      expect(h.value).toBeCloseTo(expected, 10);
    }
  });

  it('returns empty arrays when insufficient data', () => {
    const result = calculateMACD([1, 2, 3]);
    expect(result.macd).toEqual([]);
    expect(result.signal).toEqual([]);
    expect(result.histogram).toEqual([]);
  });

  it('returns empty arrays for empty input', () => {
    const result = calculateMACD([]);
    expect(result.macd).toEqual([]);
    expect(result.signal).toEqual([]);
    expect(result.histogram).toEqual([]);
  });
});

describe('calculateRSI', () => {
  it('returns RSI values in 0-100 range', () => {
    const result = calculateRSI(PRICES_20, 14);
    expect(result.length).toBeGreaterThan(0);
    for (const point of result) {
      expect(point.value).toBeGreaterThanOrEqual(0);
      expect(point.value).toBeLessThanOrEqual(100);
    }
  });

  it('first RSI value is at index equal to period', () => {
    const result = calculateRSI(PRICES_20, 14);
    expect(result[0].index).toBe(14);
  });

  it('returns correct number of values', () => {
    const result = calculateRSI(PRICES_20, 14);
    // 20 prices, period 14 => values at indices 14..19 = 6 values
    expect(result).toHaveLength(6);
  });

  it('returns 100 when prices only go up', () => {
    const rising = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
    const result = calculateRSI(rising, 14);
    expect(result[0].value).toBe(100);
    expect(result[1].value).toBe(100);
  });

  it('returns 0 when prices only go down', () => {
    const falling = [16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    const result = calculateRSI(falling, 14);
    expect(result[0].value).toBe(0);
    expect(result[1].value).toBe(0);
  });

  it('returns empty array when insufficient data', () => {
    expect(calculateRSI([1, 2, 3], 14)).toEqual([]);
  });

  it('returns empty array for empty input', () => {
    expect(calculateRSI([])).toEqual([]);
  });

  it('uses default period of 14', () => {
    const result = calculateRSI(PRICES_20);
    expect(result[0].index).toBe(14);
  });
});

describe('calculateBollingerBands', () => {
  it('returns upper, middle, and lower bands', () => {
    const result = calculateBollingerBands(PRICES_20, 20);
    expect(result).toHaveProperty('upper');
    expect(result).toHaveProperty('middle');
    expect(result).toHaveProperty('lower');
  });

  it('middle band equals SMA', () => {
    const result = calculateBollingerBands(PRICES_20, 10);
    const sma = calculateMA(PRICES_20, 10);
    expect(result.middle).toEqual(sma);
  });

  it('upper band > middle > lower band', () => {
    const result = calculateBollingerBands(PRICES_20, 10);
    for (let i = 0; i < result.middle.length; i++) {
      expect(result.upper[i].value).toBeGreaterThan(result.middle[i].value);
      expect(result.middle[i].value).toBeGreaterThan(result.lower[i].value);
    }
  });

  it('bands are symmetric around middle (2 std devs)', () => {
    const result = calculateBollingerBands(PRICES_20, 10);
    for (let i = 0; i < result.middle.length; i++) {
      const upperDiff = result.upper[i].value - result.middle[i].value;
      const lowerDiff = result.middle[i].value - result.lower[i].value;
      expect(upperDiff).toBeCloseTo(lowerDiff, 10);
    }
  });

  it('returns empty arrays when insufficient data', () => {
    const result = calculateBollingerBands([1, 2, 3], 20);
    expect(result.upper).toEqual([]);
    expect(result.middle).toEqual([]);
    expect(result.lower).toEqual([]);
  });

  it('returns empty arrays for empty input', () => {
    const result = calculateBollingerBands([]);
    expect(result.upper).toEqual([]);
    expect(result.middle).toEqual([]);
    expect(result.lower).toEqual([]);
  });

  it('uses default period of 20', () => {
    const result = calculateBollingerBands(PRICES_20);
    // 20 prices, period 20 => 1 value at index 19
    expect(result.middle).toHaveLength(1);
    expect(result.middle[0].index).toBe(19);
  });

  it('all bands share the same indices', () => {
    const result = calculateBollingerBands(PRICES_20, 10);
    expect(result.upper.length).toBe(result.middle.length);
    expect(result.lower.length).toBe(result.middle.length);
    for (let i = 0; i < result.middle.length; i++) {
      expect(result.upper[i].index).toBe(result.middle[i].index);
      expect(result.lower[i].index).toBe(result.middle[i].index);
    }
  });
});

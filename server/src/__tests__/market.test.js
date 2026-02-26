import { describe, it, expect, vi } from 'vitest';
import { getQuote, getIndices } from '../services/market.js';

// Mock fetch for Finnhub API
vi.stubGlobal('fetch', vi.fn());

describe('Market Service', () => {
  it('getQuote returns formatted quote data', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ c: 150.25, d: 2.5, dp: 1.69, h: 151, l: 148, o: 149, pc: 147.75, t: 1700000000 }),
    });
    const quote = await getQuote('AAPL');
    expect(quote.symbol).toBe('AAPL');
    expect(quote.current).toBe(150.25);
    expect(quote.change).toBe(2.5);
    expect(quote.changePercent).toBe(1.69);
  });

  it('getIndices returns three major indices', async () => {
    fetch
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ c: 35000, d: 100, dp: 0.29 }) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ c: 14000, d: 50, dp: 0.36 }) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve({ c: 4500, d: 20, dp: 0.45 }) });
    const indices = await getIndices();
    expect(indices).toHaveLength(3);
    expect(indices.map(i => i.symbol)).toEqual(['^DJI', '^IXIC', '^GSPC']);
  });
});

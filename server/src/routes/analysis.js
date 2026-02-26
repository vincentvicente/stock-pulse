import { Router } from 'express';
import { getCandles, finnhubUrl } from '../services/market.js';
import {
  calculateMA,
  calculateMACD,
  calculateRSI,
  calculateBollingerBands,
} from '../services/indicators.js';

const router = Router();

const SYMBOL_RE = /^[A-Z0-9.\-]{1,10}$/;
const ALLOWED_INDICATORS = new Set(['MA', 'MACD', 'RSI', 'BB']);
const THREE_MONTHS_SECONDS = 90 * 24 * 60 * 60;

function validateSymbol(req, res) {
  const symbol = req.params.symbol.toUpperCase();
  if (!SYMBOL_RE.test(symbol)) {
    res.status(400).json({ error: 'Invalid symbol format' });
    return null;
  }
  return symbol;
}

// GET /api/analysis/technical/:symbol?indicators=MA,MACD,RSI,BB
router.get('/technical/:symbol', async (req, res) => {
  try {
    const symbol = validateSymbol(req, res);
    if (!symbol) return;

    const indicatorParam = req.query.indicators || 'MA,RSI';
    const indicators = indicatorParam.split(',')
      .map(s => s.trim().toUpperCase())
      .filter(s => ALLOWED_INDICATORS.has(s));

    if (indicators.length === 0) indicators.push('MA');

    const now = Math.floor(Date.now() / 1000);
    const candles = await getCandles(symbol, 'D', now - THREE_MONTHS_SECONDS, now);

    if (!candles || candles.s !== 'ok' || !candles.c || candles.c.length === 0) {
      return res.status(404).json({ error: 'No data available for this symbol' });
    }

    const closes = candles.c;
    const result = {
      symbol,
      timestamps: candles.t,
      candles: {
        o: candles.o,
        h: candles.h,
        l: candles.l,
        c: candles.c,
        v: candles.v,
        t: candles.t,
      },
      indicators: {},
    };

    if (indicators.includes('MA')) {
      result.indicators.ma20 = calculateMA(closes, 20);
      result.indicators.ma50 = calculateMA(closes, 50);
    }
    if (indicators.includes('MACD')) {
      result.indicators.macd = calculateMACD(closes);
    }
    if (indicators.includes('RSI')) {
      result.indicators.rsi = calculateRSI(closes, 14);
    }
    if (indicators.includes('BB')) {
      result.indicators.bollingerBands = calculateBollingerBands(closes, 20);
    }

    res.json(result);
  } catch (err) {
    console.error('Failed to compute technical indicators:', err);
    res.status(500).json({ error: 'Failed to compute technical indicators' });
  }
});

// GET /api/analysis/fundamental/:symbol
router.get('/fundamental/:symbol', async (req, res) => {
  try {
    const symbol = validateSymbol(req, res);
    if (!symbol) return;
    const url = finnhubUrl('/stock/metric', { symbol, metric: 'all' });
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ error: 'Upstream API error' });
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('Failed to fetch fundamental data:', err);
    res.status(500).json({ error: 'Failed to fetch fundamental data' });
  }
});

// GET /api/analysis/peers/:symbol
router.get('/peers/:symbol', async (req, res) => {
  try {
    const symbol = validateSymbol(req, res);
    if (!symbol) return;
    const url = finnhubUrl('/stock/peers', { symbol });
    const response = await fetch(url);
    if (!response.ok) {
      return res.status(502).json({ error: 'Upstream API error' });
    }
    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('Failed to fetch peer data:', err);
    res.status(500).json({ error: 'Failed to fetch peer data' });
  }
});

export default router;

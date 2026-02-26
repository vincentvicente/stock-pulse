import { Router } from 'express';
import { getQuote, getIndices, getCompanyProfile, getCandles } from '../services/market.js';

const router = Router();

router.get('/indices', async (req, res) => {
  try {
    const indices = await getIndices();
    res.json(indices);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch indices' });
  }
});

router.get('/quote/:symbol', async (req, res) => {
  try {
    const quote = await getQuote(req.params.symbol.toUpperCase());
    res.json(quote);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch quote' });
  }
});

router.get('/profile/:symbol', async (req, res) => {
  try {
    const profile = await getCompanyProfile(req.params.symbol.toUpperCase());
    res.json(profile);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

router.get('/history/:symbol', async (req, res) => {
  try {
    const { range = '1M' } = req.query;
    const now = Math.floor(Date.now() / 1000);
    const rangeMap = {
      '1D': { resolution: '5', seconds: 86400 },
      '1W': { resolution: '15', seconds: 604800 },
      '1M': { resolution: '60', seconds: 2592000 },
      '3M': { resolution: 'D', seconds: 7776000 },
      '1Y': { resolution: 'D', seconds: 31536000 },
      '5Y': { resolution: 'W', seconds: 157680000 },
    };
    const config = rangeMap[range] || rangeMap['1M'];
    const candles = await getCandles(req.params.symbol.toUpperCase(), config.resolution, now - config.seconds, now);
    res.json(candles);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

export default router;

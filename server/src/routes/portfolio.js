import { Router } from 'express';
import prisma from '../lib/db.js';
import { authenticate } from '../middleware/auth.js';
import { executeTrade, resetAccount } from '../services/trading.js';
import { createSnapshot, getPerformanceData } from '../services/performance.js';

const router = Router();
router.use(authenticate);

const SYMBOL_RE = /^[A-Z0-9.\-]{1,10}$/;
const VALID_ORDER_TYPES = new Set(['market', 'limit']);

/**
 * Helper: fetch account and verify ownership. Returns null and sends error if invalid.
 */
async function requireAccount(req, res, includeHoldings = false) {
  const account = await prisma.virtualAccount.findUnique({
    where: { id: req.params.id },
    ...(includeHoldings && { include: { holdings: true } }),
  });
  if (!account) {
    res.status(404).json({ error: 'Account not found' });
    return null;
  }
  if (account.userId !== req.userId) {
    res.status(403).json({ error: 'Access denied' });
    return null;
  }
  return account;
}

/**
 * POST /accounts — Create a new virtual account
 */
router.post('/accounts', async (req, res) => {
  const { name } = req.body;
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Account name is required' });
  }

  const account = await prisma.virtualAccount.create({
    data: { userId: req.userId, name: name.trim() },
  });
  res.status(201).json(account);
});

/**
 * GET /accounts — List all accounts for the authenticated user
 */
router.get('/accounts', async (req, res) => {
  const accounts = await prisma.virtualAccount.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: 'desc' },
  });
  res.json(accounts);
});

/**
 * GET /accounts/:id — Get account overview with holdings
 */
router.get('/accounts/:id', async (req, res) => {
  const account = await requireAccount(req, res, true);
  if (!account) return;
  res.json(account);
});

/**
 * POST /accounts/:id/trade — Execute a trade
 */
router.post('/accounts/:id/trade', async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;

  const { symbol, direction, quantity, price, orderType } = req.body;

  // Validate inputs
  if (!symbol || typeof symbol !== 'string' || !SYMBOL_RE.test(symbol)) {
    return res.status(400).json({ error: 'Invalid symbol format' });
  }
  if (direction !== 'buy' && direction !== 'sell') {
    return res.status(400).json({ error: 'Direction must be buy or sell' });
  }
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 1_000_000 || !Number.isInteger(quantity)) {
    return res.status(400).json({ error: 'Quantity must be a positive integer up to 1,000,000' });
  }
  if (!Number.isFinite(price) || price <= 0 || price > 1_000_000) {
    return res.status(400).json({ error: 'Price must be a positive number up to 1,000,000' });
  }

  const safeOrderType = VALID_ORDER_TYPES.has(orderType) ? orderType : 'market';

  try {
    const order = await executeTrade(
      req.params.id,
      symbol,
      direction,
      quantity,
      price,
      safeOrderType,
    );
    res.json(order);
  } catch (err) {
    if (err.message === 'Insufficient cash' || err.message === 'Insufficient shares') {
      return res.status(400).json({ error: err.message });
    }
    throw err;
  }
});

/**
 * GET /accounts/:id/orders — Get trade history
 */
router.get('/accounts/:id/orders', async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;

  const limit = Math.min(parseInt(req.query.limit) || 50, 200);
  const offset = Math.max(parseInt(req.query.offset) || 0, 0);

  const orders = await prisma.tradeOrder.findMany({
    where: { accountId: req.params.id },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
  });

  res.json(orders);
});

/**
 * POST /accounts/:id/reset — Reset account to initial state
 */
router.post('/accounts/:id/reset', async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;

  const updated = await resetAccount(req.params.id);
  res.json(updated);
});

/**
 * POST /accounts/:id/snapshot — Create a portfolio snapshot on demand
 */
router.post('/accounts/:id/snapshot', async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;

  try {
    const snapshot = await createSnapshot(req.params.id);
    res.status(201).json(snapshot);
  } catch (err) {
    throw err;
  }
});

/**
 * GET /accounts/:id/performance — Get performance analytics data
 */
router.get('/accounts/:id/performance', async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;

  const range = req.query.range || '1M';
  const data = await getPerformanceData(req.params.id, range);
  res.json(data);
});

/**
 * DELETE /accounts/:id — Delete an account
 */
router.delete('/accounts/:id', async (req, res) => {
  const account = await requireAccount(req, res);
  if (!account) return;

  await prisma.virtualAccount.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

export default router;

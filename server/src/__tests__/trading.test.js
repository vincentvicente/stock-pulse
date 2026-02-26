import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';
import prisma from '../lib/db.js';
import { ensureDefaultUser, DEFAULT_USER_ID } from '../middleware/auth.js';

describe('Portfolio & Trading API', () => {
  let accountId;

  beforeAll(async () => {
    // Ensure the default user exists (auth is disabled, middleware injects default user)
    await ensureDefaultUser();
  });

  afterAll(async () => {
    // Clean up accounts for the default user (but keep the user itself)
    await prisma.virtualAccount.deleteMany({ where: { userId: DEFAULT_USER_ID } });
    await prisma.$disconnect();
  });

  describe('POST /api/portfolio/accounts', () => {
    it('creates a virtual account with default $100,000', async () => {
      const res = await request(app)
        .post('/api/portfolio/accounts')
        .send({ name: 'My Paper Trading' });

      expect(res.status).toBe(201);
      expect(res.body.name).toBe('My Paper Trading');
      expect(res.body.initialCapital).toBe(100000);
      expect(res.body.currentCash).toBe(100000);
      expect(res.body.resetCount).toBe(0);
      accountId = res.body.id;
    });

    it('rejects creating account without name', async () => {
      const res = await request(app)
        .post('/api/portfolio/accounts')
        .send({});

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/portfolio/accounts', () => {
    it('lists user accounts', async () => {
      const res = await request(app)
        .get('/api/portfolio/accounts');

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
      expect(res.body[0].id).toBe(accountId);
    });
  });

  describe('POST /api/portfolio/accounts/:id/trade — BUY', () => {
    it('buys shares and reduces cash', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'buy', quantity: 10, price: 150 });

      expect(res.status).toBe(200);
      expect(res.body.symbol).toBe('AAPL');
      expect(res.body.direction).toBe('buy');
      expect(res.body.quantity).toBe(10);
      expect(res.body.price).toBe(150);
      expect(res.body.status).toBe('filled');
      expect(res.body.filledAt).toBeDefined();
    });

    it('account cash is reduced after buy', async () => {
      const res = await request(app)
        .get(`/api/portfolio/accounts/${accountId}`);

      expect(res.status).toBe(200);
      // 100000 - (10 * 150) = 98500
      expect(res.body.currentCash).toBe(98500);
      expect(res.body.holdings.length).toBe(1);
      expect(res.body.holdings[0].symbol).toBe('AAPL');
      expect(res.body.holdings[0].quantity).toBe(10);
      expect(res.body.holdings[0].avgCost).toBe(150);
    });

    it('buys more of the same symbol and recalculates avgCost', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'buy', quantity: 10, price: 200 });

      expect(res.status).toBe(200);

      // Check holding: avgCost = (10*150 + 10*200) / 20 = 3500/20 = 175
      const overview = await request(app)
        .get(`/api/portfolio/accounts/${accountId}`);

      const holding = overview.body.holdings.find((h) => h.symbol === 'AAPL');
      expect(holding.quantity).toBe(20);
      expect(holding.avgCost).toBe(175);
      // Cash: 98500 - (10 * 200) = 96500
      expect(overview.body.currentCash).toBe(96500);
    });

    it('rejects buy with insufficient cash', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'TSLA', direction: 'buy', quantity: 1000, price: 1000 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Insufficient cash');
    });
  });

  describe('POST /api/portfolio/accounts/:id/trade — SELL', () => {
    it('sells partial shares and increases cash', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'sell', quantity: 5, price: 180 });

      expect(res.status).toBe(200);
      expect(res.body.direction).toBe('sell');
      expect(res.body.status).toBe('filled');

      // Check: 15 shares remaining, cash = 96500 + (5 * 180) = 97400
      const overview = await request(app)
        .get(`/api/portfolio/accounts/${accountId}`);

      const holding = overview.body.holdings.find((h) => h.symbol === 'AAPL');
      expect(holding.quantity).toBe(15);
      expect(overview.body.currentCash).toBe(97400);
    });

    it('sells all remaining shares and holding is deleted', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'sell', quantity: 15, price: 190 });

      expect(res.status).toBe(200);

      // Cash = 97400 + (15 * 190) = 100250
      const overview = await request(app)
        .get(`/api/portfolio/accounts/${accountId}`);

      expect(overview.body.holdings.length).toBe(0);
      expect(overview.body.currentCash).toBe(100250);
    });

    it('rejects sell with insufficient shares', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'sell', quantity: 10, price: 150 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Insufficient shares');
    });
  });

  describe('Input validation', () => {
    it('rejects invalid symbol format', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'invalid!', direction: 'buy', quantity: 1, price: 100 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Invalid symbol format');
    });

    it('rejects invalid direction', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'hold', quantity: 1, price: 100 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Direction must be buy or sell');
    });

    it('rejects zero quantity', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'buy', quantity: 0, price: 100 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Quantity must be a positive integer up to 1,000,000');
    });

    it('rejects negative price', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'AAPL', direction: 'buy', quantity: 1, price: -50 });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Price must be a positive number up to 1,000,000');
    });
  });

  describe('GET /api/portfolio/accounts/:id — overview', () => {
    it('returns account with holdings array', async () => {
      // Buy something first so we have a holding
      await request(app)
        .post(`/api/portfolio/accounts/${accountId}/trade`)
        .send({ symbol: 'GOOGL', direction: 'buy', quantity: 5, price: 140 });

      const res = await request(app)
        .get(`/api/portfolio/accounts/${accountId}`);

      expect(res.status).toBe(200);
      expect(res.body.id).toBe(accountId);
      expect(res.body.name).toBe('My Paper Trading');
      expect(res.body.holdings).toBeDefined();
      expect(Array.isArray(res.body.holdings)).toBe(true);
      expect(res.body.holdings.length).toBe(1);
      expect(res.body.holdings[0].symbol).toBe('GOOGL');
    });

    it('returns 404 for non-existent account', async () => {
      const res = await request(app)
        .get('/api/portfolio/accounts/00000000-0000-0000-0000-000000000000');

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/portfolio/accounts/:id/orders — trade history', () => {
    it('returns list of orders', async () => {
      const res = await request(app)
        .get(`/api/portfolio/accounts/${accountId}/orders`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      // We've placed several orders by now
      expect(res.body.length).toBeGreaterThanOrEqual(4);
      // Orders should be newest first
      const dates = res.body.map((o) => new Date(o.createdAt).getTime());
      for (let i = 1; i < dates.length; i++) {
        expect(dates[i - 1]).toBeGreaterThanOrEqual(dates[i]);
      }
    });

    it('supports limit and offset query params', async () => {
      const res = await request(app)
        .get(`/api/portfolio/accounts/${accountId}/orders?limit=2&offset=0`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBeLessThanOrEqual(2);
    });
  });

  describe('POST /api/portfolio/accounts/:id/reset', () => {
    it('resets account to initial state', async () => {
      const res = await request(app)
        .post(`/api/portfolio/accounts/${accountId}/reset`);

      expect(res.status).toBe(200);
      expect(res.body.currentCash).toBe(100000);
      expect(res.body.resetCount).toBe(1);

      // Verify holdings are cleared
      const overview = await request(app)
        .get(`/api/portfolio/accounts/${accountId}`);

      expect(overview.body.holdings.length).toBe(0);

      // Verify orders are cleared
      const orders = await request(app)
        .get(`/api/portfolio/accounts/${accountId}/orders`);

      expect(orders.body.length).toBe(0);
    });
  });

  describe('DELETE /api/portfolio/accounts/:id', () => {
    it('deletes the account', async () => {
      const res = await request(app)
        .delete(`/api/portfolio/accounts/${accountId}`);

      expect(res.status).toBe(204);

      // Verify it's gone
      const check = await request(app)
        .get(`/api/portfolio/accounts/${accountId}`);

      expect(check.status).toBe(404);
    });
  });

  describe('No authentication required', () => {
    it('allows requests without token', async () => {
      const res = await request(app).get('/api/portfolio/accounts');
      expect(res.status).toBe(200);
    });
  });
});

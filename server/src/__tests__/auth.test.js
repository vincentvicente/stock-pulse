import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';
import prisma from '../lib/db.js';
import { ensureDefaultUser } from '../middleware/auth.js';

describe('Auth API (no-auth mode)', () => {
  beforeAll(async () => {
    await ensureDefaultUser();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('returns the default user with a dummy token', async () => {
      const res = await request(app).post('/api/auth/register').send({
        email: 'ignored@example.com',
        password: 'ignored',
        displayName: 'Ignored',
      });
      expect(res.status).toBe(201);
      expect(res.body.token).toBe('no-auth');
      expect(res.body.user.displayName).toBe('Default User');
    });
  });

  describe('POST /api/auth/login', () => {
    it('returns the default user with a dummy token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'ignored@example.com',
        password: 'ignored',
      });
      expect(res.status).toBe(200);
      expect(res.body.token).toBe('no-auth');
      expect(res.body.user.displayName).toBe('Default User');
    });
  });

  describe('GET /api/auth/me', () => {
    it('returns the default user without requiring a token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.status).toBe(200);
      expect(res.body.displayName).toBe('Default User');
      expect(res.body.email).toBe('default@stockpulse.local');
    });
  });
});

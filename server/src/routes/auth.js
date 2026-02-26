import { Router } from 'express';
import prisma from '../lib/db.js';
import { DEFAULT_USER_ID, ensureDefaultUser } from '../middleware/auth.js';

const router = Router();

/**
 * Auth routes are kept for API compatibility but no longer enforce credentials.
 * Register and login both return the default user with a dummy token.
 */

router.post('/register', async (_req, res) => {
  await ensureDefaultUser();
  const user = await prisma.user.findUnique({ where: { id: DEFAULT_USER_ID } });
  res.status(201).json({ token: 'no-auth', user: { id: user.id, email: user.email, displayName: user.displayName } });
});

router.post('/login', async (_req, res) => {
  await ensureDefaultUser();
  const user = await prisma.user.findUnique({ where: { id: DEFAULT_USER_ID } });
  res.json({ token: 'no-auth', user: { id: user.id, email: user.email, displayName: user.displayName } });
});

router.get('/me', async (_req, res) => {
  await ensureDefaultUser();
  const user = await prisma.user.findUnique({ where: { id: DEFAULT_USER_ID } });
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ id: user.id, email: user.email, displayName: user.displayName, languagePref: user.languagePref });
});

export default router;

import { Router } from 'express';
import prisma from '../lib/db.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
router.use(authenticate);

router.get('/groups', async (req, res) => {
  const groups = await prisma.watchlistGroup.findMany({
    where: { userId: req.userId },
    include: { items: { orderBy: { sortOrder: 'asc' } } },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(groups);
});

router.post('/groups', async (req, res) => {
  const { name } = req.body;
  const group = await prisma.watchlistGroup.create({
    data: { userId: req.userId, name },
  });
  res.status(201).json(group);
});

router.delete('/groups/:id', async (req, res) => {
  await prisma.watchlistGroup.delete({ where: { id: req.params.id } });
  res.status(204).end();
});

router.post('/groups/:id/symbols', async (req, res) => {
  const { symbol } = req.body;
  const item = await prisma.watchlistItem.create({
    data: { groupId: req.params.id, symbol: symbol.toUpperCase() },
  });
  res.status(201).json(item);
});

router.delete('/groups/:id/symbols/:symbol', async (req, res) => {
  await prisma.watchlistItem.deleteMany({
    where: { groupId: req.params.id, symbol: req.params.symbol.toUpperCase() },
  });
  res.status(204).end();
});

export default router;

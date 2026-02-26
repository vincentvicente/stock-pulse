import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import authRoutes from './routes/auth.js';
import marketRoutes from './routes/market.js';
import watchlistRoutes from './routes/watchlist.js';
import analysisRoutes from './routes/analysis.js';
import portfolioRoutes from './routes/portfolio.js';
import { setupMarketWebSocket } from './ws/marketWs.js';
import { ensureDefaultUser } from './middleware/auth.js';

dotenv.config();

const app = express();
const server = createServer(app);

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/watchlist', watchlistRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/portfolio', portfolioRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Global error handler — prevents leaking internal details to clients
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3001;
  ensureDefaultUser()
    .then(() => {
      server.listen(PORT, () => {
        console.log(`StockPulse server running on port ${PORT}`);
      });
      setupMarketWebSocket(server);
    })
    .catch((err) => {
      console.error('Failed to seed default user:', err);
      process.exit(1);
    });
}

export { app, server };

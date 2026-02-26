# StockPulse (美股脉搏)

A bilingual (Chinese/English) US stock market dashboard built for beginners to learn stock market fundamentals through interactive tools, real-time data, and virtual trading.

## Features

### Market Dashboard
- Real-time US market indices (S&P 500, Dow Jones, NASDAQ)
- Market status indicator (pre-market, open, after-hours, closed)
- Custom watchlist with real-time WebSocket price updates

### Learning Center
- Bilingual glossary with 50+ stock market terms
- Interactive knowledge cards (click any highlighted term)
- Structured learning paths: Beginner, Intermediate, Practical
- Chapter-by-chapter progress tracking with quizzes

### Technical & Fundamental Analysis
- Interactive candlestick charts (1D to 5Y) via TradingView lightweight-charts
- Technical indicators: MA (20/50), MACD, RSI, Bollinger Bands
- Fundamental metrics: P/E, P/B, EPS, ROE, Dividend Yield
- Peer comparison table
- Smart signals: automated RSI, MA trend, and MACD analysis

### Virtual Portfolio
- Paper trading with $100,000 virtual capital
- Market and limit order types
- Real-time portfolio overview: total assets, cash, holdings, P&L
- Trade history with full audit trail
- Performance analytics: total return, annualized return, max drawdown, Sharpe ratio
- Portfolio vs S&P 500 benchmark chart
- Account reset capability

### UI/UX
- Full bilingual support (Chinese/English) with language switcher
- Dark theme (gray-950 background)
- Responsive design with mobile hamburger menu
- Error boundaries for graceful failure handling

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite 7, TailwindCSS 4 |
| Charts | lightweight-charts 5.1 (TradingView) |
| State | Zustand, React Query |
| i18n | i18next, react-i18next |
| Backend | Express 5, Node.js (ES modules) |
| Database | PostgreSQL, Prisma 7 |
| Auth | JWT (bcryptjs) |
| Market Data | Finnhub API (REST + WebSocket) |
| Testing | Vitest |

## Prerequisites

- Node.js 22+
- PostgreSQL 15+
- [Finnhub API key](https://finnhub.io/) (free tier works)

## Setup

### 1. Clone and install

```bash
cd stock-dashboard

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure environment

Create `server/.env`:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/stockpulse"
JWT_SECRET="your-secret-key"
FINNHUB_API_KEY="your-finnhub-api-key"
PORT=3001
```

### 3. Set up database

```bash
cd server
npx prisma migrate dev
npx prisma generate
```

### 4. Run development servers

```bash
# Terminal 1: Start backend
cd server && npm run dev

# Terminal 2: Start frontend
cd client && npm run dev
```

The client runs on `http://localhost:5173` and proxies API requests to `http://localhost:3001`.

## Project Structure

```
stock-dashboard/
├── client/                          # React frontend
│   └── src/
│       ├── components/              # Shared components
│       │   ├── ErrorBoundary.tsx     # Error boundary wrapper
│       │   ├── KnowledgeCard.tsx     # Glossary popup card
│       │   ├── LanguageSwitcher.tsx  # EN/中文 toggle
│       │   └── TermLink.tsx         # Clickable glossary term
│       ├── data/                    # Static data
│       │   ├── glossary.ts          # 50+ bilingual terms
│       │   └── learningPaths.ts     # Learning curriculum
│       ├── i18n/                    # Translations
│       │   ├── en.json
│       │   └── zh.json
│       ├── pages/
│       │   ├── Dashboard/           # Market overview + watchlist
│       │   ├── Learning/            # Glossary, paths, quizzes
│       │   ├── Analysis/            # Technical + fundamental
│       │   ├── Portfolio/           # Virtual trading
│       │   └── StockDetail/         # Individual stock view
│       ├── services/api.ts          # API client (axios)
│       ├── stores/marketStore.ts    # Zustand store
│       └── hooks/                   # Custom hooks
├── server/                          # Express backend
│   ├── prisma/schema.prisma         # Database schema
│   └── src/
│       ├── routes/                  # API endpoints
│       │   ├── auth.js              # Register, login
│       │   ├── market.js            # Quotes, candles, profiles
│       │   ├── watchlist.js         # CRUD watchlist groups
│       │   ├── learning.js          # Progress tracking
│       │   ├── analysis.js          # Indicator calculations
│       │   └── portfolio.js         # Trading, snapshots
│       ├── services/                # Business logic
│       │   ├── market.js            # Finnhub API wrapper
│       │   ├── indicators.js        # MA, RSI, MACD, BB
│       │   ├── trading.js           # Trade execution engine
│       │   └── performance.js       # Portfolio analytics
│       ├── middleware/auth.js        # JWT authentication
│       ├── ws/marketWs.js           # WebSocket relay
│       └── __tests__/               # 62 integration tests
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Login |
| GET | /api/market/indices | Major indices |
| GET | /api/market/quote/:symbol | Stock quote |
| GET | /api/market/candles/:symbol | Historical candles |
| GET | /api/market/profile/:symbol | Company profile |
| GET | /api/market/metrics/:symbol | Financial metrics |
| GET | /api/market/peers/:symbol | Peer symbols |
| GET | /api/analysis/:symbol | Technical indicators |
| GET | /api/watchlist/groups | User watchlists |
| POST | /api/portfolio/accounts | Create trading account |
| POST | /api/portfolio/accounts/:id/trade | Execute trade |
| GET | /api/portfolio/accounts/:id/performance | Performance data |

## Testing

```bash
cd server && npx vitest run
```

62 tests across 5 test suites covering auth, market API, indicators, health, and trading.

## License

MIT

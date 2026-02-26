const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY;

export function finnhubUrl(path, params = {}) {
  const url = new URL(`${FINNHUB_BASE}${path}`);
  url.searchParams.set('token', API_KEY);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  return url.toString();
}

export async function getQuote(symbol) {
  const res = await fetch(finnhubUrl('/quote', { symbol }));
  const data = await res.json();
  return {
    symbol,
    current: data.c,
    change: data.d,
    changePercent: data.dp,
    high: data.h,
    low: data.l,
    open: data.o,
    previousClose: data.pc,
    timestamp: data.t,
  };
}

export async function getIndices() {
  const symbols = [
    { symbol: 'DIA', name: 'Dow Jones (DIA)', nameZh: '\u9053\u743c\u65af\u6307\u6570 (DIA)' },
    { symbol: 'QQQ', name: 'NASDAQ 100 (QQQ)', nameZh: '\u7eb3\u6307100 (QQQ)' },
    { symbol: 'SPY', name: 'S&P 500 (SPY)', nameZh: '\u6807\u666e500 (SPY)' },
  ];
  const results = await Promise.all(
    symbols.map(async (idx) => {
      const quote = await getQuote(idx.symbol);
      return { ...idx, ...quote };
    })
  );
  return results;
}

export async function getCompanyProfile(symbol) {
  const res = await fetch(finnhubUrl('/stock/profile2', { symbol }));
  return res.json();
}

export async function getCandles(symbol, resolution, from, to) {
  // Try Finnhub first
  try {
    const res = await fetch(finnhubUrl('/stock/candle', { symbol, resolution, from, to }));
    const data = await res.json();
    if (data && data.s === 'ok' && data.c && data.c.length > 0) {
      return data;
    }
  } catch {
    // Finnhub failed, fall through to Yahoo
  }

  // Fallback: Yahoo Finance chart API (free, no key needed)
  try {
    const range = to - from;
    let yahooRange = '3mo';
    let yahooInterval = '1d';
    if (range <= 86400) { yahooRange = '1d'; yahooInterval = '5m'; }
    else if (range <= 604800) { yahooRange = '5d'; yahooInterval = '15m'; }
    else if (range <= 2592000) { yahooRange = '1mo'; yahooInterval = '1d'; }
    else if (range <= 7776000) { yahooRange = '3mo'; yahooInterval = '1d'; }
    else if (range <= 31536000) { yahooRange = '1y'; yahooInterval = '1d'; }
    else { yahooRange = '5y'; yahooInterval = '1wk'; }

    const yahooUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=${yahooRange}&interval=${yahooInterval}`;
    const res = await fetch(yahooUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
    });
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    if (!result || !result.timestamp) {
      return { s: 'no_data' };
    }
    const quotes = result.indicators?.quote?.[0];
    if (!quotes) {
      return { s: 'no_data' };
    }
    // Filter out null entries
    const t = [], o = [], h = [], l = [], c = [], v = [];
    for (let i = 0; i < result.timestamp.length; i++) {
      if (quotes.close[i] != null) {
        t.push(result.timestamp[i]);
        o.push(quotes.open[i]);
        h.push(quotes.high[i]);
        l.push(quotes.low[i]);
        c.push(quotes.close[i]);
        v.push(quotes.volume[i]);
      }
    }
    return { s: 'ok', t, o, h, l, c, v };
  } catch {
    return { s: 'no_data' };
  }
}

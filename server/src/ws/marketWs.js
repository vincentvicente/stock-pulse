import { WebSocketServer, WebSocket } from 'ws';

export function setupMarketWebSocket(server) {
  const wss = new WebSocketServer({ server, path: '/ws/market' });
  let finnhubWs = null;
  const subscriptions = new Map(); // symbol -> Set<client>

  function connectFinnhub() {
    finnhubWs = new WebSocket(`wss://ws.finnhub.io?token=${process.env.FINNHUB_API_KEY}`);

    finnhubWs.on('open', () => {
      console.log('Connected to Finnhub WebSocket');
      for (const symbol of subscriptions.keys()) {
        finnhubWs.send(JSON.stringify({ type: 'subscribe', symbol }));
      }
    });

    finnhubWs.on('message', (raw) => {
      const data = JSON.parse(raw);
      if (data.type === 'trade' && data.data) {
        for (const trade of data.data) {
          const clients = subscriptions.get(trade.s);
          if (clients) {
            const msg = JSON.stringify({
              type: 'price',
              symbol: trade.s,
              price: trade.p,
              volume: trade.v,
              timestamp: trade.t,
            });
            for (const client of clients) {
              if (client.readyState === WebSocket.OPEN) {
                client.send(msg);
              }
            }
          }
        }
      }
    });

    finnhubWs.on('close', () => {
      console.log('Finnhub WebSocket closed, reconnecting in 5s...');
      setTimeout(connectFinnhub, 5000);
    });

    finnhubWs.on('error', (err) => {
      console.error('Finnhub WebSocket error:', err.message);
    });
  }

  connectFinnhub();

  wss.on('connection', (client) => {
    client.on('message', (raw) => {
      try {
        const msg = JSON.parse(raw);
        if (msg.action === 'subscribe' && msg.symbol) {
          const symbol = msg.symbol.toUpperCase();
          if (!subscriptions.has(symbol)) {
            subscriptions.set(symbol, new Set());
            if (finnhubWs?.readyState === WebSocket.OPEN) {
              finnhubWs.send(JSON.stringify({ type: 'subscribe', symbol }));
            }
          }
          subscriptions.get(symbol).add(client);
        }
        if (msg.action === 'unsubscribe' && msg.symbol) {
          const symbol = msg.symbol.toUpperCase();
          subscriptions.get(symbol)?.delete(client);
          if (subscriptions.get(symbol)?.size === 0) {
            subscriptions.delete(symbol);
            if (finnhubWs?.readyState === WebSocket.OPEN) {
              finnhubWs.send(JSON.stringify({ type: 'unsubscribe', symbol }));
            }
          }
        }
      } catch { /* ignore malformed messages */ }
    });

    client.on('close', () => {
      for (const [symbol, clients] of subscriptions) {
        clients.delete(client);
        if (clients.size === 0) {
          subscriptions.delete(symbol);
          if (finnhubWs?.readyState === WebSocket.OPEN) {
            finnhubWs.send(JSON.stringify({ type: 'unsubscribe', symbol }));
          }
        }
      }
    });
  });

  return wss;
}

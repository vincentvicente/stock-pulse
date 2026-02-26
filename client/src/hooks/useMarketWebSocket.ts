import { useEffect, useRef, useCallback } from 'react';
import { useMarketStore } from '../stores/marketStore';

export function useMarketWebSocket(symbols: string[]) {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(true);
  const updatePrice = useMarketStore((s) => s.updatePrice);

  const connect = useCallback(() => {
    if (!mountedRef.current) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/market`);

    ws.onopen = () => {
      symbols.forEach((symbol) => {
        ws.send(JSON.stringify({ action: 'subscribe', symbol }));
      });
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.type === 'price') {
        updatePrice(data.symbol, data.price, data.volume);
      }
    };

    ws.onclose = () => {
      if (mountedRef.current) {
        reconnectTimerRef.current = setTimeout(connect, 3000);
      }
    };

    wsRef.current = ws;
  }, [symbols, updatePrice]);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      wsRef.current?.close();
    };
  }, [connect]);
}

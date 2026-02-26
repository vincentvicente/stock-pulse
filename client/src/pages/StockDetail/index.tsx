import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { marketApi } from '../../services/api';
import { useMarketStore } from '../../stores/marketStore';
import { useMarketWebSocket } from '../../hooks/useMarketWebSocket';
import CandlestickChart from './CandlestickChart';
import CompanyInfo from './CompanyInfo';
import type { QuoteData } from './CompanyInfo';

export default function StockDetail() {
  const { symbol = '' } = useParams<{ symbol: string }>();
  const upperSymbol = symbol.toUpperCase();
  const { t } = useTranslation();

  const [quote, setQuote] = useState<QuoteData | null>(null);
  const [loading, setLoading] = useState(true);

  // Subscribe to real-time price updates via WebSocket
  const symbols = useMemo(() => [upperSymbol], [upperSymbol]);
  useMarketWebSocket(symbols);

  const wsPrice = useMarketStore((s) => s.prices[upperSymbol]);

  // Fetch initial quote data via REST
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    marketApi.getQuote(upperSymbol)
      .then((data: QuoteData) => { if (!cancelled) setQuote(data); })
      .catch(() => { if (!cancelled) setQuote(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [upperSymbol]);

  // Determine displayed price: prefer WebSocket real-time, fall back to REST
  const displayPrice = wsPrice?.price ?? quote?.current ?? 0;
  const prevClose = quote?.previousClose ?? 0;
  const displayChange = wsPrice?.price && prevClose
    ? displayPrice - prevClose
    : (quote?.change ?? 0);
  const displayChangePercent = wsPrice?.price && prevClose
    ? ((displayPrice - prevClose) / prevClose) * 100
    : (quote?.changePercent ?? 0);
  const isPositive = displayChange >= 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="text-gray-400 text-lg">{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* Breadcrumb */}
      <div className="mb-4 text-sm text-gray-400">
        <Link to="/" className="hover:text-white transition-colors">
          {t('nav.dashboard')}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-white">{upperSymbol}</span>
      </div>

      {/* Price Header */}
      <div className="mb-6">
        <div className="flex items-baseline gap-3">
          <h1 className="text-3xl font-bold">{upperSymbol}</h1>
          {quote && (
            <span className="text-gray-400 text-lg">{quote.symbol}</span>
          )}
        </div>
        <div className="flex items-baseline gap-4 mt-2">
          <span className="text-4xl font-bold">
            ${displayPrice.toFixed(2)}
          </span>
          <span className={`text-lg font-semibold ${isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
            {isPositive ? '+' : ''}{displayChange.toFixed(2)} ({isPositive ? '+' : ''}{displayChangePercent.toFixed(2)}%)
          </span>
        </div>
      </div>

      {/* Candlestick Chart */}
      <div className="mb-6">
        <CandlestickChart symbol={upperSymbol} />
      </div>

      {/* Company Info + Key Metrics */}
      <CompanyInfo
        symbol={upperSymbol}
        quote={quote}
        wsVolume={wsPrice?.volume}
      />
    </div>
  );
}

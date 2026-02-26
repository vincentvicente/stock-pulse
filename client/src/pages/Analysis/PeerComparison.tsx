import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { analysisApi, marketApi } from '../../services/api';

interface PeerComparisonProps {
  symbol: string;
}

interface PeerQuote {
  symbol: string;
  current: number | null;
  changePercent: number | null;
}

export default function PeerComparison({ symbol }: PeerComparisonProps) {
  const { t } = useTranslation();
  const [peers, setPeers] = useState<PeerQuote[]>([]);
  const [mainQuote, setMainQuote] = useState<PeerQuote | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(false);
      try {
        const [peerSymbols, quote] = await Promise.all([
          analysisApi.getPeers(symbol),
          marketApi.getQuote(symbol),
        ]);
        if (cancelled) return;

        setMainQuote({
          symbol,
          current: quote.current ?? null,
          changePercent: quote.changePercent ?? null,
        });

        // Filter out the main symbol from peers and limit to 5
        const filteredPeers: string[] = [...new Set(peerSymbols as string[])]
          .filter((s: string) => s !== symbol)
          .slice(0, 5);

        // Fetch quotes for each peer
        const peerQuotes = await Promise.allSettled(
          filteredPeers.map(async (peerSym: string) => {
            const pq = await marketApi.getQuote(peerSym);
            return {
              symbol: peerSym,
              current: pq.current ?? null,
              changePercent: pq.changePercent ?? null,
            } as PeerQuote;
          })
        );
        if (cancelled) return;

        const resolved = peerQuotes
          .filter((r): r is PromiseFulfilledResult<PeerQuote> => r.status === 'fulfilled')
          .map((r) => r.value);

        setPeers(resolved);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [symbol]);

  if (loading) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-gray-400">
        {t('common.loading')}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-red-400">
        {t('common.error')}
      </div>
    );
  }

  const allRows = mainQuote ? [mainQuote, ...peers] : peers;
  if (allRows.length === 0) return null;

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <h2 className="text-lg font-semibold mb-4">{t('analysis.peerComparison')}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700 text-gray-400">
              <th className="text-left py-2 px-3">{t('analysis.symbol')}</th>
              <th className="text-right py-2 px-3">{t('analysis.price')}</th>
              <th className="text-right py-2 px-3">{t('analysis.changePercent')}</th>
            </tr>
          </thead>
          <tbody>
            {allRows.map((row) => {
              const isMain = row.symbol === symbol;
              const changeColor = (row.changePercent ?? 0) >= 0 ? 'text-green-400' : 'text-red-400';
              return (
                <tr
                  key={row.symbol}
                  className={`border-b border-gray-800 ${
                    isMain ? 'bg-gray-800/50 border-l-2 border-l-emerald-500' : ''
                  }`}
                >
                  <td className="py-2 px-3 font-medium text-white">
                    {row.symbol}
                    {isMain && (
                      <span className="ml-2 text-xs text-emerald-400">&#9679;</span>
                    )}
                  </td>
                  <td className="py-2 px-3 text-right text-white">
                    {row.current != null ? `$${row.current.toFixed(2)}` : '—'}
                  </td>
                  <td className={`py-2 px-3 text-right ${changeColor}`}>
                    {row.changePercent != null
                      ? `${row.changePercent >= 0 ? '+' : ''}${row.changePercent.toFixed(2)}%`
                      : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

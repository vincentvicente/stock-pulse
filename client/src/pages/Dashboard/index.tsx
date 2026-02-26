import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { marketApi } from '../../services/api';
import IndexCard from './IndexCard';
import MarketStatus from './MarketStatus';
import Watchlist from './Watchlist';

export default function Dashboard() {
  const { t } = useTranslation();
  const [indices, setIndices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    marketApi.getIndices()
      .then(setIndices)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-gray-400">{t('common.loading')}</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{t('market.indices')}</h1>
        <MarketStatus />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {indices.map((idx) => (
          <IndexCard key={idx.symbol} {...idx} />
        ))}
      </div>
      <Watchlist />
    </div>
  );
}

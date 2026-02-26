import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { portfolioApi } from '../../services/api';
import type { Order } from '../../types/portfolio';
import { formatMoney } from '../../utils/format';

interface TradeHistoryProps {
  accountId: string;
}

export default function TradeHistory({ accountId }: TradeHistoryProps) {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const data = await portfolioApi.getOrders(accountId, 50, 0);
        if (!cancelled) setOrders(data);
      } catch {
        if (!cancelled) setOrders([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [accountId]);

  const formatTime = (dateStr: string) => new Date(dateStr).toLocaleString();

  if (loading) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-gray-400">
        {t('common.loading')}
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <h2 className="text-lg font-semibold mb-4">{t('portfolio.tradeHistory')}</h2>

      {orders.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          {t('portfolio.noTrades')}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-800">
                <th className="text-left py-2 px-3">{t('portfolio.time')}</th>
                <th className="text-left py-2 px-3">{t('portfolio.symbol')}</th>
                <th className="text-left py-2 px-3">{t('portfolio.direction')}</th>
                <th className="text-right py-2 px-3">{t('portfolio.quantity')}</th>
                <th className="text-right py-2 px-3">{t('portfolio.price')}</th>
                <th className="text-right py-2 px-3">{t('portfolio.total')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-gray-800/50">
                  <td className="py-3 px-3 text-gray-400 text-xs">
                    {formatTime(order.createdAt)}
                  </td>
                  <td className="py-3 px-3 font-semibold text-white">{order.symbol}</td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-semibold ${
                        order.direction === 'buy'
                          ? 'bg-green-900/50 text-green-400'
                          : 'bg-red-900/50 text-red-400'
                      }`}
                    >
                      {t(`portfolio.${order.direction}`)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right text-white">{order.quantity}</td>
                  <td className="py-3 px-3 text-right text-gray-300">{formatMoney(order.price)}</td>
                  <td className="py-3 px-3 text-right text-white">
                    {formatMoney(order.quantity * order.price)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import type { Holding } from '../../types/portfolio';
import { formatMoney } from '../../utils/format';

interface HoldingsProps {
  holdings: Holding[];
}

export default function Holdings({ holdings }: HoldingsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <h2 className="text-lg font-semibold mb-4">{t('portfolio.holdings')}</h2>

      {holdings.length === 0 ? (
        <div className="text-center text-gray-400 py-8">
          {t('portfolio.noHoldings')}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-400 border-b border-gray-800">
                <th className="text-left py-2 px-3">{t('portfolio.symbol')}</th>
                <th className="text-right py-2 px-3">{t('portfolio.quantity')}</th>
                <th className="text-right py-2 px-3">{t('portfolio.avgCost')}</th>
                <th className="text-right py-2 px-3">{t('portfolio.marketValue')}</th>
              </tr>
            </thead>
            <tbody>
              {holdings.map((h) => {
                const marketValue = h.quantity * h.avgCost;
                return (
                  <tr
                    key={h.id}
                    onClick={() => navigate(`/stock/${h.symbol}`)}
                    className="border-b border-gray-800/50 hover:bg-gray-800/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-semibold text-emerald-400">{h.symbol}</td>
                    <td className="py-3 px-3 text-right text-white">{h.quantity}</td>
                    <td className="py-3 px-3 text-right text-gray-300">{formatMoney(h.avgCost)}</td>
                    <td className="py-3 px-3 text-right text-white">{formatMoney(marketValue)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

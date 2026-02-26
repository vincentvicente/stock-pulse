import { useTranslation } from 'react-i18next';
import type { Account } from '../../types/portfolio';
import { formatMoney } from '../../utils/format';

interface AccountOverviewProps {
  account: Account;
  onReset: () => void;
  onRefresh: () => void;
}

export default function AccountOverview({ account, onReset, onRefresh }: AccountOverviewProps) {
  const { t } = useTranslation();

  const holdingsValue = (account.holdings ?? []).reduce(
    (sum, h) => sum + h.quantity * h.avgCost,
    0,
  );
  const totalAssets = account.currentCash + holdingsValue;
  const totalPnl = totalAssets - account.initialCapital;
  const pnlPercent = account.initialCapital > 0
    ? (totalPnl / account.initialCapital) * 100
    : 0;

  const pnlColor = totalPnl >= 0 ? 'text-green-400' : 'text-red-400';

  const handleReset = () => {
    if (window.confirm(t('portfolio.resetConfirm'))) {
      onReset();
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">{account.name}</h2>
        <div className="flex gap-2">
          <button
            onClick={onRefresh}
            aria-label={t('common.refresh')}
            className="px-3 py-1 text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors border border-gray-700"
          >
            &#x21bb;
          </button>
          <button
            onClick={handleReset}
            className="px-3 py-1 text-sm bg-red-900/50 hover:bg-red-900 text-red-400 rounded-lg transition-colors border border-red-800"
          >
            {t('portfolio.resetAccount')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400 mb-1">{t('portfolio.totalAssets')}</div>
          <div className="text-xl font-bold text-white">{formatMoney(totalAssets)}</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400 mb-1">{t('portfolio.availableCash')}</div>
          <div className="text-xl font-bold text-white">{formatMoney(account.currentCash)}</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400 mb-1">{t('portfolio.holdingsValue')}</div>
          <div className="text-xl font-bold text-white">{formatMoney(holdingsValue)}</div>
        </div>
        <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
          <div className="text-sm text-gray-400 mb-1">{t('portfolio.totalPnl')}</div>
          <div className={`text-xl font-bold ${pnlColor}`}>
            {totalPnl >= 0 ? '+' : ''}{formatMoney(totalPnl)}
            <span className="text-sm ml-1">
              ({totalPnl >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { portfolioApi } from '../../services/api';
import type { Account } from '../../types/portfolio';
import AccountOverview from './AccountOverview';
import TradeForm from './TradeForm';
import Holdings from './Holdings';
import TradeHistory from './TradeHistory';
import Performance from './Performance';

export default function Portfolio() {
  const { t } = useTranslation();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchAccounts = useCallback(async () => {
    try {
      const data = await portfolioApi.getAccounts();
      setAccounts(data);
      return data;
    } catch {
      setError(true);
      return [];
    }
  }, []);

  const fetchAccountDetail = useCallback(async (id: string) => {
    try {
      const data = await portfolioApi.getAccount(id);
      setSelectedAccount(data);
    } catch {
      setError(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(false);
      const data = await fetchAccounts();
      if (cancelled) return;
      if (data.length > 0) {
        await fetchAccountDetail(data[0].id);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [fetchAccounts, fetchAccountDetail]);

  const handleRefresh = useCallback(async () => {
    if (!selectedAccount) return;
    await fetchAccountDetail(selectedAccount.id);
    setRefreshKey((k) => k + 1);
  }, [selectedAccount, fetchAccountDetail]);

  const handleReset = useCallback(async () => {
    if (!selectedAccount) return;
    await portfolioApi.resetAccount(selectedAccount.id);
    await fetchAccountDetail(selectedAccount.id);
    setRefreshKey((k) => k + 1);
  }, [selectedAccount, fetchAccountDetail]);

  const handleCreateAccount = async () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    setCreating(true);
    try {
      const account = await portfolioApi.createAccount(trimmed);
      setNewName('');
      setAccounts((prev) => [account, ...prev]);
      await fetchAccountDetail(account.id);
    } catch {
      setError(true);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">{t('portfolio.title')}</h1>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-gray-400">
          {t('common.loading')}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">{t('portfolio.title')}</h1>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-red-400">
          {t('common.error')}
        </div>
      </div>
    );
  }

  // No accounts — show create form
  if (accounts.length === 0 || !selectedAccount) {
    return (
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">{t('portfolio.title')}</h1>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4">{t('portfolio.createAccount')}</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateAccount()}
              placeholder={t('portfolio.accountName')}
              aria-label={t('portfolio.accountName')}
              className="flex-1 max-w-xs bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleCreateAccount}
              disabled={creating || !newName.trim()}
              className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {creating ? t('common.loading') : t('portfolio.createAccount')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const holdings = selectedAccount.holdings ?? [];

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{t('portfolio.title')}</h1>

      {/* Account Overview */}
      <AccountOverview
        account={selectedAccount}
        onReset={handleReset}
        onRefresh={handleRefresh}
      />

      {/* Trade Form + Holdings side by side on larger screens */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TradeForm
          accountId={selectedAccount.id}
          currentCash={selectedAccount.currentCash}
          holdings={holdings}
          onTradeComplete={handleRefresh}
        />
        <Holdings holdings={holdings} />
      </div>

      {/* Trade History */}
      <div className="mt-6">
        <TradeHistory accountId={selectedAccount.id} key={refreshKey} />
      </div>

      {/* Performance Analytics */}
      <div className="mt-6">
        <Performance accountId={selectedAccount.id} />
      </div>
    </div>
  );
}

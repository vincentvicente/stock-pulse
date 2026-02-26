import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import TechnicalPanel from './TechnicalPanel';
import FundamentalPanel from './FundamentalPanel';
import PeerComparison from './PeerComparison';
import SmartSignals from './SmartSignals';

export default function Analysis() {
  const { t } = useTranslation();
  const [symbol, setSymbol] = useState('AAPL');
  const [inputValue, setInputValue] = useState('AAPL');
  const [inputError, setInputError] = useState('');

  const handleSearch = () => {
    const trimmed = inputValue.trim().toUpperCase();
    if (!trimmed || !/^[A-Z0-9.\-]{1,10}$/.test(trimmed)) {
      setInputError(t('analysis.invalidSymbol'));
      return;
    }
    setInputError('');
    setSymbol(trimmed);
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">{t('analysis.title')}</h1>

      {/* Symbol Search */}
      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => { setInputValue(e.target.value); setInputError(''); }}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder={t('analysis.searchPlaceholder')}
            aria-label={t('analysis.searchPlaceholder')}
            className={`flex-1 max-w-xs bg-gray-800 border rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none ${
              inputError ? 'border-red-500 focus:border-red-500' : 'border-gray-700 focus:border-emerald-500'
            }`}
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors"
          >
            {t('analysis.search')}
          </button>
        </div>
        {inputError && (
          <p className="mt-2 text-sm text-red-400">{inputError}</p>
        )}
      </div>

      {/* Technical Panel */}
      <TechnicalPanel symbol={symbol} />

      {/* Smart Signals */}
      <div className="mt-6">
        <SmartSignals symbol={symbol} />
      </div>

      {/* Fundamental Analysis */}
      <div className="mt-6">
        <FundamentalPanel symbol={symbol} />
      </div>

      {/* Peer Comparison */}
      <div className="mt-6">
        <PeerComparison symbol={symbol} />
      </div>
    </div>
  );
}

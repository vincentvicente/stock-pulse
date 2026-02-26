import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import TermLink from '../../components/TermLink';
import { marketApi, portfolioApi } from '../../services/api';
import type { Holding } from '../../types/portfolio';
import { formatMoney } from '../../utils/format';

interface TradeFormProps {
  accountId: string;
  currentCash: number;
  holdings: Holding[];
  onTradeComplete: () => void;
}

const SYMBOL_REGEX = /^[A-Z0-9.\-]{1,10}$/;

export default function TradeForm({ accountId, currentCash, holdings, onTradeComplete }: TradeFormProps) {
  const { t } = useTranslation();
  const [symbol, setSymbol] = useState('');
  const [direction, setDirection] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [orderType, setOrderType] = useState<'market' | 'limit'>('market');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [fetchingPrice, setFetchingPrice] = useState(false);

  // Fetch current market price when symbol changes (debounced)
  useEffect(() => {
    const trimmed = symbol.trim().toUpperCase();
    if (!trimmed || !SYMBOL_REGEX.test(trimmed)) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setFetchingPrice(true);
      try {
        const quote = await marketApi.getQuote(trimmed);
        if (!cancelled && quote?.c) {
          setPrice(String(quote.c));
        }
      } catch {
        // Silently ignore price fetch errors
      } finally {
        if (!cancelled) setFetchingPrice(false);
      }
    }, 500);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [symbol]);

  const parsedQty = parseInt(quantity, 10);
  const parsedPrice = parseFloat(price);
  const isValidQty = Number.isInteger(parsedQty) && parsedQty > 0;
  const isValidPrice = !isNaN(parsedPrice) && parsedPrice > 0;
  const isValidSymbol = SYMBOL_REGEX.test(symbol.trim().toUpperCase());

  const estimatedTotal = isValidQty && isValidPrice ? parsedQty * parsedPrice : 0;

  const holdingForSymbol = holdings.find(
    (h) => h.symbol === symbol.trim().toUpperCase(),
  );
  const maxSellQty = holdingForSymbol?.quantity ?? 0;

  const canSubmit =
    isValidSymbol &&
    isValidQty &&
    isValidPrice &&
    !submitting &&
    (direction === 'buy' ? estimatedTotal <= currentCash : parsedQty <= maxSellQty);

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    setMessage(null);

    try {
      await portfolioApi.executeTrade(accountId, {
        symbol: symbol.trim().toUpperCase(),
        direction,
        quantity: parsedQty,
        price: parsedPrice,
        orderType,
      });
      setMessage({ type: 'success', text: t('portfolio.tradeSuccess') });
      setSymbol('');
      setQuantity('');
      setPrice('');
      onTradeComplete();
    } catch {
      setMessage({ type: 'error', text: t('portfolio.tradeError') });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <h2 className="text-lg font-semibold mb-4">{t('portfolio.title')}</h2>

      <div className="space-y-4">
        {/* Direction Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setDirection('buy')}
            className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
              direction === 'buy'
                ? 'bg-green-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {t('portfolio.buy')}
          </button>
          <button
            onClick={() => setDirection('sell')}
            className={`flex-1 py-2 rounded-lg font-semibold transition-colors ${
              direction === 'sell'
                ? 'bg-red-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            {t('portfolio.sell')}
          </button>
        </div>

        {/* Order Type */}
        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="orderType"
              checked={orderType === 'market'}
              onChange={() => setOrderType('market')}
              className="accent-emerald-500"
            />
            <TermLink termId="market-order" />
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="radio"
              name="orderType"
              checked={orderType === 'limit'}
              onChange={() => setOrderType('limit')}
              className="accent-emerald-500"
            />
            <TermLink termId="limit-order" />
          </label>
        </div>

        {/* Symbol */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">{t('portfolio.symbol')}</label>
          <input
            type="text"
            value={symbol}
            onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            placeholder="AAPL"
            aria-label={t('portfolio.symbol')}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Quantity */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">
            {t('portfolio.quantity')}
            {direction === 'sell' && maxSellQty > 0 && (
              <span className="ml-2 text-gray-500">({t('portfolio.maxShares', { count: maxSellQty })})</span>
            )}
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={quantity}
            onChange={(e) => { if (/^\d*$/.test(e.target.value)) setQuantity(e.target.value); }}
            placeholder="100"
            aria-label={t('portfolio.quantity')}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Price */}
        <div>
          <label className="block text-sm text-gray-400 mb-1">
            {t('portfolio.price')}
            {fetchingPrice && <span className="ml-2 text-gray-500">{t('common.loading')}</span>}
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={price}
            onChange={(e) => { if (/^\d*\.?\d*$/.test(e.target.value)) setPrice(e.target.value); }}
            placeholder="150.00"
            aria-label={t('portfolio.price')}
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Order Preview */}
        {isValidQty && isValidPrice && (
          <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
            <div className="text-sm text-gray-400 mb-1">{t('portfolio.orderPreview')}</div>
            <div className="flex justify-between items-center">
              <span className="text-gray-300">
                {direction === 'buy' ? t('portfolio.estimatedCost') : t('portfolio.estimatedProceeds')}
              </span>
              <span className={`text-lg font-bold ${direction === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                {formatMoney(estimatedTotal)}
              </span>
            </div>
            {direction === 'buy' && estimatedTotal > currentCash && (
              <div className="text-red-400 text-sm mt-2">{t('portfolio.insufficientCash')}</div>
            )}
            {direction === 'sell' && parsedQty > maxSellQty && (
              <div className="text-red-400 text-sm mt-2">{t('portfolio.insufficientShares')}</div>
            )}
          </div>
        )}

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={!canSubmit}
          className={`w-full py-3 rounded-lg font-semibold transition-colors ${
            canSubmit
              ? 'bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer'
              : 'bg-gray-800 text-gray-500 cursor-not-allowed'
          }`}
        >
          {submitting ? t('common.loading') : t('portfolio.submitOrder')}
        </button>

        {/* Message */}
        {message && (
          <div
            className={`text-sm text-center ${
              message.type === 'success' ? 'text-green-400' : 'text-red-400'
            }`}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}

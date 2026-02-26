import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { marketApi } from '../../services/api';
import TermLink from '../../components/TermLink';

interface CompanyProfile {
  country: string;
  currency: string;
  exchange: string;
  ipo: string;
  marketCapitalization: number;
  name: string;
  phone: string;
  shareOutstanding: number;
  ticker: string;
  weburl: string;
  logo: string;
  finnhubIndustry: string;
}

export interface QuoteData {
  symbol: string;
  current: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  previousClose: number;
  timestamp: number;
}

interface CompanyInfoProps {
  symbol: string;
  quote: QuoteData | null;
  wsVolume?: number;
}

function formatMarketCap(valueInMillions: number): string {
  if (valueInMillions >= 1_000_000) {
    return `$${(valueInMillions / 1_000_000).toFixed(2)}T`;
  }
  if (valueInMillions >= 1_000) {
    return `$${(valueInMillions / 1_000).toFixed(2)}B`;
  }
  return `$${valueInMillions.toFixed(2)}M`;
}

function formatVolume(vol: number): string {
  if (vol >= 1_000_000_000) {
    return `${(vol / 1_000_000_000).toFixed(2)}B`;
  }
  if (vol >= 1_000_000) {
    return `${(vol / 1_000_000).toFixed(2)}M`;
  }
  if (vol >= 1_000) {
    return `${(vol / 1_000).toFixed(1)}K`;
  }
  return vol.toLocaleString();
}

export default function CompanyInfo({ symbol, quote, wsVolume }: CompanyInfoProps) {
  const { t } = useTranslation();
  const [profile, setProfile] = useState<CompanyProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    marketApi.getProfile(symbol)
      .then((data) => { if (!cancelled) setProfile(data); })
      .catch(() => { if (!cancelled) setProfile(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [symbol]);

  if (loading) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
        <span className="text-gray-400">{t('common.loading')}</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Company Profile Card */}
      {profile && profile.name && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h3 className="text-lg font-semibold mb-4">{t('stock.companyInfo')}</h3>
          <div className="flex items-start gap-4">
            {profile.logo && (
              <img
                src={profile.logo}
                alt={profile.name}
                className="w-12 h-12 rounded-lg bg-white object-contain p-1"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-lg font-bold truncate">{profile.name}</div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-2 text-sm">
                <div>
                  <span className="text-gray-400">{t('stock.industry')}: </span>
                  <span>{profile.finnhubIndustry}</span>
                </div>
                <div>
                  <span className="text-gray-400">{t('stock.exchange')}: </span>
                  <span>{profile.exchange}</span>
                </div>
                <div>
                  <TermLink termId="market-cap">{t('stock.marketCap')}</TermLink>
                  <span className="text-gray-400">: </span>
                  <span>{formatMarketCap(profile.marketCapitalization)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Key Metrics Card */}
      {quote && (
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <h3 className="text-lg font-semibold mb-4">{t('stock.keyMetrics')}</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <MetricItem
              label={<TermLink termId="stock">{t('stock.price')}</TermLink>}
              value={`$${quote.current.toFixed(2)}`}
            />
            <MetricItem
              label={t('stock.change')}
              value={`${quote.change >= 0 ? '+' : ''}${quote.change.toFixed(2)} (${quote.changePercent >= 0 ? '+' : ''}${quote.changePercent.toFixed(2)}%)`}
              valueColor={quote.change >= 0 ? 'text-emerald-400' : 'text-red-400'}
            />
            <MetricItem
              label={t('stock.high')}
              value={`$${quote.high.toFixed(2)}`}
            />
            <MetricItem
              label={t('stock.low')}
              value={`$${quote.low.toFixed(2)}`}
            />
            <MetricItem
              label={t('stock.open')}
              value={`$${quote.open.toFixed(2)}`}
            />
            <MetricItem
              label={t('stock.prevClose')}
              value={`$${quote.previousClose.toFixed(2)}`}
            />
            {wsVolume != null && wsVolume > 0 && (
              <MetricItem
                label={<TermLink termId="volume">{t('stock.volume')}</TermLink>}
                value={formatVolume(wsVolume)}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricItem({
  label,
  value,
  valueColor,
}: {
  label: ReactNode;
  value: string;
  valueColor?: string;
}) {
  return (
    <div>
      <div className="text-sm text-gray-400 mb-1">{label}</div>
      <div className={`text-base font-semibold ${valueColor ?? 'text-white'}`}>
        {value}
      </div>
    </div>
  );
}

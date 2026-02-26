import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import TermLink from '../../components/TermLink';
import { analysisApi } from '../../services/api';

interface FundamentalPanelProps {
  symbol: string;
}

interface FundamentalMetric {
  labelKey: string;
  termId: string;
  value: number | null | undefined;
}

interface FundamentalData {
  metric: {
    peNormalizedAnnual?: number | null;
    pbAnnual?: number | null;
    epsNormalizedAnnual?: number | null;
    roeTTM?: number | null;
    dividendYieldIndicatedAnnual?: number | null;
    [key: string]: unknown;
  };
}

function formatValue(value: number | null | undefined): string {
  if (value === null || value === undefined) return '';
  return value.toFixed(2);
}

export default function FundamentalPanel({ symbol }: FundamentalPanelProps) {
  const { t } = useTranslation();
  const [data, setData] = useState<FundamentalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(false);
      try {
        const result = await analysisApi.getFundamental(symbol);
        if (cancelled) return;
        setData(result);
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

  if (!data) return null;

  const metrics: FundamentalMetric[] = [
    { labelKey: 'analysis.pe', termId: 'pe-ratio', value: data.metric?.peNormalizedAnnual },
    { labelKey: 'analysis.pb', termId: 'pb-ratio', value: data.metric?.pbAnnual },
    { labelKey: 'analysis.eps', termId: 'eps', value: data.metric?.epsNormalizedAnnual },
    { labelKey: 'analysis.roe', termId: 'roe', value: data.metric?.roeTTM },
    { labelKey: 'analysis.dividendYield', termId: 'dividend-yield', value: data.metric?.dividendYieldIndicatedAnnual },
  ];

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <h2 className="text-lg font-semibold mb-4">{t('analysis.fundamentals')}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {metrics.map((m) => {
          const formatted = formatValue(m.value);
          return (
            <div
              key={m.termId}
              className="bg-gray-800 rounded-lg p-4 border border-gray-700"
            >
              <div className="text-sm text-gray-400 mb-1">
                <TermLink termId={m.termId}>{t(m.labelKey)}</TermLink>
              </div>
              <div className="text-xl font-bold text-white">
                {formatted || t('analysis.na')}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { createChart, LineSeries, ColorType } from 'lightweight-charts';
import type { IChartApi, Time } from 'lightweight-charts';
import { portfolioApi } from '../../services/api';
import TermLink from '../../components/TermLink';

interface PerformanceProps {
  accountId: string;
}

interface TimePoint {
  time: string;
  value: number;
}

interface PerformanceMetrics {
  totalReturn: number;
  annualizedReturn: number;
  maxDrawdown: number;
  sharpeRatio: number;
}

interface PerformanceData {
  snapshots: TimePoint[];
  benchmark: TimePoint[];
  metrics: PerformanceMetrics;
}

const RANGES = ['1W', '1M', '3M', '1Y'] as const;

const CHART_OPTIONS = {
  layout: {
    background: { type: ColorType.Solid as const, color: '#111827' },
    textColor: '#9ca3af',
  },
  grid: {
    vertLines: { color: '#1f2937' },
    horzLines: { color: '#1f2937' },
  },
  rightPriceScale: { borderColor: '#374151' },
  timeScale: { borderColor: '#374151' },
};

function formatMetric(value: number, suffix = '%'): string {
  const sign = value >= 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}${suffix}`;
}

export default function Performance({ accountId }: PerformanceProps) {
  const { t } = useTranslation();
  const [range, setRange] = useState<string>('1M');
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const chartContainerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);

  // Fetch performance data on accountId/range change
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    portfolioApi
      .getPerformance(accountId, range)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [accountId, range]);

  // Build chart when data changes
  useEffect(() => {
    chartRef.current?.remove();
    chartRef.current = null;

    if (!data || data.snapshots.length === 0 || !chartContainerRef.current) return;

    const containerWidth = wrapperRef.current?.clientWidth ?? chartContainerRef.current.clientWidth;

    const chart = createChart(chartContainerRef.current, {
      ...CHART_OPTIONS,
      width: containerWidth,
      height: 300,
    });
    chartRef.current = chart;

    // Portfolio line (emerald)
    const portfolioSeries = chart.addSeries(LineSeries, {
      color: '#10b981',
      lineWidth: 2,
      title: t('portfolio.portfolioLine'),
    });
    portfolioSeries.setData(
      data.snapshots.map((p) => ({
        time: p.time as Time,
        value: p.value,
      })),
    );

    // Benchmark line (gray)
    if (data.benchmark.length > 0) {
      const benchmarkSeries = chart.addSeries(LineSeries, {
        color: '#6b7280',
        lineWidth: 1,
        lineStyle: 2,
        title: t('portfolio.benchmark'),
      });
      benchmarkSeries.setData(
        data.benchmark.map((p) => ({
          time: p.time as Time,
          value: p.value,
        })),
      );
    }

    chart.timeScale().fitContent();

    return () => {
      chartRef.current?.remove();
      chartRef.current = null;
    };
  }, [data, t]);

  // Resize observer
  useEffect(() => {
    const container = wrapperRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        chartRef.current?.applyOptions({ width });
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const handleCreateSnapshot = async () => {
    setCreating(true);
    try {
      await portfolioApi.createSnapshot(accountId);
      // Re-fetch performance data after creating snapshot
      const result = await portfolioApi.getPerformance(accountId, range);
      setData(result);
    } catch {
      // silently fail
    } finally {
      setCreating(false);
    }
  };

  const metricColor = (value: number) =>
    value >= 0 ? 'text-emerald-400' : 'text-red-400';

  // Drawdown is always negative conceptually, so color red if > 0
  const drawdownColor = (value: number) =>
    value > 0 ? 'text-red-400' : 'text-emerald-400';

  return (
    <div ref={wrapperRef} className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">{t('portfolio.performance')}</h2>
        <div className="flex items-center gap-2">
          {/* Range selector */}
          <div className="flex bg-gray-800 rounded-lg overflow-hidden">
            {RANGES.map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3 py-1.5 text-sm font-medium transition-colors ${
                  range === r
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {t(`portfolio.range${r}`)}
              </button>
            ))}
          </div>
          <button
            onClick={handleCreateSnapshot}
            disabled={creating}
            className="px-3 py-1.5 text-sm bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {creating ? t('common.loading') : t('portfolio.createSnapshot')}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-12">{t('common.loading')}</div>
      ) : !data || data.snapshots.length === 0 ? (
        <div className="text-center text-gray-500 py-12">
          {t('portfolio.noSnapshots')}
        </div>
      ) : (
        <>
          {/* Chart */}
          <div className="mb-6">
            <div ref={chartContainerRef} />
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {/* Total Return */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="text-xs text-gray-400 mb-1">
                {t('portfolio.totalReturn')}
              </div>
              <div className={`text-xl font-bold ${metricColor(data.metrics.totalReturn)}`}>
                {formatMetric(data.metrics.totalReturn)}
              </div>
            </div>

            {/* Annualized Return */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="text-xs text-gray-400 mb-1">
                <TermLink termId="annualized-return">
                  {t('portfolio.annualizedReturn')}
                </TermLink>
              </div>
              <div className={`text-xl font-bold ${metricColor(data.metrics.annualizedReturn)}`}>
                {formatMetric(data.metrics.annualizedReturn)}
              </div>
            </div>

            {/* Max Drawdown */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="text-xs text-gray-400 mb-1">
                <TermLink termId="max-drawdown">
                  {t('portfolio.maxDrawdown')}
                </TermLink>
              </div>
              <div className={`text-xl font-bold ${drawdownColor(data.metrics.maxDrawdown)}`}>
                {data.metrics.maxDrawdown > 0 ? '-' : ''}{data.metrics.maxDrawdown.toFixed(2)}%
              </div>
            </div>

            {/* Sharpe Ratio */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <div className="text-xs text-gray-400 mb-1">
                <TermLink termId="sharpe-ratio">
                  {t('portfolio.sharpeRatio')}
                </TermLink>
              </div>
              <div className={`text-xl font-bold ${metricColor(data.metrics.sharpeRatio)}`}>
                {data.metrics.sharpeRatio.toFixed(2)}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

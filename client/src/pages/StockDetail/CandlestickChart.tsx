import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createChart,
  CandlestickSeries,
  HistogramSeries,
  ColorType,
} from 'lightweight-charts';
import type {
  IChartApi,
  ISeriesApi,
  CandlestickData,
  HistogramData,
  Time,
  DeepPartial,
  ChartOptions,
} from 'lightweight-charts';
import { marketApi } from '../../services/api';

interface CandlestickChartProps {
  symbol: string;
}

const RANGES = ['1D', '1W', '1M', '3M', '1Y', '5Y'] as const;
type Range = (typeof RANGES)[number];

/** Convert Finnhub candle response to lightweight-charts format. */
function convertCandleData(data: {
  c: number[];
  h: number[];
  l: number[];
  o: number[];
  t: number[];
  v: number[];
  s: string;
}, range: Range) {
  if (data.s !== 'ok' || !data.t || data.t.length === 0) {
    return { candles: [], volumes: [] };
  }

  const useTimestamp = range === '1D' || range === '1W';

  const candles: CandlestickData<Time>[] = [];
  const volumes: HistogramData<Time>[] = [];

  for (let i = 0; i < data.t.length; i++) {
    const time: Time = useTimestamp
      ? (data.t[i] as Time)
      : (new Date(data.t[i] * 1000).toISOString().slice(0, 10) as Time);

    const open = data.o[i];
    const close = data.c[i];

    candles.push({
      time,
      open,
      high: data.h[i],
      low: data.l[i],
      close,
    });

    volumes.push({
      time,
      value: data.v[i],
      color: close >= open ? 'rgba(52, 211, 153, 0.4)' : 'rgba(248, 113, 113, 0.4)',
    });
  }

  return { candles, volumes };
}

export default function CandlestickChart({ symbol }: CandlestickChartProps) {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null);
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null);

  const [activeRange, setActiveRange] = useState<Range>('3M');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // Create chart on mount
  useEffect(() => {
    if (!containerRef.current) return;

    const chartOptions: DeepPartial<ChartOptions> = {
      layout: {
        background: { type: ColorType.Solid, color: '#0a0a0f' },
        textColor: '#9ca3af',
      },
      grid: {
        vertLines: { color: '#1f2937' },
        horzLines: { color: '#1f2937' },
      },
      crosshair: {
        vertLine: { color: '#4b5563', labelBackgroundColor: '#374151' },
        horzLine: { color: '#4b5563', labelBackgroundColor: '#374151' },
      },
      rightPriceScale: {
        borderColor: '#1f2937',
      },
      timeScale: {
        borderColor: '#1f2937',
        timeVisible: true,
        secondsVisible: false,
      },
    };

    const chart = createChart(containerRef.current, {
      ...chartOptions,
      width: containerRef.current.clientWidth,
      height: 400,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#34d399',
      downColor: '#f87171',
      borderDownColor: '#f87171',
      borderUpColor: '#34d399',
      wickDownColor: '#f87171',
      wickUpColor: '#34d399',
    });

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });

    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    chartRef.current = chart;
    candleSeriesRef.current = candleSeries;
    volumeSeriesRef.current = volumeSeries;

    // ResizeObserver for responsive sizing
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        chart.applyOptions({ width });
      }
    });
    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
      chart.remove();
      chartRef.current = null;
      candleSeriesRef.current = null;
      volumeSeriesRef.current = null;
    };
  }, []);

  // Fetch data when symbol or range changes
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(false);
      try {
        const data = await marketApi.getHistory(symbol, activeRange);
        if (cancelled) return;
        const { candles, volumes } = convertCandleData(data, activeRange);
        if (candles.length === 0) {
          setError(true);
          return;
        }
        candleSeriesRef.current?.setData(candles);
        volumeSeriesRef.current?.setData(volumes);
        chartRef.current?.timeScale().fitContent();
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [symbol, activeRange]);

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
      {/* Range selector */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm text-gray-400">{t('stock.range')}</h3>
        <div className="flex gap-1">
          {RANGES.map((range) => (
            <button
              key={range}
              onClick={() => setActiveRange(range)}
              className={`px-3 py-1 text-sm rounded transition-colors ${
                range === activeRange
                  ? 'bg-emerald-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Chart container */}
      <div className="relative">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10 rounded">
            <span className="text-gray-400">{t('common.loading')}</span>
          </div>
        )}
        {error && !loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 z-10 rounded">
            <span className="text-gray-500">{t('stock.noData')}</span>
          </div>
        )}
        <div ref={containerRef} />
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  createChart,
  CandlestickSeries,
  LineSeries,
  HistogramSeries,
  ColorType,
} from 'lightweight-charts';
import type { IChartApi, ISeriesApi, Time } from 'lightweight-charts';
import { analysisApi } from '../../services/api';
import TermLink from '../../components/TermLink';

interface TechnicalPanelProps {
  symbol: string;
}

interface IndicatorPoint {
  index: number;
  value: number;
}

interface TechnicalData {
  symbol: string;
  timestamps: number[];
  candles: {
    o: number[];
    h: number[];
    l: number[];
    c: number[];
    v: number[];
    t: number[];
  };
  indicators: {
    ma20?: IndicatorPoint[];
    ma50?: IndicatorPoint[];
    macd?: {
      macd: IndicatorPoint[];
      signal: IndicatorPoint[];
      histogram: IndicatorPoint[];
    };
    rsi?: IndicatorPoint[];
    bollingerBands?: {
      upper: IndicatorPoint[];
      middle: IndicatorPoint[];
      lower: IndicatorPoint[];
    };
  };
}

function tsToDay(ts: number): Time {
  return new Date(ts * 1000).toISOString().slice(0, 10) as Time;
}

const ALL_INDICATORS = ['MA', 'BB', 'MACD', 'RSI'];

const CHART_OPTIONS = {
  layout: {
    background: { type: ColorType.Solid as const, color: '#111827' },
    textColor: '#9ca3af',
  },
  grid: {
    vertLines: { color: '#1f2937' },
    horzLines: { color: '#1f2937' },
  },
  crosshair: { mode: 0 as const },
  rightPriceScale: { borderColor: '#374151' },
  timeScale: { borderColor: '#374151' },
};

export default function TechnicalPanel({ symbol }: TechnicalPanelProps) {
  const { t } = useTranslation();
  const [data, setData] = useState<TechnicalData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showMA, setShowMA] = useState(true);
  const [showBB, setShowBB] = useState(false);
  const [showMACD, setShowMACD] = useState(false);
  const [showRSI, setShowRSI] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const mainChartContainerRef = useRef<HTMLDivElement>(null);
  const macdChartContainerRef = useRef<HTMLDivElement>(null);
  const rsiChartContainerRef = useRef<HTMLDivElement>(null);

  const mainChartRef = useRef<IChartApi | null>(null);
  const macdChartRef = useRef<IChartApi | null>(null);
  const rsiChartRef = useRef<IChartApi | null>(null);

  // Track overlay series on main chart for add/remove
  const ma20SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const ma50SeriesRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbUpperRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbMiddleRef = useRef<ISeriesApi<'Line'> | null>(null);
  const bbLowerRef = useRef<ISeriesApi<'Line'> | null>(null);

  // Fetch ALL indicators once when symbol changes (not on toggle changes)
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    analysisApi
      .getTechnical(symbol, ALL_INDICATORS)
      .then((result: TechnicalData) => {
        if (!cancelled) {
          setData(result);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          // Check for 404 (symbol not found) vs generic error
          const isAxiosError = err && typeof err === 'object' && 'response' in err;
          const status = isAxiosError ? (err as { response?: { status?: number } }).response?.status : undefined;
          const message = status === 404
            ? t('analysis.symbolNotFound', { symbol })
            : (err instanceof Error ? err.message : t('common.error'));
          setError(message);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [symbol]);

  // Build charts when data arrives (not on toggle changes)
  useEffect(() => {
    // Cleanup previous charts
    mainChartRef.current?.remove();
    mainChartRef.current = null;
    macdChartRef.current?.remove();
    macdChartRef.current = null;
    rsiChartRef.current?.remove();
    rsiChartRef.current = null;
    ma20SeriesRef.current = null;
    ma50SeriesRef.current = null;
    bbUpperRef.current = null;
    bbMiddleRef.current = null;
    bbLowerRef.current = null;

    if (!data || !mainChartContainerRef.current) return;

    const { timestamps, candles, indicators } = data;
    const containerWidth = containerRef.current?.clientWidth ?? mainChartContainerRef.current.clientWidth;

    // --- Main Candlestick Chart ---
    const mainChart = createChart(mainChartContainerRef.current, {
      ...CHART_OPTIONS,
      width: containerWidth,
      height: 400,
    });
    mainChartRef.current = mainChart;

    const candleData = candles.t.map((ts: number, i: number) => ({
      time: tsToDay(ts),
      open: candles.o[i],
      high: candles.h[i],
      low: candles.l[i],
      close: candles.c[i],
    }));

    const candleSeries = mainChart.addSeries(CandlestickSeries, {
      upColor: '#22c55e',
      downColor: '#ef4444',
      borderDownColor: '#ef4444',
      borderUpColor: '#22c55e',
      wickDownColor: '#ef4444',
      wickUpColor: '#22c55e',
    });
    candleSeries.setData(candleData);
    mainChart.timeScale().fitContent();

    // --- MACD Sub-Chart (always created, visibility toggled via CSS) ---
    if (macdChartContainerRef.current && indicators.macd) {
      const macdChart = createChart(macdChartContainerRef.current, {
        ...CHART_OPTIONS,
        width: containerWidth,
        height: 150,
      });
      macdChartRef.current = macdChart;

      const macdData = indicators.macd;
      const histogramSeries = macdChart.addSeries(HistogramSeries, {
        title: 'Histogram',
      });
      histogramSeries.setData(
        macdData.histogram.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
          color: p.value >= 0 ? '#22c55e' : '#ef4444',
        }))
      );

      const macdLineSeries = macdChart.addSeries(LineSeries, {
        color: '#3b82f6',
        lineWidth: 1,
        title: 'MACD',
      });
      macdLineSeries.setData(
        macdData.macd.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );

      const signalSeries = macdChart.addSeries(LineSeries, {
        color: '#f59e0b',
        lineWidth: 1,
        title: 'Signal',
      });
      signalSeries.setData(
        macdData.signal.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );

      macdChart.timeScale().fitContent();
    }

    // --- RSI Sub-Chart (always created, visibility toggled via CSS) ---
    if (rsiChartContainerRef.current && indicators.rsi) {
      const rsiChart = createChart(rsiChartContainerRef.current, {
        ...CHART_OPTIONS,
        width: containerWidth,
        height: 150,
      });
      rsiChartRef.current = rsiChart;

      const rsiSeries = rsiChart.addSeries(LineSeries, {
        color: '#a855f7',
        lineWidth: 2,
        title: 'RSI',
      });
      rsiSeries.setData(
        indicators.rsi.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );

      rsiSeries.createPriceLine({
        price: 70,
        color: '#ef4444',
        lineWidth: 1,
        lineStyle: 2,
        title: 'Overbought (70)',
      });
      rsiSeries.createPriceLine({
        price: 30,
        color: '#22c55e',
        lineWidth: 1,
        lineStyle: 2,
        title: 'Oversold (30)',
      });

      rsiChart.timeScale().fitContent();
    }

    return () => {
      mainChartRef.current?.remove();
      mainChartRef.current = null;
      macdChartRef.current?.remove();
      macdChartRef.current = null;
      rsiChartRef.current?.remove();
      rsiChartRef.current = null;
    };
  }, [data]);

  // Toggle MA overlays on/off without recreating the chart
  useEffect(() => {
    const chart = mainChartRef.current;
    if (!chart || !data) return;
    const { timestamps, indicators } = data;

    // Remove existing MA series
    if (ma20SeriesRef.current) {
      chart.removeSeries(ma20SeriesRef.current);
      ma20SeriesRef.current = null;
    }
    if (ma50SeriesRef.current) {
      chart.removeSeries(ma50SeriesRef.current);
      ma50SeriesRef.current = null;
    }

    // Add if enabled
    if (showMA && indicators.ma20) {
      const s = chart.addSeries(LineSeries, {
        color: '#f59e0b',
        lineWidth: 1,
        title: 'MA20',
      });
      s.setData(
        indicators.ma20.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );
      ma20SeriesRef.current = s;
    }
    if (showMA && indicators.ma50) {
      const s = chart.addSeries(LineSeries, {
        color: '#3b82f6',
        lineWidth: 1,
        title: 'MA50',
      });
      s.setData(
        indicators.ma50.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );
      ma50SeriesRef.current = s;
    }
  }, [showMA, data]);

  // Toggle Bollinger Bands overlays on/off without recreating the chart
  useEffect(() => {
    const chart = mainChartRef.current;
    if (!chart || !data) return;
    const { timestamps, indicators } = data;

    // Remove existing BB series
    if (bbUpperRef.current) {
      chart.removeSeries(bbUpperRef.current);
      bbUpperRef.current = null;
    }
    if (bbMiddleRef.current) {
      chart.removeSeries(bbMiddleRef.current);
      bbMiddleRef.current = null;
    }
    if (bbLowerRef.current) {
      chart.removeSeries(bbLowerRef.current);
      bbLowerRef.current = null;
    }

    // Add if enabled
    if (showBB && indicators.bollingerBands) {
      const bb = indicators.bollingerBands;
      const upper = chart.addSeries(LineSeries, {
        color: '#8b5cf6',
        lineWidth: 1,
        title: 'BB Upper',
      });
      upper.setData(
        bb.upper.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );
      bbUpperRef.current = upper;

      const middle = chart.addSeries(LineSeries, {
        color: '#a78bfa',
        lineWidth: 1,
        lineStyle: 2,
        title: 'BB Mid',
      });
      middle.setData(
        bb.middle.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );
      bbMiddleRef.current = middle;

      const lower = chart.addSeries(LineSeries, {
        color: '#8b5cf6',
        lineWidth: 1,
        title: 'BB Lower',
      });
      lower.setData(
        bb.lower.map((p: IndicatorPoint) => ({
          time: tsToDay(timestamps[p.index]),
          value: p.value,
        }))
      );
      bbLowerRef.current = lower;
    }
  }, [showBB, data]);

  // Resize observer for responsive chart widths
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        mainChartRef.current?.applyOptions({ width });
        macdChartRef.current?.applyOptions({ width });
        rsiChartRef.current?.applyOptions({ width });
      }
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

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
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-6 text-center text-gray-500">
        {t('analysis.noData')}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Indicator Toggles */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        <h3 className="text-sm font-semibold text-gray-400 mb-3">
          {t('analysis.indicators')}
        </h3>
        <div className="flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={showMA}
              onChange={(e) => setShowMA(e.target.checked)}
              className="accent-emerald-500"
            />
            <TermLink termId="moving-average">{t('analysis.ma')}</TermLink>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={showBB}
              onChange={(e) => setShowBB(e.target.checked)}
              className="accent-emerald-500"
            />
            <TermLink termId="bollinger-bands">
              {t('analysis.bollingerBands')}
            </TermLink>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={showMACD}
              onChange={(e) => setShowMACD(e.target.checked)}
              className="accent-emerald-500"
            />
            <TermLink termId="macd">{t('analysis.macd')}</TermLink>
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={showRSI}
              onChange={(e) => setShowRSI(e.target.checked)}
              className="accent-emerald-500"
            />
            <TermLink termId="rsi">{t('analysis.rsi')}</TermLink>
          </label>
        </div>
      </div>

      {/* Main Candlestick Chart */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
        <h3 className="text-sm font-semibold text-gray-400 mb-2">
          {data.symbol} - {t('analysis.title')}
        </h3>
        <div ref={mainChartContainerRef} />
      </div>

      {/* MACD Sub-Chart — always rendered, hidden via CSS when toggled off */}
      <div className={showMACD ? '' : 'hidden'}>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">
            {t('analysis.macd')}
          </h3>
          <div ref={macdChartContainerRef} />
        </div>
      </div>

      {/* RSI Sub-Chart — always rendered, hidden via CSS when toggled off */}
      <div className={showRSI ? '' : 'hidden'}>
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-4">
          <h3 className="text-sm font-semibold text-gray-400 mb-2">
            {t('analysis.rsi')}
          </h3>
          <div ref={rsiChartContainerRef} />
        </div>
      </div>
    </div>
  );
}

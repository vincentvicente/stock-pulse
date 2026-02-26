import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { analysisApi } from '../../services/api';

interface SmartSignalsProps {
  symbol: string;
}

interface IndicatorPoint {
  index: number;
  value: number;
}

interface TechnicalData {
  timestamps: number[];
  candles: {
    c: number[];
    [key: string]: number[];
  };
  indicators: {
    ma20?: IndicatorPoint[];
    rsi?: IndicatorPoint[];
    macd?: {
      macd: IndicatorPoint[];
      signal: IndicatorPoint[];
      histogram: IndicatorPoint[];
    };
  };
}

type SignalColor = 'green' | 'yellow' | 'red';

interface Signal {
  nameKey: string;
  statusKey: string;
  descKey: string;
  color: SignalColor;
}

const DOT_COLORS: Record<SignalColor, string> = {
  green: 'bg-green-400',
  yellow: 'bg-yellow-400',
  red: 'bg-red-400',
};

const STATUS_TEXT_COLORS: Record<SignalColor, string> = {
  green: 'text-green-400',
  yellow: 'text-yellow-400',
  red: 'text-red-400',
};

function computeSignals(data: TechnicalData): Signal[] {
  const signals: Signal[] = [];
  const { indicators, candles } = data;

  // RSI Signal
  if (indicators.rsi && indicators.rsi.length > 0) {
    const latestRsi = indicators.rsi[indicators.rsi.length - 1].value;
    let color: SignalColor = 'yellow';
    let statusKey = 'analysis.neutral';
    let descKey = 'analysis.neutralDesc';

    if (latestRsi > 70) {
      color = 'red';
      statusKey = 'analysis.overbought';
      descKey = 'analysis.overboughtDesc';
    } else if (latestRsi < 30) {
      color = 'green';
      statusKey = 'analysis.oversold';
      descKey = 'analysis.oversoldDesc';
    }

    signals.push({
      nameKey: 'analysis.rsiSignal',
      statusKey,
      descKey,
      color,
    });
  }

  // MA Trend
  if (indicators.ma20 && indicators.ma20.length > 0 && candles.c?.length > 0) {
    const latestMa20 = indicators.ma20[indicators.ma20.length - 1].value;
    const latestClose = candles.c[candles.c.length - 1];
    const isBullish = latestClose > latestMa20;

    signals.push({
      nameKey: 'analysis.maTrend',
      statusKey: isBullish ? 'analysis.bullish' : 'analysis.bearish',
      descKey: isBullish ? 'analysis.bullishMADesc' : 'analysis.bearishMADesc',
      color: isBullish ? 'green' : 'red',
    });
  }

  // MACD Signal
  if (indicators.macd && indicators.macd.histogram.length > 0) {
    const latestHistogram = indicators.macd.histogram[indicators.macd.histogram.length - 1].value;
    const isBullish = latestHistogram > 0;

    signals.push({
      nameKey: 'analysis.macdSignal',
      statusKey: isBullish ? 'analysis.bullish' : 'analysis.bearish',
      descKey: isBullish ? 'analysis.bullishMACDDesc' : 'analysis.bearishMACDDesc',
      color: isBullish ? 'green' : 'red',
    });
  }

  return signals;
}

export default function SmartSignals({ symbol }: SmartSignalsProps) {
  const { t } = useTranslation();
  const [signals, setSignals] = useState<Signal[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(false);
      try {
        const data: TechnicalData = await analysisApi.getTechnical(symbol, ['MA', 'MACD', 'RSI']);
        if (cancelled) return;
        setSignals(computeSignals(data));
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

  if (signals.length === 0) return null;

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
      <h2 className="text-lg font-semibold mb-4">{t('analysis.smartSignals')}</h2>
      <div className="space-y-3">
        {signals.map((signal) => (
          <div
            key={signal.nameKey}
            className="flex items-start gap-3 bg-gray-800 rounded-lg p-4 border border-gray-700"
          >
            <span
              className={`mt-1 w-3 h-3 rounded-full flex-shrink-0 ${DOT_COLORS[signal.color]}`}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-medium text-gray-300">
                  {t(signal.nameKey)}
                </span>
                <span className={`text-sm font-semibold ${STATUS_TEXT_COLORS[signal.color]}`}>
                  {t(signal.statusKey)}
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-1">{t(signal.descKey)}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-600 mt-4 italic">
        {t('common.disclaimer')}
      </p>
    </div>
  );
}

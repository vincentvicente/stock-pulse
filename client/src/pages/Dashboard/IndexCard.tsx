import { useTranslation } from 'react-i18next';

interface IndexCardProps {
  name: string;
  nameZh: string;
  symbol: string;
  current: number;
  change: number;
  changePercent: number;
}

export default function IndexCard({ name, nameZh, symbol: _symbol, current = 0, change = 0, changePercent = 0 }: IndexCardProps) {
  const { i18n } = useTranslation();
  const isPositive = change >= 0;
  const color = isPositive ? 'text-emerald-400' : 'text-red-400';
  const bg = isPositive ? 'border-emerald-400/20' : 'border-red-400/20';

  return (
    <div className={`rounded-xl border ${bg} bg-gray-900 p-5`}>
      <div className="text-sm text-gray-400">{i18n.language === 'zh' ? nameZh : name}</div>
      <div className="text-2xl font-bold mt-1">{(current ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}</div>
      <div className={`text-sm mt-1 ${color}`}>
        {isPositive ? '+' : ''}{(change ?? 0).toFixed(2)} ({isPositive ? '+' : ''}{(changePercent ?? 0).toFixed(2)}%)
      </div>
    </div>
  );
}

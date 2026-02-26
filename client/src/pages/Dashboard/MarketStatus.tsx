import { useTranslation } from 'react-i18next';

export default function MarketStatus() {
  const { t } = useTranslation();
  const now = new Date();
  const nyHour = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' })).getHours();
  const nyMin = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' })).getMinutes();
  const nyTime = nyHour * 60 + nyMin;
  const day = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' })).getDay();
  const isWeekend = day === 0 || day === 6;

  let status: string;
  let color: string;

  if (isWeekend) {
    status = t('market.closed');
    color = 'bg-gray-500';
  } else if (nyTime >= 240 && nyTime < 570) {
    status = t('market.preMarket');
    color = 'bg-yellow-500';
  } else if (nyTime >= 570 && nyTime < 960) {
    status = t('market.marketOpen');
    color = 'bg-emerald-500';
  } else if (nyTime >= 960 && nyTime < 1200) {
    status = t('market.afterHours');
    color = 'bg-yellow-500';
  } else {
    status = t('market.closed');
    color = 'bg-gray-500';
  }

  return (
    <span className="inline-flex items-center gap-2 text-sm">
      <span className={`w-2 h-2 rounded-full ${color} animate-pulse`} />
      {status}
    </span>
  );
}

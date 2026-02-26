import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggle = () => {
    const next = i18n.language === 'zh' ? 'en' : 'zh';
    i18n.changeLanguage(next);
    try { localStorage.setItem('language', next); } catch { /* ignore */ }
  };

  return (
    <button
      onClick={toggle}
      aria-label={i18n.language === 'zh' ? 'Switch to English' : '切换到中文'}
      className="px-3 py-1 text-sm bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors"
    >
      {i18n.language === 'zh' ? 'EN' : '中文'}
    </button>
  );
}

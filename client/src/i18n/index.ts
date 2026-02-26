import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import zh from './zh.json';
import en from './en.json';

let savedLanguage: string | null = null;
try {
  savedLanguage = localStorage.getItem('language');
} catch {
  // localStorage unavailable (SSR, privacy mode)
}

i18n.use(initReactI18next).init({
  resources: { zh: { translation: zh }, en: { translation: en } },
  lng: savedLanguage || 'zh',
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

export default i18n;

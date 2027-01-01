import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations } from './translations';

const STORAGE_KEY = 'bibliotech_lang';

const LanguageContext = createContext(null);

function resolvePath(obj, path) {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function interpolate(str, params = {}) {
  if (typeof str !== 'string') return str;
  return Object.entries(params).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    str
  );
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === 'ar' || saved === 'fr' ? saved : 'fr';
    } catch {
      return 'fr';
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? 'صفحة — فضاء الإدارة'
        : 'SAFHA — Espace Administration';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'fr' ? 'ar' : 'fr'));
  }, []);

  const t = useCallback(
    (key, params) => {
      const dict = translations[lang] || translations.fr;
      const val = resolvePath(dict, key) ?? resolvePath(translations.fr, key) ?? key;
      return interpolate(val, params);
    },
    [lang]
  );

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang: setLangState,
        toggleLang,
        t,
        isRtl: lang === 'ar',
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      lang: 'fr',
      isRtl: false,
      setLang: () => {},
      toggleLang: () => {},
      t: (key, params) =>
        interpolate(resolvePath(translations.fr, key) ?? key, params),
    };
  }
  return ctx;
}

'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  NIZ_LANG_KEY,
  translate,
  type I18nKey,
  type NizLang,
} from './i18n-dict';

export type { I18nKey, NizLang };
export { NIZ_LANG_KEY };

const LANG_EVENT = 'niz-lang-change';

interface LanguageContextValue {
  lang: NizLang;
  isArabic: boolean;
  /** Manual toggle: persists to localStorage `niz-lang` + cookie. */
  setLang: (lang: NizLang) => void;
  t: (key: I18nKey, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  isArabic: false,
  setLang: () => {},
  t: (key, vars) => translate('en', key, vars),
});

export function useLang(): LanguageContextValue {
  return useContext(LanguageContext);
}

function applyDocumentLang(lang: NizLang) {
  const root = document.documentElement;
  root.lang = lang;
  root.dir = lang === 'ar' ? 'rtl' : 'ltr';
  // Release the pre-paint gate the boot script may have set while the
  // resolved language differed from the server-rendered one.
  root.removeAttribute('data-lang-pending');
}

function persistLang(lang: NizLang) {
  try {
    window.localStorage.setItem(NIZ_LANG_KEY, lang);
  } catch {
    // Private-mode storage failure: cookie below still persists.
  }
  // Cookie lets the server render the correct lang/dir (and copy) on
  // first paint next visit — no EN->AR flash for returning users.
  document.cookie = `${NIZ_LANG_KEY}=${lang}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

/**
 * Language system (phase 1, dictionary-only, no /ar routing):
 * - First visit follows the system: navigator.language ar* -> Arabic
 *   RTL, anything else English.
 * - Manual EN/عربي toggle persists (localStorage `niz-lang` + cookie)
 *   and wins over the system on return.
 * - `initialLang` comes from the cookie on the server, so returning
 *   users get correct first paint. First-visit Arabic is resolved by
 *   the boot script in app/layout.tsx (sets lang/dir + a visibility
 *   gate before paint) and applied here on mount — no visible flash.
 */
export function LanguageProvider({
  initialLang,
  children,
}: {
  initialLang: NizLang;
  children: React.ReactNode;
}) {
  const [lang, setLangState] = useState<NizLang>(initialLang);

  useEffect(() => {
    let resolved: NizLang = initialLang;
    try {
      const stored = window.localStorage.getItem(NIZ_LANG_KEY);
      if (stored === 'ar' || stored === 'en') {
        resolved = stored;
      } else if (document.cookie.includes(`${NIZ_LANG_KEY}=`)) {
        resolved = initialLang;
      } else {
        // No manual choice yet: follow the system language.
        resolved = /^ar\b|^ar[-_]/i.test(window.navigator.language || '')
          ? 'ar'
          : 'en';
      }
    } catch {
      resolved = initialLang;
    }
    // One-time sync from the external system (localStorage /
    // navigator.language) that SSR cannot read; the boot-script gate
    // hides the page until this applies, so no flash/cascade is seen.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLangState(resolved);
    applyDocumentLang(resolved);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== NIZ_LANG_KEY) return;
      if (e.newValue === 'ar' || e.newValue === 'en') {
        setLangState(e.newValue);
        applyDocumentLang(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
    // initialLang is fixed for the page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = useCallback((next: NizLang) => {
    setLangState(next);
    applyDocumentLang(next);
    persistLang(next);
    window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      isArabic: lang === 'ar',
      setLang,
      t: (key, vars) => translate(lang, key, vars),
    }),
    [lang, setLang],
  );

  return (
    <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
  );
}

/** Skip link that follows the active language. */
export function SkipLink() {
  const { t } = useLang();
  return (
    <a href="#main-content" className="skip-link">
      {t('skipToContent')}
    </a>
  );
}

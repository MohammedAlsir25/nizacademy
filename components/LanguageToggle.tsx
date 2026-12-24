'use client';

import React from 'react';
import { useLang } from '@/lib/i18n';

/**
 * Manual EN/عربي toggle. Shows the language you switch to; the choice
 * persists in localStorage `niz-lang` + cookie (see lib/i18n.tsx).
 * First visit without a choice follows navigator.language.
 */
export function LanguageToggle() {
  const { lang, isArabic, setLang, t } = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(isArabic ? 'en' : 'ar')}
      aria-pressed={isArabic}
      aria-label={isArabic ? t('switchToEnglish') : t('switchToArabic')}
      title={t('language')}
      data-testid="language-toggle"
      lang={isArabic ? 'en' : 'ar'}
      className="tactile-press inline-flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-(--border-hairline) bg-(--bg-surface) px-3 text-sm font-black text-(--ink-primary) hover:bg-(--bg-wash) hover:text-(--brand-text) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]"
    >
      {lang === 'ar' ? 'EN' : 'عربي'}
    </button>
  );
}

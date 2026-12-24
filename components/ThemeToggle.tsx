'use client';

import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLang } from '@/lib/i18n';

export type NizTheme = 'light' | 'dark';
export const NIZ_THEME_KEY = 'niz-theme';
const THEME_EVENT = 'niz-theme-change';

function syncColorSchemeMeta(theme: NizTheme) {
  // Keep the color-scheme meta matching the chosen theme: "only
  // light" holds off Samsung/Chrome forced-dark repainting of the
  // light default; "dark" stops it fighting our own dark theme.
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? 'dark' : 'only light');
}

/**
 * Manual dark-mode toggle. Light is the forced default (the OS
 * prefers-color-scheme setting is never read); the choice persists
 * in localStorage `niz-theme` and is applied before paint on the
 * next visit by the boot script in app/layout.tsx.
 */
export function ThemeToggle() {
  // Start as light to match the server-rendered default; sync from
  // the <html data-theme> the boot script set, right after mount.
  const [theme, setTheme] = useState<NizTheme>('light');
  const { t } = useLang();

  useEffect(() => {
    const sync = () => {
      const current =
        document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      setTheme(current);
      syncColorSchemeMeta(current);
    };
    sync();
    window.addEventListener(THEME_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = () => {
    const next: NizTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    syncColorSchemeMeta(next);
    try {
      window.localStorage.setItem(NIZ_THEME_KEY, next);
    } catch {
      // Private-mode storage failure: theme still applies this visit.
    }
    setTheme(next);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  const dark = theme === 'dark';
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? t('themeToLight') : t('themeToDark')}
      title={dark ? t('themeLight') : t('themeDark')}
      data-testid="theme-toggle"
      className="tactile-press inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-(--border-hairline) bg-(--bg-surface) text-(--ink-primary) hover:bg-(--bg-wash) hover:text-(--brand-text) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]"
    >
      {dark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}

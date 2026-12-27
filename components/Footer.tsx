'use client';

import React from 'react';
import Link from 'next/link';
import { ApexLogo } from './ApexLogo';
import { useCurrentUtcYear } from './FluidPrimitives';
import type { ActiveView } from './Header';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, LINKEDIN_URL, SUPPORT_EMAIL } from '@/lib/seo';
import { useLang } from '@/lib/i18n';
import { openCookieSettings } from '@/lib/ga4';

interface FooterProps {
  /**
   * SPA view switcher for the homepage FAQ section. The certificate
   * registry is a real route (/verify) from every page.
   */
  onNavigate?: (view: ActiveView, sectionId?: string) => void;
}

const linkClass =
  'tactile-press inline-flex min-h-[44px] min-w-[44px] items-center hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4F53C] rounded-sm';

export function Footer({ onNavigate }: FooterProps) {
  const currentYear = useCurrentUtcYear();
  const { t } = useLang();
  return (
    <footer className="bg-(--surface-footer) border-t border-white/10 pt-12 pb-[calc(7rem+env(safe-area-inset-bottom))] md:py-12 no-print">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-col md:flex-row items-start justify-between gap-8">
          <div>
            <ApexLogo variant="dark" size="sm" />
            <p className="mt-3 text-sm font-semibold text-white max-w-sm leading-relaxed">
              {t('footerTagline')}
            </p>
            <p className="mt-3 text-xs text-white/80 max-w-sm leading-relaxed">
              {t('footerNote')}
            </p>
            <p className="mt-3 text-xs text-white/80">
              {t('footerQuestions')}{' '}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                dir="ltr" className="niz-ltr font-semibold text-white underline decoration-white/40 underline-offset-2 hover:decoration-white break-all"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          <nav
            aria-label={t('footerLabel')}
            className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs font-medium text-white/85"
          >
            <Link href="/courses" className={linkClass}>
              {t('footerAllCourses')}
            </Link>
            <Link href="/courses#catalog" className={linkClass}>
              {t('footerPathways')}
            </Link>
            <Link href="/pricing" className={linkClass}>
              {t('footerPricing')}
            </Link>
            <Link href="/20-answers" className={linkClass}>
              {t('footer20Answers')}
            </Link>
            <Link href="/free-ai-certificates" className={linkClass}>
              {t('footerFreeCerts')}
            </Link>
            <Link href="/verify" className={linkClass}>
              {t('footerRegistry')}
            </Link>
            <Link href="/#sample-capstone" className={linkClass}>
              {t('footerSample')}
            </Link>
            {onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate('home', 'faq')}
                className={`${linkClass} cursor-pointer`}
              >
                {t('footerFaq')}
              </button>
            ) : (
              <Link href="/#faq" className={linkClass}>
                {t('footerFaq')}
              </Link>
            )}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              Instagram <span dir="ltr" className="niz-ltr">{INSTAGRAM_HANDLE}</span>
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noreferrer"
              className={linkClass}
            >
              LinkedIn NiZ Academy
            </a>
            <a href={`mailto:${SUPPORT_EMAIL}`} className={linkClass}>
              {t('footerSupportEmail')}
            </a>
            <button type="button" data-testid="cookie-settings-btn" onClick={openCookieSettings} className={`${linkClass} cursor-pointer`}>
              {t('cookieSettings')}
            </button>
          </nav>
        </div>

        <p className="text-xs leading-relaxed text-white/70 max-w-3xl">
          {t('footerPrivacy')}
        </p>

        <p className="text-xs text-white/70">
          {t('footerRights', { year: currentYear })}
        </p>
      </div>
    </footer>
  );
}

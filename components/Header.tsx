'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { ApexLogo } from './ApexLogo';
import { ThemeToggle } from './ThemeToggle';
import { SPRING_SNAPPY } from './FluidPrimitives';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';

export type ActiveView = 'home' | 'portfolio' | 'certificates';

interface HeaderProps {
  activeView?: ActiveView;
  /** @deprecated Active state is derived from the pathname now. */
  currentRoute?: 'home' | 'courses';
  /** SPA view switcher, only on pages that host those views (homepage, catalogue). */
  onNavigate?: (view: ActiveView, sectionId?: string) => void;
  onOpenAccount?: () => void;
  enrolledCount?: number;
  learnerName?: string;
  /** Omit to let the header detect the session itself (standalone pages). */
  isAuthenticated?: boolean;
}

// Approved NiZ front-page nav (Mohammed, 22 Dec 2026). Jobs/CV point at
// the current ecosystem sites until the NiZ domains are claimed.
const NAV_ITEMS = [
  { label: 'Courses', href: '/courses', match: (p: string) => p.startsWith('/courses') },
  { label: 'Pricing', href: '/pricing', match: (p: string) => p.startsWith('/pricing') },
  { label: 'NiZJOBS', href: 'https://nizjobs.vercel.app', match: () => false },
  { label: 'NiZCV', href: 'https://nizcv.vercel.app', match: () => false },
] as const;

/**
 * The one site header, used on every page: white bar, navy NiZACADEMY
 * wordmark with lime dot, Courses / Pricing / NiZJOBS / NiZCV and the
 * lime Lesson 1 free pill (approved preview design, 22 Dec 2026).
 * Sign in / My Learning stays reachable; mobile uses a hamburger.
 */
export function Header({
  activeView = 'home',
  onNavigate,
  onOpenAccount,
  enrolledCount = 0,
  isAuthenticated,
}: HeaderProps) {
  const pathname = usePathname() ?? '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [detectedAuth, setDetectedAuth] = useState<boolean | null>(null);
  const authed = isAuthenticated ?? detectedAuth ?? false;

  useEffect(() => {
    if (isAuthenticated !== undefined) return;
    let active = true;
    void (async () => {
      try {
        const raw = window.localStorage.getItem('apex_preview_session_v1');
        if (raw && (JSON.parse(raw) as { userId?: string }).userId) {
          if (active) setDetectedAuth(true);
          return;
        }
      } catch {
        // fall through to Supabase check
      }
      const supabase = getSupabaseClient();
      if (!supabase || !isSupabaseConfigured) {
        if (active) setDetectedAuth(false);
        return;
      }
      try {
        const { data } = await supabase.auth.getSession();
        if (active) setDetectedAuth(Boolean(data.session?.user));
      } catch {
        if (active) setDetectedAuth(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // Close the mobile menu whenever the route changes.
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (pathname !== menuPathname) {
    setMenuPathname(pathname);
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const close = () => setMobileMenuOpen(false);

  // On the homepage SPA, logo/FAQ switch the view back home first;
  // everywhere else they are ordinary links.
  const handleHome = (e: React.MouseEvent) => {
    close();
    if (onNavigate && pathname === '/') {
      e.preventDefault();
      onNavigate('home');
    }
  };
  const handlePortfolio = (e: React.MouseEvent) => {
    close();
    if (onNavigate) {
      e.preventDefault();
      onNavigate('portfolio');
    }
  };

  const desktopLinkClass = (active: boolean) =>
    `tactile-press relative inline-flex items-center justify-center min-h-[44px] whitespace-nowrap shrink-0 px-3.5 py-2 rounded-full hover:bg-(--bg-wash) hover:text-(--brand-text) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F5BFF] ${
      active ? 'text-(--brand-text) font-semibold' : ''
    }`;
  const mobileLinkClass = (active: boolean) =>
    `tactile-press text-left min-h-[44px] flex items-center py-2.5 px-2.5 rounded-lg hover:bg-(--bg-surface-muted) hover:text-(--brand-text) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF] ${
      active ? 'text-(--brand-text) font-bold bg-blue-50/60' : ''
    }`;

  const accountLabel = enrolledCount > 0 ? `My Learning (${enrolledCount})` : 'Account';
  const accountClass =
    'tactile-press hidden sm:inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#D4F53C] hover:bg-[#c4e62e] text-[#0B0F14] text-sm font-black whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]';
  const signInClass =
    'tactile-press hidden lg:inline-flex items-center justify-center min-h-[44px] px-2 py-2 text-sm font-bold text-(--ink-primary) hover:text-(--brand-text) whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF] rounded-full';
  const mobileAccountClass =
    'tactile-press flex min-h-[44px] items-center justify-center w-full py-2.5 rounded-full bg-[#D4F53C] hover:bg-[#c4e62e] text-[#0B0F14] text-sm font-black text-center cursor-pointer';

  return (
    <header className="sticky top-0 z-40 w-full bg-(--bg-surface) no-print">
      <div className="max-w-[1160px] mx-auto px-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] py-[18px] flex items-center justify-between gap-5">
        <Link
          href="/"
          onClick={handleHome}
          className="tactile-press min-h-[44px] flex items-center whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F5BFF] rounded-sm"
        >
          <ApexLogo variant="light" size="lg" />
          <span className="sr-only">home</span>
        </Link>

        <nav
          className="hidden md:flex items-center gap-2 text-[15px] font-bold text-(--ink-primary)"
          aria-label="Primary Navigation"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={close}
                aria-current={active ? 'page' : undefined}
                className={desktopLinkClass(active)}
              >
                <span>{item.label}</span>
                {active && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#2F5BFF]" />
                )}
              </Link>
            );
          })}
          {authed && (
            <Link
              href="/?view=portfolio"
              onClick={handlePortfolio}
              aria-current={activeView === 'portfolio' ? 'page' : undefined}
              className={desktopLinkClass(activeView === 'portfolio')}
            >
              <span>Portfolio</span>
              {activeView === 'portfolio' && (
                <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#2F5BFF]" />
              )}
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <ThemeToggle />
          {authed ? (
            onOpenAccount ? (
              <button type="button" onClick={onOpenAccount} className={accountClass}>
                {accountLabel}
              </button>
            ) : (
              <Link href="/?view=portfolio" className={accountClass}>
                My Learning
              </Link>
            )
          ) : (
            <>
              <Link href="/signin" className={signInClass}>
                Sign In
              </Link>
              <Link href="/courses/python-programming-mastery/lesson/1" className={accountClass}>
                Lesson 1 free ↗
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="tactile-press md:hidden w-11 h-11 inline-flex items-center justify-center rounded-lg text-slate-700 hover:bg-(--bg-surface-muted) cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={SPRING_SNAPPY}
            id="mobile-navigation"
            className="md:hidden border-t border-(--border-hairline) bg-(--bg-surface) px-6 py-4 space-y-3 shadow-lg"
          >
            <nav
              className="flex flex-col gap-1.5 text-sm font-medium text-slate-700"
              aria-label="Mobile Navigation"
            >
              {NAV_ITEMS.map((item) => {
                const active = item.match(pathname);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={close}
                    aria-current={active ? 'page' : undefined}
                    className={mobileLinkClass(active)}
                  >
                    {item.label}
                  </Link>
                );
              })}
              {authed && (
                <Link
                  href="/?view=portfolio"
                  onClick={handlePortfolio}
                  aria-current={activeView === 'portfolio' ? 'page' : undefined}
                  className={mobileLinkClass(activeView === 'portfolio')}
                >
                  Portfolio
                </Link>
              )}
            </nav>
            {authed ? (
              onOpenAccount ? (
                <button
                  type="button"
                  onClick={() => {
                    close();
                    onOpenAccount();
                  }}
                  className={mobileAccountClass}
                >
                  {accountLabel}
                </button>
              ) : (
                <Link href="/?view=portfolio" onClick={close} className={mobileAccountClass}>
                  My Learning
                </Link>
              )
            ) : (
              <>
                <Link href="/courses/python-programming-mastery/lesson/1" onClick={close} className={mobileAccountClass}>
                  Lesson 1 free ↗
                </Link>
                <Link href="/signin" onClick={close} className="tactile-press flex min-h-[44px] items-center justify-center w-full py-2.5 rounded-full border-2 border-(--border-hairline) text-(--ink-primary) text-sm font-bold text-center">
                  Sign In
                </Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

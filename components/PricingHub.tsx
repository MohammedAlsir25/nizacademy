'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCurrency } from '@/lib/use-currency';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { COURSE_CATALOG, getCourseSummaryById } from '@/lib/catalog-index';
import type { DisciplineTrack } from '@/lib/curriculum-types';
import {
  APEX_PLUS_TRIAL_DAYS,
  CHECKOUT_TAX_TERMS,
  PAID_TERMS,
  PRICING_PLANS,
  REFUND_TERMS,
  TRIAL_TERMS,
  TRACK_BUNDLES,
  annualEffectiveMonthly,
  annualSavings,
  formatMoney,
  formatPlanPrice,
  getActiveTrialGrant,
  getTrialDaysRemaining,
  hasClaimedSevenDayTrial,
  hasProOrTeamAccess,
  type BillingCurrency,
  type EntitlementGrant,
  type PlanSkuId,
} from '@/lib/pricing';
import { getSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import {
  activateSevenDayTrial,
  fetchUserEntitlements,
  getLocalPreviewSession,
  initiateZiinaCheckout,
  loadLocalState,
  saveLocalState,
} from '@/lib/storage';
import {
  CAPSTONE_SHIP_GUARANTEE,
  INCLUDED_TEMPLATES,
} from '@/lib/included-templates';
import { Header } from './Header';
import { Footer } from './Footer';
import { SUPPORT_EMAIL } from '@/lib/seo';
import { useLang } from '@/lib/i18n';
import { trackGa } from '@/lib/ga4';
import PixelCard from './ui/pixel-card';
import {
  AttentionPulse,
  LaborIllusionStepper,
  RollingNumber,
  SPRING_CRITICALLY_DAMPED,
} from './FluidPrimitives';
import {
  BECAUSE_RATIONALES,
  CREDENTIAL_RIGOR_PILLARS,
} from '@/lib/marketing-principles';
import { JoltPlanRecommender } from './JoltPlanRecommender';
import { JoltHesitationCheckIn } from './JoltHesitationCheckIn';
import {
  computeJoltRecommendation,
  useJoltProfile,
} from '@/lib/jolt-conversion';

const TRIAL_ACTIVATION_STEPS = [
  { id: 'verify', label: 'Verifying account & trial eligibility' },
  { id: 'provision', label: 'Unlocking all 14 courses' },
  { id: 'grant', label: 'Issuing 7-day NiZ Plus access (nothing due today)' },
];

export function PricingHub() {
  const { t } = useLang();
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseParam = searchParams.get('course') ?? '';
  const planParam = searchParams.get('plan');
  const [joltProfile] = useJoltProfile();
  const joltRecommendation = computeJoltRecommendation(joltProfile);

  const [overrideInterval, setOverrideInterval] = useState<'monthly' | 'annual' | null>(() => {
    if (planParam === 'pro_monthly') return 'monthly';
    if (planParam === 'pro_annual') return 'annual';
    return null;
  });
  const billingInterval: 'monthly' | 'annual' =
    overrideInterval ??
    (joltRecommendation.recommendedSku === 'pro_monthly' ? 'monthly' : 'annual');
  const setBillingInterval = (next: 'monthly' | 'annual') => {
    setOverrideInterval(next);
    const plan = next === 'annual' ? PRICING_PLANS.pro_annual : PRICING_PLANS.pro_monthly;
    trackGa('select_item', { page_type: 'pricing', plan_id: next, currency, value: currency === 'AED' ? plan.priceAed : plan.priceUsd, items: [{ item_id: next, price: currency === 'AED' ? plan.priceAed : plan.priceUsd }] });
  };
  const [currency, setCurrency] = useCurrency();

  const [userId, setUserId] = useState<string | null>(null);
  const [entitlements, setEntitlements] = useState<EntitlementGrant[]>([]);
  const [ziinaStatus, setZiinaStatus] = useState<{
    configured: boolean;
    testMode: boolean;
  }>({ configured: false, testMode: true });
  const [loadingSku, setLoadingSku] = useState<PlanSkuId | null>(null);
  const [activatingTrial, setActivatingTrial] = useState(false);
  const [trialStep, setTrialStep] = useState(0);
  const [trialMessage, setTrialMessage] = useState<string | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  // Course-price deep links (?course=… or ?plan=single_course) open the
  // secondary plans with that course preselected and visible. A plan link
  // for NiZ Plus itself (plan=pro_*) keeps the spotlight in view instead.
  const deepLinkOpensSecondary =
    planParam === 'single_course' ||
    planParam === 'track_bundle' ||
    planParam === 'team_5_seats' ||
    (Boolean(courseParam) && !planParam);
  const [showSecondaryPlans, setShowSecondaryPlans] =
    useState(deepLinkOpensSecondary);
  const [selectedSingleCourseId, setSelectedSingleCourseId] = useState<string>(
    () => courseParam || COURSE_CATALOG[0]?.id || 'python-programming-mastery'
  );
  const [selectedTrackBundle, setSelectedTrackBundle] = useState<DisciplineTrack>(
    TRACK_BUNDLES[0].track
  );
  const preselectedCourse = courseParam
    ? getCourseSummaryById(courseParam)
    : undefined;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hash === '#business') {
      const frame = window.requestAnimationFrame(() => setShowSecondaryPlans(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const onHash = () => {
      if (window.location.hash === '#business') {
        setShowSecondaryPlans(true);
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (!deepLinkOpensSecondary) return;
    const frame = window.requestAnimationFrame(() => {
      document
        .getElementById(
          planParam === 'team_5_seats'
            ? 'business'
            : 'single-course-plan'
        )
        ?.scrollIntoView({ block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
    // Run once on arrival from a deep link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // B2B Team Inquiry Form State
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [planInterest, setPlanInterest] = useState<
    'team_seats' | 'enterprise_bundle'
  >('team_seats');
  const [teamSize, setTeamSize] = useState<number>(10);
  const [notes, setNotes] = useState('');
  const [inquirySubmitting, setInquirySubmitting] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState<string | null>(null);
  const [inquiryError, setInquiryError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      let currentUid: string | null = null;
      if (isSupabaseConfigured) {
        const supabase = getSupabaseClient();
        try {
          const { data } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
          currentUid = data?.user?.id ?? null;
        } catch {
          currentUid = null;
        }
      }
      if (!currentUid) {
        const fallbackRes = await fetch('/api/auth/fallback', { method: 'GET', cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null);
        currentUid = fallbackRes?.user?.userId ?? getLocalPreviewSession()?.userId ?? null;
      }

      if (!active) return;
      setUserId(currentUid);

      const [plansRes, loadedEnts] = await Promise.all([
        fetch('/api/billing/plans', { cache: 'no-store' })
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        currentUid ? fetchUserEntitlements(currentUid) : Promise.resolve([]),
      ]);

      if (!active) return;
      if (plansRes?.ziina) {
        setZiinaStatus({
          configured: Boolean(plansRes.ziina.configured),
          testMode: Boolean(plansRes.ziina.testMode),
        });
      }
      if (currentUid) {
        const local = loadLocalState(currentUid);
        const merged = new Map<string, EntitlementGrant>();
        for (const g of local.entitlements ?? []) merged.set(g.id, g);
        for (const g of loadedEnts) merged.set(g.id, g);
        setEntitlements(Array.from(merged.values()));
      } else {
        setEntitlements(loadedEnts);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const activePlusPlan =
    billingInterval === 'annual' ? PRICING_PLANS.pro_annual : PRICING_PLANS.pro_monthly;
  const monthlyPlan = PRICING_PLANS.pro_monthly;
  const annualPlan = PRICING_PLANS.pro_annual;
  const singleCoursePlan = PRICING_PLANS.single_course;
  const trackBundlePlan = PRICING_PLANS.track_bundle;
  const teamPlan = PRICING_PLANS.team_5_seats;

  // Discount framing (approved 2027-01-02): crossed price is the FUTURE
  // standard price after the founding period, always labelled
  // "Standard after founding" — never a bare strikethrough implying a
  // previous price. Standard: 179 AED/$49 monthly, 1,099 AED/$299 annual.
  const standardFor = (planId: string) =>
    planId === 'pro_annual'
      ? { usd: 299, aed: 1099 }
      : planId === 'pro_monthly'
        ? { usd: 49, aed: 179 }
        : null;
  const activeStandard = standardFor(activePlusPlan.id)!;
  const activeFoundingValue =
    currency === 'AED' ? activePlusPlan.priceAed : activePlusPlan.priceUsd;
  const activeStandardValue =
    currency === 'AED' ? activeStandard.aed : activeStandard.usd;
  const activeSavePct = Math.round(
    ((activeStandardValue - activeFoundingValue) / activeStandardValue) * 100
  );
  const activeSaveAmount = formatMoney(
    activeStandard.usd - activePlusPlan.priceUsd,
    activeStandard.aed - activePlusPlan.priceAed,
    currency
  );

  const isPlusActive = hasProOrTeamAccess(entitlements);
  const activeTrial = getActiveTrialGrant(entitlements);
  const trialClaimedBefore = hasClaimedSevenDayTrial(entitlements);
  const trialDaysLeft = getTrialDaysRemaining(activeTrial);

  const handleStartFreeTrial = async () => {
    setCheckoutError(null);
    setTrialMessage(null);

    const previewSession = getLocalPreviewSession();
    const effectiveUserId = userId ?? previewSession?.userId ?? null;

    if (!effectiveUserId) {
      const nextUrl = courseParam
        ? `/pricing?course=${encodeURIComponent(courseParam)}`
        : '/pricing';
      router.push(`/signup?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    setTrialStep(0);
    setActivatingTrial(true);
    try {
      const res = await activateSevenDayTrial({
        previewUserId: effectiveUserId.startsWith('preview_') ? effectiveUserId : null,
      });

      if (!res.ok || !res.entitlement) {
        setCheckoutError(res.error || 'Unable to activate your 7-day NiZ Plus trial.');
        return;
      }

      setEntitlements((prev) => {
        const next = [res.entitlement!, ...prev.filter((g) => g.id !== res.entitlement!.id)];
        const local = loadLocalState(effectiveUserId);
        saveLocalState({
          ...local,
          entitlements: next,
        });
        return next;
      });

      setTrialMessage(
        res.alreadyClaimed
          ? 'Your 7-day NiZ Plus trial is already on file for this account.'
          : '7-day NiZ Plus Free Trial activated! All 14 courses, templates, checklists and practice workspaces are now unlocked.'
      );
    } finally {
      setActivatingTrial(false);
    }
  };

  useEffect(() => {
    if (!activatingTrial) return;
    const t1 = window.setTimeout(() => setTrialStep(1), 180);
    const t2 = window.setTimeout(() => setTrialStep(2), 360);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [activatingTrial]);

  const handleCheckout = async (
    skuId: PlanSkuId,
    options?: { courseId?: string; trackId?: DisciplineTrack }
  ) => {
    setCheckoutError(null);

    const previewSession = getLocalPreviewSession();
    const effectiveUserId = userId ?? previewSession?.userId ?? null;

    if (!effectiveUserId) {
      const nextUrl = courseParam
        ? `/pricing?course=${encodeURIComponent(courseParam)}`
        : '/pricing';
      router.push(`/signup?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    setLoadingSku(skuId);
    try {
      const res = await initiateZiinaCheckout({
        skuId,
        currency,
        courseId: options?.courseId ?? (courseParam || undefined),
        trackId: options?.trackId,
        previewUserId: effectiveUserId.startsWith('preview_') ? effectiveUserId : null,
      });

      if (res.ok && res.checkoutUrl) {
        const planMap: Record<string, string> = { pro_monthly: 'monthly', pro_annual: 'annual', single_course: 'single_course', track_bundle: 'pathway', team_5_seats: 'team_5', certificate_offer: 'certificate_pass' };
        trackGa('begin_checkout', { page_type: 'pricing', plan_id: planMap[skuId] || 'monthly', currency, payment_mode: 'test', items: [{ item_id: planMap[skuId] || 'monthly' }] });
      }
      if (!res.ok || !res.checkoutUrl) {
        setCheckoutError(res.error || 'Unable to start Ziina Checkout.');
        return;
      }

      window.location.assign(res.checkoutUrl);
    } finally {
      setLoadingSku(null);
    }
  };

  const handleTeamInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInquiryError(null);
    setInquiryMessage(null);
    setInquirySubmitting(true);

    try {
      const res = await fetch('/api/billing/team-inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyName,
          contactEmail,
          planInterest,
          teamSize,
          notes,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok) {
        setInquiryError(data.error || 'Please check your inquiry details.');
      } else {
        setInquiryMessage(
          data.message || 'Thank you! We have recorded your inquiry and will reply by email.'
        );
        setCompanyName('');
        setNotes('');
      }
    } catch {
      setInquiryError('Network error while submitting your inquiry.');
    } finally {
      setInquirySubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-(--bg-canvas) text-(--ink-primary) overflow-x-clip">
      <Header />

      <main id="main-content" tabIndex={-1} className="flex-1">
        {/* Hero Header + Controls */}
        <section className="py-14 sm:py-18 bg-(--bg-surface) border-b border-(--border-hairline)">
          <div className="max-w-[1200px] mx-auto px-6 text-center">
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-(--brand-text)">
              {t('pricingEyebrow')}
            </p>
            <h2 className="mt-2.5 text-3xl sm:text-5xl font-extrabold tracking-[-0.025em] leading-[1.08] text-(--ink-primary) text-balance max-w-3xl mx-auto">
              {t('pricingH2')}
            </h2>
            <p className="mt-4 text-base text-(--ink-muted) max-w-2xl mx-auto leading-relaxed">
              {t('pricingIntroA', { days: APEX_PLUS_TRIAL_DAYS })}{' '}
              <strong className="text-(--ink-primary) tabular-nums">
                {t('pricingIntroMonthly', {
                  price: formatPlanPrice(monthlyPlan, currency),
                })}
              </strong>{' '}
              {t('pricingIntroOr')}{' '}
              <strong className="text-(--ink-primary) tabular-nums">
                {t('pricingIntroAnnual', {
                  price: formatPlanPrice(annualPlan, currency),
                })}
              </strong>{' '}
              {t('pricingIntroEnd')}
            </p>

            <div
              data-testid="pricing-calm-confidence-strip"
              className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl bg-(--bg-canvas) border border-(--border-hairline) px-4 py-2 text-xs text-(--ink-secondary)"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-(--brand-text) shrink-0" />
              <span className="font-bold text-(--ink-primary)">{t('pricingStripTrial')}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span>{t('pricingStripLessons')}</span>
            </div>

            <p
              data-testid="founding-terms"
              className="mt-4 mx-auto max-w-2xl rounded-xl bg-(--bg-lime-wash) border border-[#D4F53C]/40 px-4 py-2.5 text-xs leading-relaxed text-(--ink-secondary)"
            >
              <strong className="text-(--ink-primary)">{t('foundingLabel')}</strong>{' '}
              {t(currency === 'AED' ? 'foundingTermsAed' : 'foundingTermsUsd')}
            </p>

            {/* Controls: Billing Interval & Currency */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
              <div
                role="group"
                aria-label={t('pricingIntervalLabel')}
                className="grid w-full max-w-md grid-cols-1 min-[560px]:w-auto min-[560px]:grid-cols-2 items-center gap-1 p-1 rounded-xl bg-(--bg-surface-muted) border border-(--border-hairline)"
              >
                <button
                  type="button"
                  aria-pressed={billingInterval === 'monthly'}
                  onClick={() => setBillingInterval('monthly')}
                  className={`relative min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    billingInterval === 'monthly'
                      ? 'text-white'
                      : 'text-(--ink-muted) hover:text-(--ink-primary)'
                  }`}
                >
                  {billingInterval === 'monthly' && (
                    <motion.span
                      layoutId="pricing-interval-pill"
                      transition={SPRING_CRITICALLY_DAMPED}
                      className="absolute inset-0 rounded-lg bg-[#2F5BFF] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {t('pricingMonthlyOpt', { price: formatPlanPrice(monthlyPlan, currency) })}
                  </span>
                </button>
                <button
                  type="button"
                  aria-pressed={billingInterval === 'annual'}
                  onClick={() => setBillingInterval('annual')}
                  className={`relative min-h-[44px] px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    billingInterval === 'annual'
                      ? 'text-white'
                      : 'text-(--ink-muted) hover:text-(--ink-primary)'
                  }`}
                >
                  {billingInterval === 'annual' && (
                    <motion.span
                      layoutId="pricing-interval-pill"
                      transition={SPRING_CRITICALLY_DAMPED}
                      className="absolute inset-0 rounded-lg bg-[#2F5BFF] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">
                    {t('pricingAnnualOpt', { price: formatPlanPrice(annualPlan, currency) })}
                  </span>
                </button>
              </div>

              <div
                role="group"
                aria-label={t('pricingCurrencyLabel')}
                className="inline-flex items-center p-1 rounded-xl bg-(--bg-surface-muted) border border-(--border-hairline)"
              >
                {(['AED', 'USD'] as const).map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    aria-pressed={currency === curr}
                    onClick={() => setCurrency(curr)}
                    className={`relative min-h-[44px] px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                      currency === curr
                        ? 'text-(--ink-primary)'
                        : 'text-(--ink-muted) hover:text-(--ink-primary)'
                    }`}
                  >
                    {currency === curr && (
                      <motion.span
                        layoutId="pricing-currency-pill"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-lg bg-(--bg-surface) shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{curr}</span>
                  </button>
                ))}
              </div>
            </div>

            <p
              data-testid="pricing-because-interval"
              className="mt-3 text-xs text-(--ink-muted) max-w-xl mx-auto"
            >
              {t('pricingBecauseAnnual')}
            </p>

            <div className="mt-4 mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-3 text-center text-xs text-(--ink-faint)">
              <span className="inline-flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-(--brand-text)" />
                <span>
                  {t('pricingZiinaNote')}
                </span>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {ziinaStatus.configured
                  ? ziinaStatus.testMode
                    ? 'Ziina Test Mode Active'
                    : 'Live Ziina Settlement Active'
                  : 'Practice workspace Preview Ready'}
              </span>
            </div>

            {isPlusActive && (
              <div className="mt-6 max-w-xl mx-auto rounded-xl bg-(--bg-wash) border border-[#2F5BFF]/25 px-5 py-3 text-xs font-semibold text-(--brand-text)">
                {activeTrial
                  ? `Your 7-day NiZ Plus Free Trial is active (${trialDaysLeft} day${trialDaysLeft === 1 ? '' : 's'} remaining) across all 14 courses.`
                  : 'Your account already has active NiZ Plus / Team access across all 14 courses.'}
              </div>
            )}

            {trialMessage && (
              <div
                role="status"
                className="mt-4 max-w-xl mx-auto rounded-xl bg-emerald-50 border border-emerald-200 px-5 py-3 text-xs font-semibold text-emerald-800"
              >
                {trialMessage}{' '}
                <Link
                  href={courseParam ? `/?enroll=${encodeURIComponent(courseParam)}` : '/'}
                  className="underline font-bold ms-1"
                >
                  {t('openCourses')}
                </Link>
              </div>
            )}

            {checkoutError && (
              <div
                role="alert"
                className="mt-6 max-w-xl mx-auto rounded-xl bg-red-50 border border-red-200 px-5 py-3 text-xs font-semibold text-red-700"
              >
                {checkoutError}
              </div>
            )}
          </div>
        </section>

        {/* JOLT Guided 3-Question Recommender + Single Highlighted Plan Spotlight */}
        <section className="py-16 bg-(--bg-canvas) border-b border-(--border-hairline)">
          <div className="max-w-[1200px] mx-auto px-6 space-y-10">
            <JoltPlanRecommender
              mode="pricing"
              currency={currency}
              onApplyRecommendation={(sku) =>
                setOverrideInterval(sku === 'pro_monthly' ? 'monthly' : 'annual')
              }
            />

            <div id="plan-spotlight" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Primary Highlighted NiZ Plus Card (7 Columns) */}
              <PixelCard
                data-testid="pricing-card-pro"
                theme="light"
                colors={['#2F5BFF', '#2F5BFF', '#D4F53C', '#D4F53C']}
                glowColor="#2F5BFF"
                shape="square"
                origin="pointer"
                gap={6}
                pixelSize={2.4}
                speed={38}
                revealDuration={620}
                spotlight={0.55}
                glow={0.45}
                opacity={0.38}
                fade={0.72}
                trigger="hover"
                radius={20}
                clickPulse
                intro
                noFocus
                style={
                  {
                    '--pixel-card-edge': 'rgba(47,91,255, 0.55)',
                    '--pixel-card-edge-active': 'rgba(47,91,255, 0.92)',
                  } as React.CSSProperties
                }
                className="lg:col-span-7 w-full h-full flex flex-col items-stretch justify-between gap-6 p-7 sm:p-9 text-(--ink-primary)"
              >
                <div className="w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.05em] text-(--brand-text)">
                      {activePlusPlan.id === joltRecommendation.recommendedSku
                        ? `${t('pricingRecommended')} · ${activePlusPlan.highlightLabel}`
                        : activePlusPlan.highlightLabel}
                    </p>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-(--ink-primary)">
                      <Sparkles className="w-3.5 h-3.5 text-(--brand-text)" />
                      <span>{t('pricingDaysFree')}</span>
                    </span>
                  </div>

                  <h2 className="mt-2 text-3xl font-extrabold text-(--ink-primary)">
                    {activePlusPlan.name}
                  </h2>
                <p className="mt-2 text-sm sm:text-base text-(--ink-muted) leading-relaxed">
                  {activePlusPlan.tagline}
                </p>

                <div className="mt-6 pb-6 border-b border-(--border-hairline) flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <div data-testid="discount-framing" className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-(--ink-faint)">
                        {t('standardAfterFounding')}
                      </span>
                      <span dir="ltr" className="niz-ltr text-lg font-extrabold text-(--ink-faint) line-through decoration-red-500 decoration-2 tabular-nums">
                        {formatMoney(activeStandard.usd, activeStandard.aed, currency)}
                      </span>
                      <span className="inline-flex items-center rounded-full bg-[#D4F53C] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#0B0F14]">
                        {t('savePercent', { pct: activeSavePct })}
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2.5">
                      <AttentionPulse changeKey={`${billingInterval}-${currency}`}>
                        <span dir="ltr" className="niz-ltr text-4xl sm:text-5xl font-extrabold text-(--ink-primary) tabular-nums">
                          <RollingNumber
                            value={currency === 'AED' ? activePlusPlan.priceAed : activePlusPlan.priceUsd}
                            prefix={currency === 'USD' ? '$' : ''}
                            suffix={currency === 'AED' ? ' AED' : ''}
                            duration={0.42}
                          />
                        </span>
                      </AttentionPulse>
                      <span className="text-xs sm:text-sm font-semibold text-(--ink-faint)">
                        {activePlusPlan.intervalLabel}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-(--ink-faint) tabular-nums">
                      <strong className="text-(--ink-primary)">
                        {billingInterval === 'annual'
                          ? `Equivalent to ${annualEffectiveMonthly(currency)}/month over 12 months · saves ${annualSavings(currency)} vs 12 Monthly payments`
                          : `Annual is ${formatPlanPrice(annualPlan, currency)} for 366 days — saves ${annualSavings(currency)} vs 12 Monthly payments`}
                      </strong>
                    </p>
                    <p className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-lg bg-(--bg-wash) px-2.5 py-1 text-xs font-extrabold text-(--brand-text) tabular-nums">
                        {t('youSave', { amount: activeSaveAmount })}
                      </span>
                      {billingInterval === 'annual' && (
                        <span dir="ltr" className="niz-ltr text-xs font-bold text-(--brand-text) tabular-nums">
                          ≈{annualEffectiveMonthly(currency)}/month
                        </span>
                      )}
                    </p>
                    <p className="mt-2 max-w-md text-[11px] leading-relaxed text-(--ink-faint)">
                      {t('discountFootnote')}
                    </p>
                  </div>
                  <p className="text-xs font-semibold text-(--brand-text) tabular-nums">
                    {t('pricingAllIncluded')}
                  </p>
                </div>

                <ul className="mt-6 space-y-3 text-sm text-(--ink-secondary)">
                  {activePlusPlan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-(--brand-text) mt-0.5 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="w-full pt-2 space-y-3">
                <div className="flex flex-col gap-2.5">
                  {!activeTrial && !trialClaimedBefore ? (
                    <button
                      type="button"
                      disabled={activatingTrial || loadingSku !== null}
                      onClick={() => void handleStartFreeTrial()}
                      data-testid="start-trial-btn"
                      className="squash-cta flex-1 min-h-[50px] py-3.5 px-6 rounded-full bg-[#2F5BFF] hover:bg-(--brand-primary-hover) text-white text-sm font-bold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(47,91,255,0.24)]"
                    >
                      <span>
                        {activatingTrial
                          ? t('ctaActivating')
                          : userId
                            ? t('ctaStartTrial')
                            : t('ctaSignUpTrial')}
                      </span>
                      <ArrowRight className="w-4 h-4 rtl:-scale-x-100" />
                    </button>
                  ) : (
                    <Link
                      href={courseParam ? `/?enroll=${encodeURIComponent(courseParam)}` : '/'}
                      className="squash-cta flex-1 min-h-[50px] py-3.5 px-6 rounded-full bg-[#D4F53C] hover:bg-[#D4F53C] text-[#0B0F14] text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm"
                    >
                      <span>
                        {activeTrial
                          ? t('ctaTrialActive', { days: trialDaysLeft })
                          : t('ctaPlusActive')}
                      </span>
                      <ArrowRight className="w-4 h-4 rtl:-scale-x-100" />
                    </Link>
                  )}

                  <button
                    type="button"
                    disabled={loadingSku !== null || activatingTrial}
                    onClick={() => void handleCheckout(activePlusPlan.id)}
                    data-testid="checkout-btn-pro"
                    className="tactile-press self-start min-h-[44px] py-2 px-4 rounded-full border border-(--border-strong) bg-(--bg-surface) hover:border-[#2F5BFF] hover:text-(--brand-text) text-(--ink-muted) text-xs font-semibold cursor-pointer disabled:opacity-60 inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
                  >
                    <span>
                      {loadingSku === activePlusPlan.id
                        ? t('ctaRedirecting')
                        : t('ctaPayNow', {
                            price: formatPlanPrice(activePlusPlan, currency),
                            duration: activePlusPlan.durationLabel,
                          })}
                    </span>
                  </button>
                </div>

                <AnimatePresence initial={false}>
                  {activatingTrial && (
                    <LaborIllusionStepper
                      steps={TRIAL_ACTIVATION_STEPS}
                      activeStep={trialStep}
                      title="Activating your 7-day trial"
                    />
                  )}
                </AnimatePresence>

                <p className="text-xs font-medium text-(--ink-secondary)">
                  {t('pricingFreeTrialNote')}
                </p>
                <p className="text-xs text-(--ink-muted)">
                  Questions before you pay, or claiming the coaching
                  promise? Email{' '}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="font-semibold text-(--brand-text) hover:underline break-all"
                  >
                    {SUPPORT_EMAIL}
                  </a>
                  .
                </p>
                <p className="text-xs text-(--ink-faint) leading-relaxed">
                  {TRIAL_TERMS} {PAID_TERMS}
                </p>
              </div>
            </PixelCard>

            {/* Right: what's included + coaching promise */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="rounded-2xl bg-(--bg-surface) border border-(--border-hairline) p-6 sm:p-7 shadow-xs space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-[0.06em] text-(--brand-text)">
                    {t('pricingIncludesEyebrow')}
                  </p>
                </div>
                <h3 className="text-lg font-extrabold text-(--ink-primary)">
                  {t('pricingIncludesH3')}
                </h3>

                <ul className="space-y-2.5 text-xs sm:text-sm text-(--ink-secondary)">
                  <li className="flex items-start justify-between gap-3 pb-2.5 border-b border-(--border-hairline)">
                    <span className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-(--brand-text) mt-0.5 shrink-0" />
                      <span>{t('pricingIncludesAll')}</span>
                    </span>
                  </li>
                  {INCLUDED_TEMPLATES.map((bonus) => (
                    <li
                      key={bonus.id}
                      className="flex items-start justify-between gap-3 pb-2.5 border-b border-(--border-hairline) last:border-b-0 last:pb-0"
                    >
                      <span className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-(--brand-text) mt-0.5 shrink-0" />
                        <span>{bonus.title}</span>
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 border-t border-(--border-hairline) flex items-center justify-between text-xs font-bold">
                  <span className="text-(--ink-muted)">{t('pricingPriceAfterTrial')}</span>
                  <AttentionPulse changeKey={`${billingInterval}-${currency}-stack`}>
                    <span dir="ltr" className="niz-ltr text-(--brand-text) tabular-nums px-1">
                      <RollingNumber
                        value={currency === 'AED' ? activePlusPlan.priceAed : activePlusPlan.priceUsd}
                        prefix={currency === 'USD' ? '$' : ''}
                        suffix={currency === 'AED' ? ' AED' : ''}
                        duration={0.38}
                      />{' '}
                      {t(billingInterval === 'annual' ? 'per366Days' : 'per31Days')}
                    </span>
                  </AttentionPulse>
                </div>
              </div>

              <div
                data-testid="pricing-guarantee-box"
                className="flex-1 rounded-2xl bg-(--bg-surface) border-2 border-[#D4F53C]/75 p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.05em] text-(--ink-primary)">
                    <ShieldCheck className="w-4 h-4 text-(--brand-text) shrink-0" />
                    <span>{CAPSTONE_SHIP_GUARANTEE.badgeLabel}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-extrabold text-(--ink-primary)">
                    {CAPSTONE_SHIP_GUARANTEE.headline}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-(--ink-muted) leading-relaxed">
                    {CAPSTONE_SHIP_GUARANTEE.shortPromise}
                  </p>
                </div>

                  <ul className="space-y-1.5 text-xs text-(--ink-secondary)">
                    {CAPSTONE_SHIP_GUARANTEE.conditions.map((cond) => (
                      <li key={cond} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-(--brand-text) mt-0.5 shrink-0" />
                        <span>{cond}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="text-[11px] font-medium text-(--ink-faint) pt-1">
                    {BECAUSE_RATIONALES.guaranteeNote}
                  </p>
                </div>
              </div>
            </div>


            {/* Grouped comparison: who each plan is for (Section 6) */}
            <div
              data-testid="pricing-comparison"
              className="rounded-2xl bg-(--bg-surface) border border-(--border-hairline) p-6 sm:p-7 shadow-xs space-y-6"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-(--brand-text)">
                  {t('compareEyebrow')}
                </p>
                <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-(--ink-primary)">
                  {t('compareH2')}
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-(--ink-muted) leading-relaxed">
                  {t('compareLede', { currency })}
                </p>
              </div>

              {(
                [
                  {
                    headingKey: 'compareIndividuals',
                    testId: 'pricing-group-individuals',
                    plans: [monthlyPlan, annualPlan, singleCoursePlan, trackBundlePlan, PRICING_PLANS.certificate_offer],
                  },
                  {
                    headingKey: 'compareTeams',
                    testId: 'pricing-group-teams',
                    plans: [teamPlan],
                  },
                ] as const
              ).map((group) => (
                <div key={group.testId} data-testid={group.testId} className="space-y-2">
                  <h3 className="text-sm font-extrabold text-(--ink-primary)">{t(group.headingKey)}</h3>
                  <div className="hidden md:grid md:grid-cols-[1.1fr_1.7fr_0.9fr_1fr] gap-4 px-4 text-[11px] font-bold uppercase tracking-[0.05em] text-(--ink-faint)">
                    <span>{t('compareColPlan')}</span>
                    <span>{t('compareColWho')}</span>
                    <span>{t('compareColPrice')}</span>
                    <span>{t('compareColDuration')}</span>
                  </div>
                  {group.plans.map((plan) => (
                    <div
                      key={plan.id}
                      data-testid={`plan-compare-${plan.id}`}
                      className="grid gap-1.5 md:grid-cols-[1.1fr_1.7fr_0.9fr_1fr] md:gap-4 rounded-xl border border-(--border-hairline) bg-(--bg-canvas) px-4 py-3.5 text-sm"
                    >
                      <span className="font-extrabold text-(--ink-primary)">{plan.name}</span>
                      <span className="text-xs sm:text-sm text-(--ink-muted) leading-relaxed">
                        {plan.whoFor}
                      </span>
                      <span className="font-bold text-(--ink-primary) tabular-nums">
                        {(() => {
                          const std = standardFor(plan.id);
                          if (!std) {
                            return (
                              <span dir="ltr" className="niz-ltr">
                                {formatPlanPrice(plan, currency)}
                              </span>
                            );
                          }
                          const founding =
                            currency === 'AED' ? plan.priceAed : plan.priceUsd;
                          const standard =
                            currency === 'AED' ? std.aed : std.usd;
                          const pct = Math.round(
                            ((standard - founding) / standard) * 100
                          );
                          return (
                            <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <span className="text-[10px] font-bold uppercase tracking-[0.05em] text-(--ink-faint)">
                                {t('standardAfterFounding')}
                              </span>
                              <span dir="ltr" className="niz-ltr text-(--ink-faint) line-through decoration-red-500 decoration-2">
                                {formatMoney(std.usd, std.aed, currency)}
                              </span>
                              <span dir="ltr" className="niz-ltr">
                                {formatPlanPrice(plan, currency)}
                              </span>
                              <span className="inline-flex items-center rounded-full bg-[#D4F53C] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#0B0F14]">
                                {t('savePercent', { pct })}
                              </span>
                            </span>
                          );
                        })()}
                      </span>
                      <span className="text-xs sm:text-sm text-(--ink-secondary)">
                        {plan.durationLabel} · {t('compareNoAutoRenew')}
                      </span>
                    </div>
                  ))}
                  {group.testId === 'pricing-group-teams' && (
                    <div
                      data-testid="plan-compare-free-lookup"
                      className="grid gap-1.5 md:grid-cols-[1.1fr_1.7fr_0.9fr_1fr] md:gap-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3.5 text-sm"
                    >
                      <span className="font-extrabold text-(--ink-primary)">
                        {t('compareCertLookup')}
                      </span>
                      <span className="text-xs sm:text-sm text-(--ink-muted) leading-relaxed">
                        {t('compareCertWho')}{' '}
                        <Link href="/verify" className="font-bold text-(--brand-text) hover:underline">
                          {t('compareCertCta')}
                        </Link>
                      </span>
                      <span className="font-bold text-emerald-700">{t('compareFree')}</span>
                      <span className="text-xs sm:text-sm text-(--ink-secondary)">{t('compareAlwaysFree')}</span>
                    </div>
                  )}
                </div>
              ))}

              <div
                id="pricing-terms"
                data-testid="pricing-terms"
                className="rounded-xl border border-(--border-hairline) bg-(--bg-canvas) px-4 py-4 space-y-2 text-xs sm:text-sm text-(--ink-secondary) leading-relaxed"
              >
                <p className="font-extrabold text-(--ink-primary)">{t('termsH')}</p>
                <p>{TRIAL_TERMS}</p>
                <p>{PAID_TERMS}</p>
                <p>{CHECKOUT_TAX_TERMS}</p>
                <p>{t(currency === 'AED' ? 'foundingTermsAed' : 'foundingTermsUsd')}</p>
                <p>{REFUND_TERMS}</p>
              </div>
            </div>

            {/* How grading / certificate lookup actually work */}
            <div
              data-testid="pricing-rigor-standard"
              className="rounded-2xl bg-(--bg-surface) border border-(--border-hairline) p-6 sm:p-7 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-(--brand-text)">
                  {t('rigorEyebrow')}
                </p>
                <span className="text-xs font-bold text-(--ink-primary)">
                  {t('rigorNote')}
                </span>
              </div>
              <div className="grid md:grid-cols-3 gap-5">
                {CREDENTIAL_RIGOR_PILLARS.map((pillar) => (
                  <div key={pillar.id} className="space-y-1">
                    <p className="text-xs sm:text-sm font-extrabold text-(--ink-primary) flex items-start gap-2">
                      <ShieldCheck className="w-4 h-4 text-(--brand-text) mt-0.5 shrink-0" />
                      <span>{pillar.title}</span>
                    </p>
                    <p className="text-xs text-(--ink-muted) leading-relaxed ps-6">
                      {pillar.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* JOLT Interactive Hesitation Check-In & Tailored Safety Nets */}
            <JoltHesitationCheckIn
              variant="panel"
              coursePreviewHref={
                courseParam
                  ? `/courses/${getCourseSummaryById(courseParam)?.slug ?? courseParam}/lesson/1`
                  : '/courses'
              }
              onStartTrial={() => void handleStartFreeTrial()}
              trialLoading={activatingTrial}
              alreadyClaimedTrial={Boolean(activeTrial || trialClaimedBefore)}
            />
          </div>
        </section>

        {/* Secondary SKUs (Single Course, Track Bundle, Team) collapsed by default */}
        <section id="business" className="py-12 sm:py-16 bg-(--bg-surface)">
          <div className="max-w-[1200px] mx-auto px-6">
            <div className="rounded-2xl bg-(--bg-canvas) border border-(--border-hairline) p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-(--brand-text)">
                  {t('secondaryEyebrow')}
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-[-0.02em] text-(--ink-primary) text-balance">
                  {t('secondaryH2')}
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-(--ink-muted)">
                  {t('secondaryLede')}
                </p>
              </div>

              <button
                type="button"
                aria-expanded={showSecondaryPlans}
                onClick={() => setShowSecondaryPlans((open) => !open)}
                data-testid="toggle-secondary-plans-btn"
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full border border-(--border-strong) bg-(--bg-surface) hover:border-[#2F5BFF] hover:text-(--brand-text) text-(--ink-primary) text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <span>
                  {showSecondaryPlans ? t('secondaryHide') : t('secondaryShow')}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showSecondaryPlans ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            <AnimatePresence initial={false}>
              {showSecondaryPlans && (
                <motion.div
                  data-testid="secondary-plans-drawer"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={SPRING_CRITICALLY_DAMPED}
                  className="mt-8 space-y-8"
                >
                  {/* One-Time Individual Options: Single Course & Career Pathway Bundle */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div
                      id="single-course-plan"
                      data-testid="single-course-plan"
                      className={`scroll-mt-24 rounded-2xl bg-(--bg-canvas) border p-6 flex flex-col justify-between gap-4 ${
                        preselectedCourse
                          ? 'border-[#2F5BFF] ring-2 ring-[#2F5BFF]/25'
                          : 'border-(--border-hairline)'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-[0.04em] text-(--brand-text)">
                          {t('onePaymentLifetime')}
                        </p>
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-xl font-extrabold text-(--ink-primary)">
                            {singleCoursePlan.name}
                          </h3>
                          <span dir="ltr" className="niz-ltr text-2xl font-extrabold text-(--ink-primary) tabular-nums">
                            {formatPlanPrice(singleCoursePlan, currency)}
                          </span>
                        </div>
                        <p className="text-xs text-(--ink-muted)">{singleCoursePlan.tagline}</p>
                        <p className="text-xs text-(--ink-muted)">
                          {singleCoursePlan.whoFor} One payment, lifetime access —
                          nothing to renew. 30-day final-project coaching promise
                          (conditions apply).
                        </p>
                        {preselectedCourse && (
                          <p
                            data-testid="preselected-course-note"
                            className="rounded-lg bg-(--bg-wash) border border-[#2F5BFF]/25 px-3 py-2 text-xs font-semibold text-(--brand-text)"
                          >
                            Preselected from the course page: {preselectedCourse.title} —{' '}
                            {formatPlanPrice(singleCoursePlan, currency)} one payment,
                            lifetime access.
                          </p>
                        )}
                        <div>
                          <label htmlFor="single-course-select" className="block text-[11px] font-bold text-(--ink-secondary) mb-1">
                            {t('selectCourse')}
                          </label>
                          <select
                            id="single-course-select"
                            value={selectedSingleCourseId}
                            onChange={(e) => {
                              setSelectedSingleCourseId(e.target.value);
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-(--bg-surface) border border-(--border-strong) text-xs font-semibold text-(--ink-primary)"
                          >
                            {COURSE_CATALOG.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={loadingSku !== null}
                        onClick={() =>
                          void handleCheckout('single_course', { courseId: selectedSingleCourseId })
                        }
                        data-testid="checkout-btn-single-course"
                        className="tactile-press w-full min-h-[44px] py-2.5 px-4 rounded-full border border-(--border-strong) bg-(--bg-surface) hover:border-[#2F5BFF] hover:text-(--brand-text) text-(--ink-muted) text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
                      >
                        {loadingSku === 'single_course'
                          ? t('ctaRedirecting')
                          : t('ctaPayOnceLifetime', {
                              price: formatPlanPrice(singleCoursePlan, currency),
                            })}
                      </button>
                    </div>

                    <div className="rounded-2xl bg-(--bg-canvas) border border-(--border-hairline) p-6 flex flex-col justify-between gap-4">
                      <div className="space-y-2.5">
                        <p className="text-xs font-bold uppercase tracking-[0.04em] text-(--brand-text)">
                          {trackBundlePlan.highlightLabel}
                        </p>
                        <div className="flex items-baseline justify-between gap-3">
                          <h3 className="text-xl font-extrabold text-(--ink-primary)">
                            {trackBundlePlan.name}
                          </h3>
                          <span dir="ltr" className="niz-ltr text-2xl font-extrabold text-(--ink-primary) tabular-nums">
                            {formatPlanPrice(trackBundlePlan, currency)}
                          </span>
                        </div>
                        <p className="text-xs text-(--ink-muted)">{trackBundlePlan.tagline}</p>
                        <p className="text-xs text-(--ink-muted)">
                          {trackBundlePlan.whoFor} One payment, lifetime access —
                          nothing to renew. 30-day final-project coaching promise
                          (conditions apply).
                        </p>
                        <div>
                          <label htmlFor="track-bundle-select" className="block text-[11px] font-bold text-(--ink-secondary) mb-1">
                            {t('selectPathway')}
                          </label>
                          <select
                            id="track-bundle-select"
                            value={selectedTrackBundle}
                            onChange={(e) => {
                              setSelectedTrackBundle(e.target.value as DisciplineTrack);
                            }}
                            className="w-full px-3 py-2 rounded-xl bg-(--bg-surface) border border-(--border-strong) text-xs font-semibold text-(--ink-primary)"
                          >
                            {TRACK_BUNDLES.map((tb) => (
                              <option key={tb.track} value={tb.track}>
                                {tb.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={loadingSku !== null}
                        onClick={() =>
                          void handleCheckout('track_bundle', { trackId: selectedTrackBundle })
                        }
                        data-testid="checkout-btn-track-bundle"
                        className="tactile-press w-full min-h-[44px] py-2.5 px-4 rounded-full border border-(--border-strong) bg-(--bg-surface) hover:border-[#2F5BFF] hover:text-(--brand-text) text-(--ink-muted) text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
                      >
                        {loadingSku === 'track_bundle'
                          ? t('ctaRedirecting')
                          : t('ctaPayOnceLifetime', {
                              price: formatPlanPrice(trackBundlePlan, currency),
                            })}
                      </button>
                    </div>
                  </div>

            <div className="grid lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-6 items-stretch">
                {/* Team 5-Seat Plan */}
                <PixelCard
                  data-testid="pricing-card-team"
                  theme="light"
                  colors={['#2F5BFF', '#2F5BFF', '#D4F53C']}
                  glowColor="#2F5BFF"
                  shape="square"
                  origin="pointer"
                  gap={7}
                  pixelSize={2.2}
                  speed={32}
                  revealDuration={580}
                  spotlight={0.5}
                  glow={0.38}
                  opacity={0.34}
                  fade={0.74}
                  trigger="hover"
                  radius={18}
                  clickPulse
                  intro
                  introDelay={90}
                  noFocus
                  className="w-full h-full flex flex-col items-stretch justify-between gap-4 p-6"
                >
                  <div className="w-full">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-(--brand-text)">
                      <Users className="w-4 h-4 text-(--brand-text)" />
                      <span>{teamPlan.highlightLabel}</span>
                    </div>
                    <h3 className="mt-2 text-xl font-extrabold text-(--ink-primary)">
                      {teamPlan.name}
                    </h3>
                    <p className="mt-2 text-2xl font-extrabold text-(--ink-primary) tabular-nums">
                      <AttentionPulse changeKey={`team-${currency}`}>
                        <RollingNumber
                          value={currency === 'AED' ? teamPlan.priceAed : teamPlan.priceUsd}
                          prefix={currency === 'USD' ? '$' : ''}
                          suffix={currency === 'AED' ? ' AED' : ''}
                          duration={0.38}
                        />
                      </AttentionPulse>
                      <span className="text-xs font-normal text-(--ink-faint) ml-1.5">
                        one payment · 366 days
                      </span>
                    </p>
                    <p className="mt-1.5 text-xs text-(--ink-muted)">{teamPlan.whoFor}</p>
                    <ul className="mt-4 space-y-2 text-xs text-(--ink-secondary)">
                      {teamPlan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-(--brand-text) mt-0.5 shrink-0" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    disabled={loadingSku !== null}
                    onClick={() => void handleCheckout('team_5_seats')}
                    data-testid="checkout-btn-team"
                    className="tactile-press mt-2 w-full min-h-[44px] py-2.5 px-4 rounded-full border border-(--border-strong) bg-(--bg-surface) hover:border-[#2F5BFF] hover:text-(--brand-text) text-(--ink-muted) text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
                  >
                    {loadingSku === 'team_5_seats'
                      ? t('ctaRedirecting')
                      : t('ctaPayTeam', { price: formatPlanPrice(teamPlan, currency) })}
                  </button>
                </PixelCard>

              </div>

              {/* Custom B2B Team / Hiring Partner Form */}
              <form
                onSubmit={handleTeamInquirySubmit}
                data-testid="b2b-inquiry-form"
                className="lg:col-span-5 rounded-2xl bg-(--bg-canvas) border border-(--border-hairline) text-(--ink-primary) p-6 sm:p-7 shadow-sm space-y-4"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-(--brand-text)">
                  <Building2 className="w-4 h-4 text-(--brand-text)" />
                  <span>Custom Cohort or Hiring Partnership</span>
                </div>
                <h3 className="text-lg font-extrabold text-(--ink-primary)">
                  Need 10+ seats for your team?
                </h3>

                <div>
                  <label htmlFor="b2b-company" className="block text-xs font-bold mb-1">
                    Company Name
                  </label>
                  <input
                    id="b2b-company"
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Engineering LLC"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-strong) text-sm text-(--ink-primary) focus:outline-none focus:border-[#2F5BFF]"
                  />
                </div>

                <div>
                  <label htmlFor="b2b-email" className="block text-xs font-bold mb-1">
                    Work Email
                  </label>
                  <input
                    id="b2b-email"
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="hiring@company.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-strong) text-sm text-(--ink-primary) focus:outline-none focus:border-[#2F5BFF]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="b2b-plan" className="block text-xs font-bold mb-1">
                      Focus Area
                    </label>
                    <select
                      id="b2b-plan"
                      value={planInterest}
                      onChange={(e) =>
                        setPlanInterest(
                          e.target.value as
                            | 'team_seats'
                            | 'enterprise_bundle'
                        )
                      }
                      className="w-full px-3 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-strong) text-xs font-semibold text-(--ink-primary)"
                    >
                      <option value="team_seats">Team Upskilling Seats</option>
                      <option value="enterprise_bundle">Team + Hiring Bundle</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="b2b-size" className="block text-xs font-bold mb-1">
                      Seat Count
                    </label>
                    <input
                      id="b2b-size"
                      type="number"
                      min={1}
                      max={5000}
                      value={teamSize}
                      onChange={(e) => setTeamSize(Number(e.target.value) || 5)}
                      className="w-full px-3 py-2.5 rounded-xl bg-(--bg-surface) border border-(--border-strong) text-sm text-(--ink-primary) tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="b2b-notes" className="block text-xs font-bold mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    id="b2b-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Target pathways, onboarding timeline, or recruiting roles..."
                    className="w-full px-3.5 py-2 rounded-xl bg-(--bg-surface) border border-(--border-strong) text-xs text-(--ink-primary) focus:outline-none focus:border-[#2F5BFF]"
                  />
                </div>

                {inquiryError && (
                  <p role="alert" className="text-xs font-semibold text-red-700">
                    {inquiryError}
                  </p>
                )}
                {inquiryMessage && (
                  <p role="status" className="text-xs font-semibold text-emerald-700">
                    {inquiryMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={inquirySubmitting}
                  className="tactile-press w-full min-h-[44px] py-3 rounded-full border border-(--border-strong) bg-(--bg-surface) hover:border-[#2F5BFF] hover:text-(--brand-text) text-(--ink-muted) text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
                >
                  {inquirySubmitting ? 'Submitting Inquiry...' : 'Request Custom Team Proposal'}
                </button>
              </form>
            </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

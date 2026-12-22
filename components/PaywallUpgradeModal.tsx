'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useCurrency } from '@/lib/use-currency';
import { AnimatePresence, motion } from 'motion/react';
import { Award, CheckCircle2, CreditCard, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Course } from '@/lib/curriculum-types';
import {
  APEX_PLUS_TRIAL_DAYS,
  PRICING_PLANS,
  formatPlanPrice,
  hasClaimedSevenDayTrial,
  type BillingCurrency,
  type EntitlementGrant,
  type PlanSkuId,
} from '@/lib/pricing';
import { CAPSTONE_SHIP_GUARANTEE } from '@/lib/included-templates';
import {
  computeJoltRecommendation,
  useJoltProfile,
} from '@/lib/jolt-conversion';
import {
  activateSevenDayTrial,
  getLocalPreviewSession,
  initiateZiinaCheckout,
  type EnrollmentRecord,
} from '@/lib/storage';
import {
  BECAUSE_RATIONALES,
  computeCourseEndowment,
} from '@/lib/marketing-principles';
import {
  AttentionPulse,
  FluidSheet,
  LaborIllusionStepper,
  RollingNumber,
  SPRING_CRITICALLY_DAMPED,
} from './FluidPrimitives';
import { JoltHesitationCheckIn } from './JoltHesitationCheckIn';

const PAYWALL_TRIAL_STEPS = [
  { id: 'verify', label: 'Verifying learner account status' },
  { id: 'unlock', label: 'Unlocking Lessons 04–12 and templates' },
  { id: 'activate', label: 'Activating 7-day free trial (nothing due today)' },
];

interface PaywallUpgradeModalProps {
  course: Course;
  reason: 'lessons' | 'certificate';
  lockedLessonNumber?: string;
  userId?: string | null;
  learnerName?: string | null;
  enrollment?: EnrollmentRecord;
  entitlementGrants?: EntitlementGrant[];
  onTrialActivated?: (grant: EntitlementGrant) => void;
  onClose: () => void;
}

export function PaywallUpgradeModal({
  course,
  reason,
  lockedLessonNumber,
  userId,
  learnerName,
  enrollment,
  entitlementGrants = [],
  onTrialActivated,
  onClose,
}: PaywallUpgradeModalProps) {
  const [joltProfile] = useJoltProfile();
  const joltRecommendation = computeJoltRecommendation(joltProfile);
  const endowment = computeCourseEndowment(enrollment, course, learnerName);
  const [currency, setCurrency] = useCurrency();
  const [interval, setInterval] = useState<'annual' | 'monthly'>(() =>
    joltRecommendation.recommendedSku === 'pro_monthly' ? 'monthly' : 'annual'
  );
  const [loadingSku, setLoadingSku] = useState<PlanSkuId | null>(null);
  const [startingTrial, setStartingTrial] = useState(false);
  const [trialStep, setTrialStep] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const proAnnual = PRICING_PLANS.pro_annual;
  const proMonthly = PRICING_PLANS.pro_monthly;
  const selectedPlan = interval === 'annual' ? proAnnual : proMonthly;
  const alreadyClaimedTrial = hasClaimedSevenDayTrial(entitlementGrants);

  const handleStartTrial = async () => {
    setErrorMsg(null);
    const previewSession = getLocalPreviewSession();
    const resolvedUserId = userId ?? previewSession?.userId ?? null;
    if (!resolvedUserId) {
      setErrorMsg('Please sign in or create a free account to activate your 7-day trial.');
      return;
    }

    setTrialStep(0);
    setStartingTrial(true);
    try {
      const res = await activateSevenDayTrial({
        previewUserId: resolvedUserId.startsWith('preview_') ? resolvedUserId : null,
      });

      if (!res.ok || !res.entitlement) {
        setErrorMsg(res.error || 'Unable to start your 7-day free trial.');
        return;
      }

      onTrialActivated?.(res.entitlement);
      onClose();
    } finally {
      setStartingTrial(false);
    }
  };

  useEffect(() => {
    if (!startingTrial) return;
    const t1 = window.setTimeout(() => setTrialStep(1), 180);
    const t2 = window.setTimeout(() => setTrialStep(2), 360);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [startingTrial]);

  const handleCheckout = async (skuId: PlanSkuId) => {
    setErrorMsg(null);
    setLoadingSku(skuId);

    const previewSession = getLocalPreviewSession();
    const resolvedPreviewId =
      userId && userId.startsWith('preview_')
        ? userId
        : previewSession?.userId ?? null;

    try {
      const result = await initiateZiinaCheckout({
        skuId,
        currency,
        courseId: course.id,
        previewUserId: resolvedPreviewId,
      });

      if (!result.ok || !result.checkoutUrl) {
        setErrorMsg(result.error || 'Unable to launch Ziina Checkout.');
        return;
      }

      window.location.assign(result.checkoutUrl);
    } finally {
      setLoadingSku(null);
    }
  };

  return (
    <FluidSheet
      onClose={onClose}
      ariaLabelledBy="paywall-modal-title"
      maxWidthClass="max-w-2xl"
      transformOrigin="center center"
    >
      <div className="px-6 pt-3 pb-6 sm:px-8 border-b border-slate-200 bg-[#FFFFFF]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.05em] text-[#2F5BFF]">
              {reason === 'certificate'
                ? 'NiZ Plus · Verified Certificates'
                : `NiZ Plus · Unlock Lessons 04–12 in ${course.title}`}
            </p>
            <h2
              id="paywall-modal-title"
              className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#0B0F14]"
            >
              {reason === 'certificate'
                ? `Start your ${APEX_PLUS_TRIAL_DAYS}-day free trial to earn certificates`
                : `Unlock Lesson ${lockedLessonNumber ?? '04'} & all 14 courses free for ${APEX_PLUS_TRIAL_DAYS} days`}
            </h2>
            <p className="mt-2 text-sm text-[#46536A] leading-relaxed">
              Get immediate access to all 14 project-based courses, the portfolio templates and
              checklists, and unlimited verified certificates. The trial needs a free
              account but no card upfront, and simply expires after 7 days with no charge.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close upgrade options"
            className="tactile-press p-2 rounded-full bg-slate-200/70 hover:bg-slate-200 text-[#0B0F14] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EEF2F9] border border-slate-200">
              <button
                type="button"
                onClick={() => setInterval('annual')}
                className={`relative px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  interval === 'annual'
                    ? 'text-white'
                    : 'text-[#46536A] hover:text-[#0B0F14]'
                }`}
              >
                {interval === 'annual' && (
                  <motion.span
                    layoutId="paywall-interval-pill"
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-md bg-[#2F5BFF] shadow-xs"
                  />
                )}
                <span className="relative z-10">Annual · Founding price</span>
              </button>
              <button
                type="button"
                onClick={() => setInterval('monthly')}
                className={`relative px-3 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                  interval === 'monthly'
                    ? 'text-white'
                    : 'text-[#46536A] hover:text-[#0B0F14]'
                }`}
              >
                {interval === 'monthly' && (
                  <motion.span
                    layoutId="paywall-interval-pill"
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-md bg-[#2F5BFF] shadow-xs"
                  />
                )}
                <span className="relative z-10">Monthly</span>
              </button>
            </div>

            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EEF2F9] border border-slate-200">
              {(['USD', 'AED'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrency(curr)}
                  className={`relative px-2.5 py-1 rounded-md text-xs font-bold cursor-pointer transition-colors ${
                    currency === curr
                      ? 'text-[#0B0F14]'
                      : 'text-[#46536A] hover:text-[#0B0F14]'
                  }`}
                >
                  {currency === curr && (
                    <motion.span
                      layoutId="paywall-currency-pill"
                      transition={SPRING_CRITICALLY_DAMPED}
                      className="absolute inset-0 rounded-md bg-white shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{curr}</span>
                </button>
              ))}
            </div>
          </div>

          <span
            data-testid="paywall-calm-assurance"
            className="inline-flex items-center gap-1.5 text-xs text-[#5A6B84]"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#2F5BFF]" />
            <span>Self-paced · No card upfront · Trial expires, nothing to cancel</span>
          </span>
        </div>
      </div>

      <div data-sheet-body className="bg-white text-[#0B0F14] p-6 sm:p-8 space-y-5 overflow-y-auto">
        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-800"
          >
            {errorMsg}
          </div>
        )}

        {/* Endowment Effect: Learner Draft Ownership + Live Personalized Certificate Preview */}
        <div
          data-testid="paywall-endowment-preview"
          className="rounded-2xl bg-[#FFFFFF] border border-slate-200 p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#0B0F14]">
              Your Owned Draft Progress
            </span>
            <span className="font-semibold text-[#2F5BFF] tabular-nums">
              <RollingNumber value={endowment.completedLessons} duration={0.4} />/{endowment.totalLessons} Lessons ·{' '}
              <RollingNumber value={endowment.savedCodeLines} duration={0.45} /> Saved Code Lines ·{' '}
              <RollingNumber value={endowment.progressPct} suffix="%" duration={0.45} /> Complete
            </span>
          </div>

          {/* Live Personalized Certificate Draft Card */}
          <div className="rounded-xl bg-white border border-[#D4F53C]/75 p-4 flex items-center justify-between gap-4 shadow-2xs">
            <div className="min-w-0 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#2F5BFF]">
                Reserved Credential Draft · {course.track}
              </p>
              <p className="text-base font-extrabold text-[#0B0F14] truncate">
                {endowment.recipientName}
              </p>
              <p className="text-xs text-[#46536A] truncate">
                {course.title} — <span className="font-semibold text-[#0B0F14]">{course.capstoneTitle}</span>
              </p>
              <p className="text-[11px] font-mono text-[#5A6B84] truncate">
                Draft ID: {endowment.draftVerificationId} · 100-Pt Scoring checklist (&ge;80/100)
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#0B1A5C] border-2 border-[#D4F53C] text-[#2F5BFF] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Unified NiZ Plus Single-Offer Card */}
        <div
          data-testid="paywall-apex-plus"
          className="rounded-2xl bg-[#EEF2FF] border-2 border-[#2F5BFF] text-[#0B0F14] p-6 space-y-5 shadow-sm"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.05em] text-[#2F5BFF]">
                <Sparkles className="w-3.5 h-3.5 text-[#2F5BFF]" />
                <span>{selectedPlan.highlightLabel}</span>
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-[#0B0F14]">
                {selectedPlan.name}
              </h3>
            </div>

            <div className="text-left sm:text-right">
              <div className="flex items-baseline sm:justify-end gap-2">
                <p className="text-3xl font-extrabold text-[#0B0F14] tabular-nums">
                  <AttentionPulse changeKey={`${interval}-${currency}`}>
                    <RollingNumber
                      value={currency === 'AED' ? selectedPlan.priceAed : selectedPlan.priceUsd}
                      prefix={currency === 'USD' ? '$' : ''}
                      suffix={currency === 'AED' ? ' AED' : ''}
                      duration={0.38}
                    />
                  </AttentionPulse>
                  <span className="text-xs font-medium text-[#5A6B84] ml-1.5">
                    {interval === 'annual' ? 'one payment · 366 days' : 'one payment · 31 days'}
                  </span>
                </p>
              </div>
              <p className="text-[11px] font-semibold text-[#2F5BFF] tabular-nums">
                No card upfront · {APEX_PLUS_TRIAL_DAYS} days free, then it expires — pay only if you choose to
              </p>
            </div>
          </div>

          <ul className="space-y-2 text-xs sm:text-sm text-[#2A3444]">
            {selectedPlan.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#2F5BFF] mt-0.5 shrink-0" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5 pt-1">
            {!alreadyClaimedTrial && (
              <button
                type="button"
                disabled={startingTrial || loadingSku !== null}
                onClick={() => void handleStartTrial()}
                data-testid="paywall-start-trial"
                className="squash-cta w-full min-h-[48px] py-3 px-5 rounded-full bg-[#2F5BFF] hover:bg-[#0B1A5C] text-white text-sm font-bold cursor-pointer disabled:opacity-60 shadow-[0_8px_22px_rgba(47,91,255,0.22)]"
              >
                {startingTrial
                  ? 'Activating 7-Day Free Trial...'
                  : `Start ${APEX_PLUS_TRIAL_DAYS}-Day Free Trial`}
              </button>
            )}

            <AnimatePresence initial={false}>
              {startingTrial && (
                <LaborIllusionStepper
                  steps={PAYWALL_TRIAL_STEPS}
                  activeStep={trialStep}
                  title="Activating your 7-day trial"
                />
              )}
            </AnimatePresence>

            <button
              type="button"
              disabled={loadingSku !== null || startingTrial}
              onClick={() => handleCheckout(selectedPlan.id)}
              data-testid="paywall-checkout-pro-annual"
              className={`tactile-press w-full min-h-[44px] py-2.5 px-5 rounded-full text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors ${
                alreadyClaimedTrial
                  ? 'bg-[#2F5BFF] hover:bg-[#0B1A5C] text-white shadow-sm'
                  : 'border border-[#2F5BFF]/35 bg-white hover:bg-slate-50 text-[#2F5BFF]'
              }`}
            >
              {loadingSku === selectedPlan.id
                ? 'Connecting to Ziina...'
                : `Or pay once via Ziina · ${formatPlanPrice(selectedPlan, currency)} for ${
                    interval === 'annual' ? '366 days' : '31 days'
                  } (no auto-renewal)`}
            </button>

            <p className="text-[11px] text-[#2A3444] text-center font-medium">
              {reason === 'certificate'
                ? BECAUSE_RATIONALES.paywallCertificateGate
                : BECAUSE_RATIONALES.paywallLessonsGate}
            </p>
            <p className="text-[11px] text-[#46536A] text-center">
              {BECAUSE_RATIONALES.freeTrialCta}
            </p>
          </div>
        </div>

        {/* JOLT Compact Hesitation Resolver for FOMU */}
        <JoltHesitationCheckIn variant="compact" coursePreviewHref="/courses" />

        <div className="rounded-xl bg-[#FFFFFF] border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#2A3444]">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B0F14]">
            <ShieldCheck className="w-4 h-4 text-[#2F5BFF]" />
            <span>{CAPSTONE_SHIP_GUARANTEE.headline}</span>
          </span>
          <Link
            href={`/pricing?course=${encodeURIComponent(course.id)}&plan=single_course#single-course-plan`}
            className="font-bold text-[#2F5BFF] hover:underline"
          >
            View all plans and team options →
          </Link>
        </div>

        <div className="pt-1 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5A6B84]">
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-[#2F5BFF]" />
            <span>
              Paid access is a single payment on Ziina&rsquo;s hosted checkout and does not auto-renew — NiZ Academy never sees or stores your card details. No tax or fee is added in checkout; VAT treatment is not stated. No refund policy is published. 30-day final-project coaching promise (conditions apply); questions: team.nizofficial@gmail.com.
            </span>
          </span>
        </div>
      </div>
    </FluidSheet>
  );
}

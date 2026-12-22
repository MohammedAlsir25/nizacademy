'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Compass,
  Play,
  Sparkles,
} from 'lucide-react';
import type { CourseSummary } from '@/lib/curriculum-types';
import {
  JOLT_DOMAIN_OPTIONS,
  JOLT_GOAL_OPTIONS,
  JOLT_HOURS_OPTIONS,
  computeJoltRecommendation,
  useJoltProfile,
} from '@/lib/jolt-conversion';
import {
  PRICING_PLANS,
  formatPlanPrice,
  type BillingCurrency,
} from '@/lib/pricing';
import { AWSMD_EASE, useSafeReducedMotion } from './FluidPrimitives';

interface JoltPlanRecommenderProps {
  currency?: BillingCurrency;
  mode?: 'home' | 'pricing';
  onApplyRecommendation?: (sku: 'pro_annual' | 'pro_monthly', courseId: string) => void;
  onPreviewCourse?: (course: CourseSummary) => void;
}

export function JoltPlanRecommender({
  currency = 'USD',
  mode = 'home',
  onApplyRecommendation,
  onPreviewCourse,
}: JoltPlanRecommenderProps) {
  const prefersReducedMotion = useSafeReducedMotion();
  const [profile, setProfile] = useJoltProfile();

  const recommendation = useMemo(
    () => computeJoltRecommendation(profile),
    [profile]
  );

  const prescribedPlan = PRICING_PLANS[recommendation.recommendedSku];

  const handleUpdate = (patch: Partial<typeof profile>) => {
    const next = { ...profile, ...patch };
    setProfile(next);
    const nextRec = computeJoltRecommendation(next);
    onApplyRecommendation?.(nextRec.recommendedSku, nextRec.recommendedCourse.id);
  };

  return (
    <div
      data-testid="jolt-plan-recommender"
      className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-[0_12px_32px_rgba(11,15,20,0.05)]"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#2F5BFF]">
            Skip Guesswork · Narrow Your Choice in 3 Clicks
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-[#0B0F14] text-balance">
            Get one clear course and plan recommendation
          </h2>
          <p className="mt-2 text-sm text-[#46536A] leading-relaxed">
            Instead of comparing 14 courses and multiple plans on your own, answer three quick
            questions below. We will recommend the lowest-cost plan that matches your actual pace.
          </p>
        </div>

        <p className="text-xs font-semibold text-[#5A6B84] font-mono tabular-nums shrink-0">
          3-Step Guide · Instant Match
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Cols: 3 Interactive Questions */}
        <div className="lg:col-span-7 min-w-0 space-y-6">
          {/* Question 1 */}
          <div>
            <p className="text-xs font-extrabold text-[#0B0F14] mb-2.5">
              <span className="font-mono text-[#2F5BFF] mr-1.5 tabular-nums">01.</span>
              What outcome matters most right now?
            </p>
            <div
              role="radiogroup"
              aria-label="Primary learning goal"
              className="grid sm:grid-cols-3 gap-2.5"
            >
              {JOLT_GOAL_OPTIONS.map((opt) => {
                const selected = profile.goal === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleUpdate({ goal: opt.id })}
                    data-testid={`jolt-goal-${opt.id}`}
                    className={`tactile-press text-left min-h-[44px] rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EEF2FF] border-[#2F5BFF] text-[#0B0F14]'
                        : 'bg-[#FFFFFF] border-slate-200 hover:border-slate-300 text-[#2A3444]'
                    }`}
                  >
                    <p className="text-xs font-extrabold leading-snug">{opt.label}</p>
                    <p className="mt-1 text-[11px] text-[#5A6B84] leading-relaxed">
                      {opt.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 2 */}
          <div>
            <p className="text-xs font-extrabold text-[#0B0F14] mb-2.5">
              <span className="font-mono text-[#2F5BFF] mr-1.5 tabular-nums">02.</span>
              Which discipline matches your target role?
            </p>
            <div
              role="radiogroup"
              aria-label="Target career discipline"
              className="grid sm:grid-cols-3 gap-2.5"
            >
              {JOLT_DOMAIN_OPTIONS.map((opt) => {
                const selected = profile.domain === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleUpdate({ domain: opt.id })}
                    data-testid={`jolt-domain-${opt.id}`}
                    className={`tactile-press text-left min-h-[44px] rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EEF2FF] border-[#2F5BFF] text-[#0B0F14]'
                        : 'bg-[#FFFFFF] border-slate-200 hover:border-slate-300 text-[#2A3444]'
                    }`}
                  >
                    <p className="text-xs font-extrabold leading-snug">{opt.label}</p>
                    <p className="mt-1 text-[11px] text-[#5A6B84] leading-relaxed">
                      {opt.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 3 */}
          <div>
            <p className="text-xs font-extrabold text-[#0B0F14] mb-2.5">
              <span className="font-mono text-[#2F5BFF] mr-1.5 tabular-nums">03.</span>
              How much weekly study time can you realistically protect?
            </p>
            <div
              role="radiogroup"
              aria-label="Weekly study hours"
              className="grid sm:grid-cols-2 gap-2.5"
            >
              {JOLT_HOURS_OPTIONS.map((opt) => {
                const selected = profile.weeklyHours === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleUpdate({ weeklyHours: opt.id })}
                    data-testid={`jolt-hours-${opt.id}`}
                    className={`tactile-press text-left min-h-[44px] rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#EEF2FF] border-[#2F5BFF] text-[#0B0F14]'
                        : 'bg-[#FFFFFF] border-slate-200 hover:border-slate-300 text-[#2A3444]'
                    }`}
                  >
                    <p className="text-xs font-extrabold leading-snug">{opt.label}</p>
                    <p className="mt-1 text-[11px] text-[#5A6B84] leading-relaxed">
                      {opt.detail}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Definitive Single Recommendation Panel */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${recommendation.recommendedSku}-${recommendation.recommendedCourse.id}`}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: AWSMD_EASE }}
            data-testid="jolt-recommendation-output"
            className="lg:col-span-5 min-w-0 rounded-2xl bg-[#FFFFFF] border-2 border-[#2F5BFF] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.05em] text-[#2F5BFF]">
                <Compass className="w-4 h-4 text-[#2F5BFF]" />
                <span>Recommended Path</span>
              </span>
              <span className="text-xs font-bold text-[#0B0F14] tabular-nums">
                ~{recommendation.estimatedWeeks} weeks
              </span>
            </div>

            <div>
              <p className="text-xs font-semibold text-[#5A6B84]">
                Best-fit plan · {formatPlanPrice(prescribedPlan, currency)}{' '}
                {recommendation.recommendedSku === 'pro_annual'
                  ? 'one payment · 366 days'
                  : 'one payment · 31 days'}{' '}
                · does not auto-renew
              </p>
              <h3 className="mt-1 text-xl font-extrabold text-[#0B0F14] leading-snug">
                {prescribedPlan.name}
              </h3>
              <p className="mt-2 text-xs text-[#46536A] leading-relaxed">
                {recommendation.honestRationale}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#5A6B84] font-medium">Recommended Course</span>
                <span className="font-extrabold text-[#0B0F14] text-right">
                  {recommendation.recommendedCourse.title}
                </span>
              </div>
              <div className="flex items-start gap-2 text-[#2A3444]">
                <Clock className="w-3.5 h-3.5 text-[#2F5BFF] mt-0.5 shrink-0" />
                <span>{recommendation.scopeSummary}</span>
              </div>
              <div className="flex items-start gap-2 text-[#2A3444]">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mt-0.5 shrink-0" />
                <span>
                  Lesson 1 free, no sign-up · Lessons 2–3 free with an account · 7-day free trial (no card upfront, expires with no charge)
                </span>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              {mode === 'home' ? (
                <>
                  <Link
                    href={`/pricing?plan=${encodeURIComponent(recommendation.recommendedSku)}&course=${encodeURIComponent(recommendation.recommendedCourse.id)}#plan-spotlight`}
                    data-testid="jolt-recommender-pricing-link"
                    className="tactile-press w-full min-h-[44px] py-2.5 px-4 rounded-full bg-[#2F5BFF] hover:bg-[#0B1A5C] text-white text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-sm"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#D4F53C] shrink-0" />
                    <span className="truncate">See recommended plan</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>

                  {onPreviewCourse ? (
                    <button
                      type="button"
                      onClick={() => onPreviewCourse(recommendation.recommendedCourse)}
                      className="tactile-press w-full min-h-[44px] py-2 px-4 rounded-full border border-slate-300 bg-white hover:border-[#2F5BFF] text-[#0B0F14] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-3 h-3 fill-[#D4F53C] text-[#2F5BFF] shrink-0" />
                      <span className="truncate">
                        Try {recommendation.recommendedCourse.title} Lesson 1 Free
                      </span>
                    </button>
                  ) : (
                    <Link
                      href={`/courses/${recommendation.recommendedCourse.slug}/lesson/1`}
                      className="tactile-press w-full min-h-[44px] py-2 px-4 rounded-full border border-slate-300 bg-white hover:border-[#2F5BFF] text-[#0B0F14] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <Play className="w-3 h-3 fill-[#D4F53C] text-[#2F5BFF] shrink-0" />
                      <span className="truncate">
                        Try {recommendation.recommendedCourse.title} Lesson 1 Free
                      </span>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <a
                    href="#plan-spotlight"
                    onClick={() =>
                      onApplyRecommendation?.(
                        recommendation.recommendedSku,
                        recommendation.recommendedCourse.id
                      )
                    }
                    className="tactile-press w-full min-h-[44px] py-2.5 px-4 rounded-full border border-slate-300 bg-white hover:border-[#2F5BFF] hover:text-[#2F5BFF] text-[#46536A] text-xs font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span className="truncate">View {prescribedPlan.name}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </a>
                  <Link
                    href={`/courses/${recommendation.recommendedCourse.slug}/lesson/1`}
                    className="tactile-press w-full min-h-[44px] py-2 px-4 rounded-full border border-slate-300 bg-white hover:border-[#2F5BFF] text-[#0B0F14] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Play className="w-3 h-3 fill-[#D4F53C] text-[#2F5BFF] shrink-0" />
                    <span className="truncate">
                      Try {recommendation.recommendedCourse.title} Lesson 1 Free
                    </span>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

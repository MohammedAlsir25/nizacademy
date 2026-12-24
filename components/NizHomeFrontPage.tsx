'use client';

import React from 'react';
import Link from 'next/link';
import { COURSE_CATALOG } from '@/lib/catalog-index';
import { PRICING_PLANS } from '@/lib/pricing';
import { coursePath } from '@/lib/routes';
import type { CourseSummary } from '@/lib/curriculum-types';
import { useLang, type I18nKey } from '@/lib/i18n';

/**
 * NiZ Academy front page — Mohammed approved this design 22 Dec 2026
 * from the private preview (nizacademy-preview.html). Structure/look
 * match the preview; links, courses and prices are the real ones.
 * No private-preview banner in the product.
 */

const wrap = 'mx-auto w-full max-w-[1160px] px-5';
const limePill =
  'inline-block -rotate-2 rounded-full bg-[#D4F53C] px-3.5 py-1.5 text-[12.5px] font-black uppercase tracking-[0.07em] text-[#0B0F14]';
const hugeBase =
  'text-[clamp(40px,7vw,76px)] font-black tracking-[-0.03em]';

function categoryLabelKey(course: CourseSummary): I18nKey {
  if (course.track === 'Engineering, AI & Automation') {
    return /python|full-stack|typescript/i.test(course.title)
      ? 'catEngineering'
      : 'catAi';
  }
  if (course.track === 'Data, SQL & IT Operations') {
    return /support|cyber/i.test(course.title) ? 'catIt' : 'catData';
  }
  return /ui\/ux|design/i.test(course.title) ? 'catDesign' : 'catGrowth';
}

const CARD_STYLES = [
  'bg-[#2F5BFF] text-white',
  'bg-(--ink-surface) text-white',
  'bg-(--navy-surface) text-white',
  'border-2 border-(--border-hairline) bg-(--bg-surface) text-(--ink-primary) shadow-[0_14px_34px_rgba(11,26,92,0.10)]',
] as const;

const RUBRIC_BARS: Array<{ labelKey: I18nKey; score: string; width: string }> = [
  { labelKey: 'rubricArtefact', score: '34/40', width: '85%' },
  { labelKey: 'rubricCore', score: '27/30', width: '90%' },
  { labelKey: 'rubricBrief', score: '27/30', width: '90%' },
];

const STEPS: Array<{ nKey: I18nKey; titleKey: I18nKey; bodyKey: I18nKey }> = [
  { nKey: 'step1n', titleKey: 'step1t', bodyKey: 'step1b' },
  { nKey: 'step2n', titleKey: 'step2t', bodyKey: 'step2b' },
  { nKey: 'step3n', titleKey: 'step3t', bodyKey: 'step3b' },
  { nKey: 'step4n', titleKey: 'step4t', bodyKey: 'step4b' },
];

export function NizHomeFrontPage({
  onLaunchDemoCourse,
}: {
  onLaunchDemoCourse: () => void;
}) {
  const { t, isArabic } = useLang();
  // Arabic glyphs need more line-height than the tight Latin display
  // leading; tracking is neutralised globally in RTL (globals.css).
  const huge = `${hugeBase} ${isArabic ? 'leading-[1.25]' : 'leading-none'}`;
  const monthly = PRICING_PLANS.pro_monthly;
  const annual = PRICING_PLANS.pro_annual;
  const single = PRICING_PLANS.single_course;
  const pathway = PRICING_PLANS.track_bundle;

  return (
    <>
      {/* Hero — approved preview front page */}
      <section className="bg-(--bg-surface) pb-16 pt-11">
        <div className={`${wrap} grid items-center gap-9 min-[821px]:grid-cols-[1.15fr_0.85fr]`}>
          <div>
            <span className={limePill}>{t('heroPill')}</span>
            <h1
              className={`my-[18px] text-[clamp(52px,9.5vw,104px)] font-black tracking-[-0.035em] text-(--ink-primary) ${
                isArabic ? 'leading-[1.2]' : 'leading-[0.98]'
              }`}
            >
              {t('heroLearn')}
              <br />
              <span className="underline decoration-[#D4F53C] decoration-[0.09em] underline-offset-[0.06em]">
                {t('heroProve')}
              </span>
              <br />
              <span className="text-(--brand-text)">{t('heroHired')}</span>
            </h1>
            <p className="max-w-[560px] text-[19px] font-semibold text-(--ink-brand)">
              {t('heroSub')}
            </p>
            <div className="mt-[22px] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLaunchDemoCourse}
                data-testid="hero-try-lesson-free"
                className="tactile-press inline-flex min-h-[52px] items-center rounded-full bg-[#2F5BFF] px-7 py-4 text-[17px] font-black text-white hover:bg-(--brand-primary-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]"
              >
                {t('heroCtaStart')}
              </button>
              <span className="font-extrabold text-(--ink-brand)">
                {t('heroFounding', { price: monthly.priceAed })}
              </span>
              <a
                href="#sample-capstone"
                data-testid="hero-sample-capstone-anchor"
                className="inline-flex min-h-[52px] items-center rounded-full border-2 border-[#0B1A5C] px-6 py-3 text-[16px] font-black text-(--ink-brand) hover:bg-(--bg-wash) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]"
              >
                {t('heroSampleCta')}
              </a>
            </div>
            <div className="mt-[30px] flex flex-wrap gap-2.5" aria-hidden="true">
              <span className="-rotate-2 rounded-full border-2 border-[#2F5BFF] px-4 py-[7px] font-extrabold text-(--brand-text)">{t('chipBuild')}</span>
              <span className="rotate-[1.5deg] rounded-full border-2 border-[#2F5BFF] px-4 py-[7px] font-extrabold text-(--brand-text)">{t('chipRubric')}</span>
              <span className="rounded-full bg-(--bg-surface) px-4 py-[7px] font-extrabold text-(--brand-text) shadow-[0_4px_14px_rgba(11,15,20,0.18)]">{t('chipCapstone')}</span>
              <span className="-rotate-2 rounded-full border-2 border-[#2F5BFF] px-4 py-[7px] font-extrabold text-(--brand-text)">{t('chipCertificate')}</span>
            </div>
          </div>

          <div>
            <div className="rounded-[28px] bg-[#2F5BFF] p-7 text-white shadow-[0_24px_50px_rgba(47,91,255,0.35)]">
              <span className="rounded-full bg-[#D4F53C] px-3 py-[5px] text-[11.5px] font-black uppercase tracking-[0.08em] text-[#0B0F14]">
                {t('sampleTag')}
              </span>
              <h2 className="mb-1 mt-4 text-[30px] font-bold leading-[1.1] tracking-[-0.02em]">
                {t('sampleTitle')}
              </h2>
              <div dir="ltr" className="text-start text-[76px] font-black leading-none tracking-[-0.04em]">
                88<small className="text-[26px] font-extrabold">/100</small>
              </div>
              {RUBRIC_BARS.map((bar) => (
                <div key={bar.labelKey}>
                  <div className="flex justify-between text-sm font-bold">
                    <span>{t(bar.labelKey)}</span>
                    <span dir="ltr" className="niz-ltr">{bar.score}</span>
                  </div>
                  <div className="mb-4 mt-2 h-3 overflow-hidden rounded-full bg-white/30">
                    <div className="h-full rounded-full bg-[#D4F53C]" style={{ width: bar.width }} />
                  </div>
                </div>
              ))}
              <span className="inline-block rounded-full bg-(--bg-surface) px-[18px] py-2 font-black text-(--brand-text)">
                {t('samplePass')}
              </span>
            </div>
            <div className="mt-3 max-w-[88%] rounded-[20px] rounded-es-md bg-[#2F5BFF] px-4 py-3 text-[15px] font-semibold text-white">
              {t('chatQ1')}
            </div>
            <div className="ms-auto mt-3 max-w-[88%] rounded-[20px] rounded-ee-md bg-[#D4F53C] px-4 py-3 text-[15px] font-semibold text-[#0B0F14]">
              {t('chatA1')}{' '}<span aria-hidden="true" className="inline-block rtl:-scale-x-100">↗</span>
            </div>
          </div>
        </div>
      </section>

      {/* Royal standard block */}
      <section className="mx-3 rounded-[36px] bg-[#2F5BFF] py-16 text-white">
        <div className={wrap}>
          <span className={limePill}>{t('stdPill')}</span>
          <div className="text-[clamp(84px,16vw,180px)] font-black leading-[0.95] tracking-[-0.045em]">
            80<span className="text-[#D4F53C]">/100</span>
          </div>
          <h2 className={`${huge} my-3.5`}>
            {t('stdH2a')}
            <br />
            {t('stdH2b')}
          </h2>
          <p className="max-w-[640px] text-lg font-semibold">
            {t('stdLede')} <strong>{t('std79')}</strong>
          </p>
          <div className="mt-9 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
            {STEPS.map((step) => (
              <div key={step.nKey} className="rounded-3xl border-2 border-white/35 bg-white/10 p-[22px]">
                <span className="mb-3 inline-block rounded-full bg-[#D4F53C] px-3 py-[3px] text-[13px] font-black text-[#0B0F14]">
                  {t(step.nKey)}
                </span>
                <b className="mb-1.5 block text-xl">{t(step.titleKey)}</b>
                {t(step.bodyKey)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses */}
      <section id="catalog" className="bg-(--bg-surface) py-[72px]">
        <div className={wrap}>
          <span className={limePill}>{t('homeCoursesPill')}</span>
          <h2 className={`${huge} my-3.5 text-(--ink-primary)`}>
            {t('homeCoursesH2a')}
            <br />
            {t('homeCoursesH2b')}
          </h2>
          <p className="max-w-[640px] text-lg font-semibold text-(--ink-brand)">
            {t('homeCoursesLede')}
          </p>
          <div className="mt-9 grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))]">
            {COURSE_CATALOG.map((course, index) => {
              const white = index % 4 === 3;
              return (
                <Link
                  key={course.id}
                  href={coursePath(course.slug)}
                  className={`tactile-press flex min-h-[210px] flex-col rounded-[26px] p-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF] ${CARD_STYLES[index % 4]}`}
                >
                  <span
                    className={`self-start rounded-full px-3 py-[5px] text-[11.5px] font-black uppercase tracking-[0.07em] ${
                      white ? 'bg-[#2F5BFF] text-white' : 'bg-[#D4F53C] text-[#0B0F14]'
                    }`}
                  >
                    {t(categoryLabelKey(course))}
                  </span>
                  {/* Course titles stay English this phase */}
                  <h3 dir="ltr" className="mb-2 mt-3.5 text-left text-[25px] font-bold leading-[1.12] tracking-[-0.02em]">
                    {course.title}
                  </h3>
                  <p className="m-0 font-semibold opacity-[0.88]">
                    {t('courseMeta')}
                  </p>
                  <span className="mt-auto flex items-center justify-between pt-5">
                    <span className="rounded-full border-2 border-current px-3.5 py-[5px] text-[13px] font-extrabold">
                      {t(course.level === 'Intermediate' ? 'levelIntermediate' : 'levelBeginner')}
                    </span>
                    <span className="inline-block text-[26px] font-black rtl:-scale-x-100" aria-hidden="true">↗</span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ink build-don't-watch block */}
      <section className="mx-3 rounded-[36px] bg-(--ink-surface) py-[72px] text-white">
        <div className={`${wrap} grid items-center gap-10 min-[821px]:grid-cols-2`}>
          <div>
            <span className={limePill}>{t('buildPill')}</span>
            <h2 className={`${huge} my-3.5`}>
              {t('buildH2a')}{' '}
              <span className="underline decoration-[#2F5BFF] decoration-[0.09em] underline-offset-[0.06em]">
                {t('buildH2b')}
              </span>
            </h2>
            <p className="max-w-[520px] text-lg font-semibold">
              {t('buildLede')}
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5" aria-hidden="true">
              {(
                [
                  'tagRubric',
                  'tagCapstone',
                  '80/100',
                  'tagCoreGate',
                  'tagArtefact',
                  'tagVerify',
                  'tagLessonFree',
                ] as const
              ).map((tag, i) => (
                <span
                  key={tag}
                  className={`rounded-full px-[15px] py-[7px] text-[12.5px] font-black tracking-[0.06em] ${
                    tag === '80/100' || tag === 'tagLessonFree'
                      ? 'bg-[#D4F53C] text-[#0B0F14]'
                      : i % 2 === 0
                        ? '-rotate-3 bg-[#2F5BFF] text-white'
                        : 'rotate-2 bg-(--bg-surface) text-[#0B0F14]'
                  }`}
                >
                  {tag === '80/100' ? (
                    <span dir="ltr" className="niz-ltr">80/100</span>
                  ) : (
                    t(tag)
                  )}
                </span>
              ))}
            </div>
          </div>
          <div>
            <div className="max-w-[88%] rounded-[20px] rounded-es-md bg-[#2F5BFF] px-4 py-3 text-[15px] font-semibold text-white">
              {t('chatQ2')}
            </div>
            <div className="ms-auto mt-3 max-w-[88%] rounded-[20px] rounded-ee-md bg-[#D4F53C] px-4 py-3 text-[15px] font-semibold text-[#0B0F14]">
              {t('chatA2')}{' '}<span aria-hidden="true" className="inline-block rtl:-scale-x-100">↗</span>
            </div>
            <div className="mt-3 max-w-[88%] rounded-[20px] rounded-es-md bg-[#2F5BFF] px-4 py-3 text-[15px] font-semibold text-white">
              {t('chatQ3')}
            </div>
            <div className="ms-auto mt-3 max-w-[88%] rounded-[20px] rounded-ee-md bg-[#D4F53C] px-4 py-3 text-[15px] font-semibold text-[#0B0F14]">
              {t('chatA3')}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-(--bg-surface) py-[72px]">
        <div className={wrap}>
          <span className={limePill}>{t('pricePill')}</span>
          <h2 className={`${huge} my-3.5 text-(--ink-primary)`}>
            {t('priceH2a')}
            <br />
            {t('priceH2b')}
          </h2>
          <div className="mt-9 grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
            <Link href="/pricing" className="tactile-press rounded-[26px] bg-(--navy-surface) p-7 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]">
              <span className={limePill}>{t('pricePopular')}</span>
              <div className="mb-1.5 mt-3.5 text-[54px] font-black leading-none tracking-[-0.035em]">
                <span dir="ltr" className="niz-ltr">AED {monthly.priceAed}</span><small className="text-lg">{t('perMonth')}</small>
              </div>
              <b>{t('priceMonthlyT')}</b>
              <ul className="mt-4 list-disc space-y-1 ps-5 font-semibold">
                <li>{t('priceTrial')}</li>
                <li>{t('priceHeld')}</li>
                <li>{t('priceFirst100')}</li>
              </ul>
            </Link>
            <Link href="/pricing" className="tactile-press rounded-[26px] border-2 border-(--border-hairline) bg-(--bg-surface) p-7 text-(--ink-primary) shadow-[0_14px_34px_rgba(11,26,92,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]">
              <span className={limePill}>{t('priceSave')}</span>
              <div className="mb-1.5 mt-3.5 text-[54px] font-black leading-none tracking-[-0.035em]">
                <span dir="ltr" className="niz-ltr">AED {annual.priceAed}</span><small className="text-lg">{t('perYear')}</small>
              </div>
              <b>{t('priceAnnualT')}</b>
              <ul className="mt-4 list-disc space-y-1 ps-5 font-semibold">
                <li>{t('priceSame')}</li>
                <li>{t('priceStandard')}</li>
                <li>{t('priceOneTime')}</li>
              </ul>
            </Link>
            <Link href="/pricing" className="tactile-press rounded-[26px] border-2 border-(--border-hairline) bg-(--bg-surface) p-7 text-(--ink-primary) shadow-[0_14px_34px_rgba(11,26,92,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]">
              <span className={limePill}>{t('priceOne')}</span>
              <div className="mb-1.5 mt-3.5 text-[54px] font-black leading-none tracking-[-0.035em]">
                <span dir="ltr" className="niz-ltr">AED {single.priceAed}</span>
              </div>
              <b>{t('priceSingleT')}</b>
              <ul className="mt-4 list-disc space-y-1 ps-5 font-semibold">
                <li>{t('pricePathway', { price: pathway.priceAed })}</li>
                <li>{t('priceLesson1')}</li>
                <li>{t('priceSupport')}</li>
              </ul>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

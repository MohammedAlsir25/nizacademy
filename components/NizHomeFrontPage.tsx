'use client';

import React from 'react';
import Link from 'next/link';
import { COURSE_CATALOG } from '@/lib/catalog-index';
import { PRICING_PLANS } from '@/lib/pricing';
import { coursePath } from '@/lib/routes';
import type { CourseSummary } from '@/lib/curriculum-types';

/**
 * NiZ Academy front page — Mohammed approved this design 22 Dec 2026
 * from the private preview (nizacademy-preview.html). Structure/look
 * match the preview; links, courses and prices are the real ones.
 * No private-preview banner in the product.
 */

const wrap = 'mx-auto w-full max-w-[1160px] px-5';
const limePill =
  'inline-block -rotate-2 rounded-full bg-[#D4F53C] px-3.5 py-1.5 text-[12.5px] font-black uppercase tracking-[0.07em] text-[#0B0F14]';
const huge =
  'text-[clamp(40px,7vw,76px)] font-black leading-none tracking-[-0.03em]';

function categoryLabel(course: CourseSummary): string {
  if (course.track === 'Engineering, AI & Automation') {
    return /python|full-stack|typescript/i.test(course.title)
      ? 'Engineering'
      : 'AI & Automation';
  }
  if (course.track === 'Data, SQL & IT Operations') {
    return /support|cyber/i.test(course.title) ? 'IT Operations' : 'Data';
  }
  return /ui\/ux|design/i.test(course.title) ? 'Design' : 'Growth';
}

const CARD_STYLES = [
  'bg-[#2F5BFF] text-white',
  'bg-(--ink-surface) text-white',
  'bg-(--navy-surface) text-white',
  'border-2 border-(--border-hairline) bg-(--bg-surface) text-(--ink-primary) shadow-[0_14px_34px_rgba(11,26,92,0.10)]',
] as const;

const RUBRIC_BARS = [
  { label: 'Working artefact', score: '34/40', width: '85%' },
  { label: 'Core criteria', score: '27/30', width: '90%' },
  { label: 'Cover brief', score: '27/30', width: '90%' },
] as const;

const STEPS = [
  { n: '01 LEARN', title: '12-milestone build', body: 'Short lessons, each one moves your project forward.' },
  { n: '02 PROVE', title: 'Graded capstone', body: 'Scored against the rubric you saw on day one.' },
  { n: '03 PASS', title: '80 + core gate', body: 'Verifiable certificate when you clear the bar.' },
  { n: '04 HIRED', title: 'Show the work', body: 'Artefact, score and rubric — proof, not promises.' },
] as const;

export function NizHomeFrontPage({
  onLaunchDemoCourse,
}: {
  onLaunchDemoCourse: () => void;
}) {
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
            <span className={limePill}>14 courses · Dubai · AED pricing</span>
            <h1 className="my-[18px] text-[clamp(52px,9.5vw,104px)] font-black leading-[0.98] tracking-[-0.035em] text-(--ink-primary)">
              Learn.
              <br />
              <span className="underline decoration-[#D4F53C] decoration-[0.09em] underline-offset-[0.06em]">
                Prove.
              </span>
              <br />
              <span className="text-(--brand-text)">Get hired.</span>
            </h1>
            <p className="max-w-[560px] text-[19px] font-semibold text-(--ink-brand)">
              Build real projects in tech, data and design. Every course ends
              in a graded capstone — pass at 80/100 against a rubric published
              before you start.
            </p>
            <div className="mt-[22px] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onLaunchDemoCourse}
                data-testid="hero-try-lesson-free"
                className="tactile-press inline-flex min-h-[52px] items-center rounded-full bg-[#2F5BFF] px-7 py-4 text-[17px] font-black text-white hover:bg-(--brand-primary-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]"
              >
                Start free Lesson 1 →
              </button>
              <span className="font-extrabold text-(--ink-brand)">
                Founding: AED {monthly.priceAed}/mo
              </span>
              <a
                href="#sample-capstone"
                data-testid="hero-sample-capstone-anchor"
                className="inline-flex min-h-[52px] items-center rounded-full border-2 border-[#0B1A5C] px-6 py-3 text-[16px] font-black text-(--ink-brand) hover:bg-(--bg-wash) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]"
              >
                See the SAMPLE graded capstone · 88/100 ↓
              </a>
            </div>
            <div className="mt-[30px] flex flex-wrap gap-2.5" aria-hidden="true">
              <span className="-rotate-2 rounded-full border-2 border-[#2F5BFF] px-4 py-[7px] font-extrabold text-(--brand-text)">Build</span>
              <span className="rotate-[1.5deg] rounded-full border-2 border-[#2F5BFF] px-4 py-[7px] font-extrabold text-(--brand-text)">Rubric</span>
              <span className="rounded-full bg-(--bg-surface) px-4 py-[7px] font-extrabold text-(--brand-text) shadow-[0_4px_14px_rgba(11,15,20,0.18)]">Capstone</span>
              <span className="-rotate-2 rounded-full border-2 border-[#2F5BFF] px-4 py-[7px] font-extrabold text-(--brand-text)">Certificate</span>
            </div>
          </div>

          <div>
            <div className="rounded-[28px] bg-[#2F5BFF] p-7 text-white shadow-[0_24px_50px_rgba(47,91,255,0.35)]">
              <span className="rounded-full bg-[#D4F53C] px-3 py-[5px] text-[11.5px] font-black uppercase tracking-[0.08em] text-[#0B0F14]">
                Sample graded capstone
              </span>
              <h2 className="mb-1 mt-4 text-[30px] font-bold leading-[1.1] tracking-[-0.02em]">
                Python final project
              </h2>
              <div className="text-[76px] font-black leading-none tracking-[-0.04em]">
                88<small className="text-[26px] font-extrabold">/100</small>
              </div>
              {RUBRIC_BARS.map((bar) => (
                <div key={bar.label}>
                  <div className="flex justify-between text-sm font-bold">
                    <span>{bar.label}</span>
                    <span>{bar.score}</span>
                  </div>
                  <div className="mb-4 mt-2 h-3 overflow-hidden rounded-full bg-white/30">
                    <div className="h-full rounded-full bg-[#D4F53C]" style={{ width: bar.width }} />
                  </div>
                </div>
              ))}
              <span className="inline-block rounded-full bg-(--bg-surface) px-[18px] py-2 font-black text-(--brand-text)">
                ✓ PASS — core gate met
              </span>
            </div>
            <div className="mt-3 max-w-[88%] rounded-[20px] rounded-bl-md bg-[#2F5BFF] px-4 py-3 text-[15px] font-semibold text-white">
              Is my capstone actually graded?
            </div>
            <div className="ml-auto mt-3 max-w-[88%] rounded-[20px] rounded-br-md bg-[#D4F53C] px-4 py-3 text-[15px] font-semibold text-[#0B0F14]">
              Against this rubric. 80 to pass, core criteria included. ↗
            </div>
          </div>
        </div>
      </section>

      {/* Royal standard block */}
      <section className="mx-3 rounded-[36px] bg-[#2F5BFF] py-16 text-white">
        <div className={wrap}>
          <span className={limePill}>The standard is published</span>
          <div className="text-[clamp(84px,16vw,180px)] font-black leading-[0.95] tracking-[-0.045em]">
            80<span className="text-[#D4F53C]">/100</span>
          </div>
          <h2 className={`${huge} my-3.5`}>
            No watching.
            <br />
            Building.
          </h2>
          <p className="max-w-[640px] text-lg font-semibold">
            Lesson 1 is free, no sign-up. Then 12 milestones, one capstone, one
            published rubric — and at least half marks in every core
            criterion, or it doesn&apos;t pass. <strong>79 is not 80.</strong>
          </p>
          <div className="mt-9 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
            {STEPS.map((step) => (
              <div key={step.n} className="rounded-3xl border-2 border-white/35 bg-white/10 p-[22px]">
                <span className="mb-3 inline-block rounded-full bg-[#D4F53C] px-3 py-[3px] text-[13px] font-black text-[#0B0F14]">
                  {step.n}
                </span>
                <b className="mb-1.5 block text-xl">{step.title}</b>
                {step.body}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses */}
      <section id="catalog" className="bg-(--bg-surface) py-[72px]">
        <div className={wrap}>
          <span className={limePill}>3 pathways</span>
          <h2 className={`${huge} my-3.5 text-(--ink-primary)`}>
            14 courses.
            <br />
            One standard.
          </h2>
          <p className="max-w-[640px] text-lg font-semibold text-(--ink-brand)">
            Engineering, AI &amp; automation, data, IT, design and growth —
            every course a build, every build graded.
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
                    {categoryLabel(course)}
                  </span>
                  <h3 className="mb-2 mt-3.5 text-[25px] font-bold leading-[1.12] tracking-[-0.02em]">
                    {course.title}
                  </h3>
                  <p className="m-0 font-semibold opacity-[0.88]">
                    12-milestone build · graded capstone
                  </p>
                  <span className="mt-auto flex items-center justify-between pt-5">
                    <span className="rounded-full border-2 border-current px-3.5 py-[5px] text-[13px] font-extrabold">
                      {course.level}
                    </span>
                    <span className="text-[26px] font-black" aria-hidden="true">↗</span>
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
            <span className={limePill}>Build, don&apos;t watch</span>
            <h2 className={`${huge} my-3.5`}>
              Watching isn&apos;t{' '}
              <span className="underline decoration-[#2F5BFF] decoration-[0.09em] underline-offset-[0.06em]">
                building.
              </span>
            </h2>
            <p className="max-w-[520px] text-lg font-semibold">
              Tutorials feel like progress. A graded artefact is progress.
              That&apos;s the whole academy.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5" aria-hidden="true">
              {['RUBRIC', 'CAPSTONE', '80/100', 'CORE GATE', 'ARTEFACT', 'VERIFY', 'LESSON 1 FREE'].map(
                (tag, i) => (
                  <span
                    key={tag}
                    className={`rounded-full px-[15px] py-[7px] text-[12.5px] font-black tracking-[0.06em] ${
                      tag === '80/100' || tag === 'LESSON 1 FREE'
                        ? 'bg-[#D4F53C] text-[#0B0F14]'
                        : i % 2 === 0
                          ? '-rotate-3 bg-[#2F5BFF] text-white'
                          : 'rotate-2 bg-(--bg-surface) text-[#0B0F14]'
                    }`}
                  >
                    {tag}
                  </span>
                ),
              )}
            </div>
          </div>
          <div>
            <div className="max-w-[88%] rounded-[20px] rounded-bl-md bg-[#2F5BFF] px-4 py-3 text-[15px] font-semibold text-white">
              I finished the videos. Am I ready?
            </div>
            <div className="ml-auto mt-3 max-w-[88%] rounded-[20px] rounded-br-md bg-[#D4F53C] px-4 py-3 text-[15px] font-semibold text-[#0B0F14]">
              Show me the project. That&apos;s the test. ↗
            </div>
            <div className="mt-3 max-w-[88%] rounded-[20px] rounded-bl-md bg-[#2F5BFF] px-4 py-3 text-[15px] font-semibold text-white">
              Capstone submitted — 88/100, core gate met ✓
            </div>
            <div className="ml-auto mt-3 max-w-[88%] rounded-[20px] rounded-br-md bg-[#D4F53C] px-4 py-3 text-[15px] font-semibold text-[#0B0F14]">
              Now that&apos;s proof you can send an employer.
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="bg-(--bg-surface) py-[72px]">
        <div className={wrap}>
          <span className={limePill}>Founding Cohort</span>
          <h2 className={`${huge} my-3.5 text-(--ink-primary)`}>
            Simple pricing.
            <br />
            No games.
          </h2>
          <div className="mt-9 grid gap-[18px] [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
            <Link href="/pricing" className="tactile-press rounded-[26px] bg-(--navy-surface) p-7 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]">
              <span className={limePill}>Most popular</span>
              <div className="mb-1.5 mt-3.5 text-[54px] font-black leading-none tracking-[-0.035em]">
                AED {monthly.priceAed}<small className="text-lg">/mo</small>
              </div>
              <b>Monthly — all 14 courses</b>
              <ul className="mt-4 list-disc space-y-1 pl-5 font-semibold">
                <li>7-day trial, no card</li>
                <li>Founding price held 12 months</li>
                <li>First 100 students or 31 Mar 2027</li>
              </ul>
            </Link>
            <Link href="/pricing" className="tactile-press rounded-[26px] border-2 border-(--border-hairline) bg-(--bg-surface) p-7 text-(--ink-primary) shadow-[0_14px_34px_rgba(11,26,92,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]">
              <span className={limePill}>Save more</span>
              <div className="mb-1.5 mt-3.5 text-[54px] font-black leading-none tracking-[-0.035em]">
                AED {annual.priceAed}<small className="text-lg">/yr</small>
              </div>
              <b>Annual — all 14 courses</b>
              <ul className="mt-4 list-disc space-y-1 pl-5 font-semibold">
                <li>Same founding terms</li>
                <li>Standard later: AED 1,099/yr</li>
                <li>One payment — nothing auto-renews</li>
              </ul>
            </Link>
            <Link href="/pricing" className="tactile-press rounded-[26px] border-2 border-(--border-hairline) bg-(--bg-surface) p-7 text-(--ink-primary) shadow-[0_14px_34px_rgba(11,26,92,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5BFF]">
              <span className={limePill}>One course</span>
              <div className="mb-1.5 mt-3.5 text-[54px] font-black leading-none tracking-[-0.035em]">
                AED {single.priceAed}
              </div>
              <b>Single course, lifetime</b>
              <ul className="mt-4 list-disc space-y-1 pl-5 font-semibold">
                <li>Pathway: AED {pathway.priceAed} lifetime</li>
                <li>Lesson 1 free first</li>
                <li>Support reply within 1 business day</li>
              </ul>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

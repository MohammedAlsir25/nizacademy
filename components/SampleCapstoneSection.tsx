'use client';

import React from 'react';
import { InlineMarkdown } from './InlineMarkdown';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, ClipboardCheck, FileText, Play } from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary } from '@/lib/curriculum-types';
import { ScrollReveal } from './FluidPrimitives';

/**
 * APEX-19 / APEX-23: a clearly labelled SAMPLE final project built from the real
 * Python course data (final project brief, finished work and Lesson 12 scoring checklist
 * criteria in lib/courses/python.ts). The scores are illustrative sample
 * scores only — this is not a real student, and no certificate was issued
 * for it. Sample scores match the sample credential in
 * lib/sample-credentials.ts so the two samples agree.
 */
const SAMPLE_BRIEF =
  'Write your comprehensive Final project Architecture Brief connecting all puzzle pieces: input normalization (`strip().lower()`), currency `round()`, `summarize_expenses`, `analyze_logs` zero-division guard, strict TTL caching (`<`), and `seq` deduplication + bounded retry backoff.';

const SAMPLE_ACCEPTANCE_CRITERIA = [
  'Explains text normalization, negative amount guards, and rounding precision',
  'Documents log error-rate math, zero-length checks, and strict TTL expiry',
  'Details sequence deduplication and capped exponential backoff',
  'Declares >= 80 / 100 on the structured self-check against the published rubric to unlock your Python Certificate',
];

/** Lesson 12 scoring checklist criteria (weights + targets) with illustrative sample scores. */
const SAMPLE_RUBRIC_SCORESHEET = [
  {
    criterion: 'Input Sanitization & Dictionary Aggregation',
    target:
      'Explains normalizing strings with strip/lower, ignoring negative amounts, dictionary .get(), and rounding totals.',
    earned: 30,
    max: 35,
  },
  {
    criterion: 'Zero-Division Guards & Strict TTL Boundaries',
    target:
      'Covers guarding empty log lists against division by zero and enforcing strict < expiry checks in cache lookups.',
    earned: 30,
    max: 35,
  },
  {
    criterion: 'Sequence Deduplication & Bounded Retry Backoff',
    target:
      'Details keeping highest seq per ID and capping exponential retry delays using max_ms and max_attempts.',
    earned: 28,
    max: 30,
  },
] as const;

interface SampleCapstoneSectionProps {
  onPreviewCourse: (course: CourseSummary) => void;
}

export function SampleCapstoneSection({ onPreviewCourse }: SampleCapstoneSectionProps) {
  const course = getCourseSummaryById('python-programming-mastery');
  if (!course) return null;

  const sampleTotal = SAMPLE_RUBRIC_SCORESHEET.reduce((sum, row) => sum + row.earned, 0);
  const sampleMax = SAMPLE_RUBRIC_SCORESHEET.reduce((sum, row) => sum + row.max, 0);
  const lessonTwelve = course.modulesMeta[course.modulesMeta.length - 1];

  return (
    <section
      id="sample-capstone"
      data-testid="sample-capstone-section"
      className="apex-section bg-(--bg-surface) border-b border-(--border-hairline)"
    >
      <div className="apex-container">
        <div data-testid="zero-reviews-honesty-strip" className="mb-8 rounded-2xl border-2 border-[#0B1A5C] bg-(--bg-wash) px-5 py-4 text-sm font-semibold leading-relaxed text-(--ink-brand)">
          <strong>Zero reviews, honestly:</strong> NiZ Academy is new — no student reviews or
          issued-certificate claims until they are real and verifiable. Judge us by the published
          rubric, this SAMPLE capstone, and free Lesson 1. Founding Cohort: first 100 paying
          students or until 31 Mar 2027.
        </div>
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.06em] uppercase text-(--brand-text)">
              Sample final project · Sample scoring sheet
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-(--ink-primary) text-balance">
              79 is not 80. See exactly what you finish in Lesson 12
            </h2>
            <p className="mt-3 text-base text-(--ink-muted) leading-relaxed">
              This is a <strong className="text-(--ink-primary)">sample</strong> built from the real{' '}
              {course.title} course brief and scoring checklist, so you can judge the standard before you
              pay. It is not a real student submission, and no certificate was issued for it.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid lg:grid-cols-12 gap-6 items-start">
          {/* Sample brief + project */}
          <div className="lg:col-span-6 rounded-2xl bg-(--bg-canvas) border border-(--border-hairline) p-6 sm:p-7 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-(--bg-lime-wash) border border-[#D4F53C]/60 px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.04em] text-(--ink-brand)">
                <FileText className="w-3.5 h-3.5" />
                Sample — not a real student
              </span>
              <span className="text-xs font-semibold text-(--ink-muted)">
                {course.title} · Lesson {lessonTwelve?.number ?? '12'}: {lessonTwelve?.title}
              </span>
            </div>

            <h3 className="mt-4 text-xl font-extrabold text-(--ink-primary) leading-snug">
              Sample final project: <InlineMarkdown text={course.capstoneTitle} />
            </h3>
            <p className="mt-2 text-sm text-(--ink-muted) leading-relaxed"><InlineMarkdown text={course.capstoneSummary} /></p>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-(--brand-text)">
              The brief you are given
            </h4>
            <blockquote className="mt-2 rounded-xl bg-(--bg-surface) border border-(--border-hairline) px-4 py-3 text-sm text-(--ink-secondary) leading-relaxed">
              <InlineMarkdown text={SAMPLE_BRIEF} />
            </blockquote>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-(--brand-text)">
              What the finished project includes
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm text-(--ink-secondary)">
              {course.capstoneDeliverables.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-(--brand-text) mt-0.5 shrink-0" />
                  <span><InlineMarkdown text={item} /></span>
                </li>
              ))}
            </ul>

            <h4 className="mt-6 text-xs font-bold uppercase tracking-[0.05em] text-(--brand-text)">
              Acceptance criteria
            </h4>
            <ul className="mt-2.5 space-y-2 text-sm text-(--ink-secondary)">
              {SAMPLE_ACCEPTANCE_CRITERIA.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-(--brand-text) mt-0.5 shrink-0" />
                  <span><InlineMarkdown text={item} /></span>
                </li>
              ))}
            </ul>
          </div>

          {/* Sample scoring sheet */}
          <div className="lg:col-span-6 rounded-2xl bg-(--bg-surface) border border-(--border-hairline) p-6 sm:p-7 shadow-[0_14px_34px_rgba(11,15,20,0.06)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="inline-flex items-center gap-2 text-lg font-extrabold text-(--ink-primary)">
                <ClipboardCheck className="w-5 h-5 text-(--brand-text) shrink-0" />
                Sample scoring sheet
              </h3>
              <span className="rounded-full bg-(--bg-wash) border border-[#2F5BFF]/25 px-3 py-1 text-xs font-bold text-(--brand-text) tabular-nums">
                Sample score {sampleTotal}/{sampleMax} · Pass mark &ge; 80/100
              </span>
            </div>
            <p className="mt-2 text-sm text-(--ink-muted) leading-relaxed">
              Every final project is assessed by a structured self-check against the same published 100-point rubric. You need at
              least <strong className="text-(--ink-primary)">80/100</strong> and at least half marks in
              every core criterion to pass and earn the certificate — 79 is not 80. The SAMPLE
              scores below total 88/100 and only illustrate how the scoresheet reads.
            </p>

            <div className="mt-5 divide-y divide-(--border-hairline) border-y border-(--border-hairline)">
              {SAMPLE_RUBRIC_SCORESHEET.map((row) => (
                <div key={row.criterion} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-bold text-(--ink-primary) leading-snug">
                      <InlineMarkdown text={row.criterion} />
                    </p>
                    <p className="text-sm font-extrabold text-(--brand-text) tabular-nums shrink-0">
                      {row.earned}
                      <span className="text-(--ink-faint) font-semibold">/{row.max}</span>
                    </p>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-(--ink-muted) leading-relaxed">
                    <InlineMarkdown text={row.target} />
                  </p>
                  <div
                    className="mt-2.5 h-2 rounded-full bg-(--bg-surface-muted) overflow-hidden"
                    role="img"
                    aria-label={`Sample score ${row.earned} of ${row.max} for ${row.criterion}`}
                  >
                    <div
                      className="h-full rounded-full bg-[#2F5BFF]"
                      style={{ width: `${Math.round((row.earned / row.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-semibold text-(--ink-muted)">
                Sample total (illustrative only)
              </span>
              <span className="font-extrabold text-(--ink-primary) tabular-nums">
                {sampleTotal}/{sampleMax}
              </span>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onPreviewCourse(course)}
                data-testid="sample-capstone-try-lesson-free"
                className="tactile-press squash-cta inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#2F5BFF] hover:bg-(--brand-primary-hover) text-white text-sm font-bold cursor-pointer"
              >
                <Play className="w-4 h-4 fill-[#D4F53C] text-(--brand-text)" />
                <span>Try {course.title} Lesson 1 free</span>
              </button>
              <Link
                href={`/courses/${course.slug}`}
                className="tactile-press inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-(--bg-surface) hover:bg-(--bg-canvas) border border-(--border-strong) text-(--ink-primary) text-sm font-semibold"
              >
                <span>See the full {course.title} course</span>
                <ArrowRight className="w-4 h-4 text-(--brand-text)" />
              </Link>
              <Link
                href="/pricing"
                data-testid="sample-capstone-pricing-link"
                className="tactile-press inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 py-2.5 rounded-full bg-[#D4F53C] hover:bg-[#c6ec2e] text-[#0B0F14] text-sm font-extrabold"
              >
                <span>See founding pricing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <p className="mt-3 text-xs text-(--ink-faint) leading-relaxed">
              Lesson 1 opens in your browser with no sign-up. Finish it, save your progress with a
              free account, then decide on founding pricing — check the teaching quality yourself
              before paying anything.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Download,
  FileText,
  Play,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import {
  CAPSTONE_SHIP_GUARANTEE,
  HOW_IT_WORKS_POINTS,
  INCLUDED_TEMPLATES,
  downloadMarkdownFile,
  type IncludedTemplate,
} from '@/lib/included-templates';
import {
  BECAUSE_RATIONALES,
  CREDENTIAL_RIGOR_PILLARS,
} from '@/lib/marketing-principles';
import { PRICING_PLANS, annualSavings, formatPlanPrice } from '@/lib/pricing';
import { ScrollReveal, useActiveCohortWindow } from './FluidPrimitives';
import { JoltPlanRecommender } from './JoltPlanRecommender';
import { JoltHesitationCheckIn } from './JoltHesitationCheckIn';

const TEMPLATE_ICON_MAP: Record<IncludedTemplate['id'], React.ComponentType<{ className?: string }>> = {
  readme_template: FileText,
  rubric_preflight: ClipboardCheck,
  employer_share_kit: Share2,
};

export function WhatsIncludedSection() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<IncludedTemplate['id']>('readme_template');
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);
  const cohortWindow = useActiveCohortWindow();

  const activeTemplate =
    INCLUDED_TEMPLATES.find((b) => b.id === selectedTemplateId) ?? INCLUDED_TEMPLATES[0];

  const handleCopyPreview = async (bonus: IncludedTemplate) => {
    try {
      await navigator.clipboard.writeText(bonus.previewSnippet);
      setCopiedTemplateId(bonus.id);
      window.setTimeout(() => {
        setCopiedTemplateId((cur) => (cur === bonus.id ? null : cur));
      }, 2000);
    } catch {
      // Clipboard fallback skipped silently when browser permissions block access
    }
  };

  return (
    <section
      id="whats-included"
      data-testid="whats-included-section"
      className="apex-section bg-[#FFFFFF] border-t border-slate-200"
    >
      <div className="apex-container space-y-8">
        {/* Section header */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2F5BFF]">
                What NiZ Plus includes
              </p>
              <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0B0F14] text-balance">
                Everything included to help you finish — templates, checklists and coaching
              </h2>
              <p className="mt-3 text-base text-[#46536A] leading-relaxed">
                You build a real final project piece by piece, check it against a clear
                100-point scoring checklist, and start in your browser with nothing to install.
              </p>
            </div>

            <div
              data-testid="offer-calm-confidence-card"
              className="rounded-2xl bg-white border border-slate-200 px-5 py-4 shadow-xs max-w-md"
            >
              <div className="flex items-center gap-2 text-xs font-bold text-[#2F5BFF]">
                <ShieldCheck className="w-4 h-4 text-[#2F5BFF] shrink-0" />
                <span>{cohortWindow.urgencySummary}</span>
              </div>
              <p className="mt-1.5 text-xs text-[#46536A] leading-relaxed">
                {cohortWindow.scarcityNote}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* JOLT Guided 3-Question Track & Plan Recommender */}
        <JoltPlanRecommender mode="home" />

        {/* How it works */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {HOW_IT_WORKS_POINTS.map((lever) => (
            <div
              key={lever.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#2F5BFF]">
                  {lever.label}
                </p>
                <h3 className="mt-1.5 text-base font-extrabold text-[#0B0F14] leading-snug">
                  {lever.headline}
                </h3>
              </div>
              <p className="text-xs text-[#46536A] leading-relaxed">{lever.detail}</p>
            </div>
          ))}
        </div>

        {/* Included templates + coaching promise + template preview */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left 6 Cols: Core System + Selectable 3-Bonus Stack */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.05em] text-[#2F5BFF]">
                    Included With NiZ Plus · 7-Day Free Trial
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-[#0B0F14]">
                    3 templates and checklists included
                  </h3>
                </div>
              </div>

              <div className="space-y-2.5" role="group" aria-label="Inspect included templates">
                {INCLUDED_TEMPLATES.map((bonus) => {
                  const Icon = TEMPLATE_ICON_MAP[bonus.id];
                  const isActive = bonus.id === activeTemplate.id;
                  return (
                    <button
                      key={bonus.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setSelectedTemplateId(bonus.id)}
                      className={`tactile-press w-full text-left rounded-xl border p-4 transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                        isActive
                          ? 'bg-[#EEF2FF] border-[#2F5BFF]'
                          : 'bg-[#FFFFFF] border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                            isActive
                              ? 'bg-[#2F5BFF] text-white'
                              : 'bg-white border border-slate-200 text-[#2F5BFF]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-[#2F5BFF]">
                            <span className="font-mono tabular-nums">INCLUDED {bonus.number}</span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
                            </span>
                            <span>{bonus.deliverableFormat}</span>
                          </div>
                          <p className="mt-0.5 text-sm font-extrabold text-[#0B0F14]">
                            {bonus.title}
                          </p>
                          <p className="mt-1 text-xs text-[#46536A] leading-relaxed">
                            {bonus.subtitle}
                          </p>
                        </div>
                      </div>

                    </button>
                  );
                })}
              </div>
            </div>

            {/* 30-Day Final-Project Coaching Promise Card */}
            <div
              id="guarantee"
              data-testid="capstone-ship-guarantee-card"
              className="rounded-2xl bg-white border-2 border-[#D4F53C]/70 p-6 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.05em] text-[#0B0F14]">
                  <ShieldCheck className="w-5 h-5 text-[#2F5BFF] shrink-0" />
                  <span>{CAPSTONE_SHIP_GUARANTEE.badgeLabel}</span>
                </div>
                <span className="text-xs font-bold text-[#2F5BFF]">Conditions below</span>
              </div>

              <h3 className="text-lg font-extrabold text-[#0B0F14]">
                {CAPSTONE_SHIP_GUARANTEE.headline}
              </h3>
              <p className="text-xs sm:text-sm text-[#46536A] leading-relaxed">
                {CAPSTONE_SHIP_GUARANTEE.shortPromise}
              </p>

              <ul className="pt-1 space-y-2 text-xs text-[#2A3444]">
                {CAPSTONE_SHIP_GUARANTEE.conditions.map((cond) => (
                  <li key={cond} className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2F5BFF] mt-0.5 shrink-0" />
                    <span>{cond}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11px] font-medium text-[#5A6B84] pt-1">
                {BECAUSE_RATIONALES.guaranteeNote}
              </p>
            </div>
          </div>

          {/* Right: template preview + CTA */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-6 shadow-[0_14px_38px_rgba(11,15,20,0.06)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.05em] text-[#2F5BFF]">
                  Template preview · {activeTemplate.number}
                </p>
                <h3 className="mt-0.5 text-base font-extrabold text-[#0B0F14] leading-snug">
                  {activeTemplate.previewTitle}
                </h3>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void handleCopyPreview(activeTemplate)}
                  className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-slate-200 bg-[#FFFFFF] hover:border-[#2F5BFF] text-xs font-bold text-[#0B0F14] whitespace-nowrap cursor-pointer"
                >
                  {copiedTemplateId === activeTemplate.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#2F5BFF]" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadMarkdownFile(activeTemplate.previewTitle, activeTemplate.previewSnippet)
                  }
                  className="tactile-press inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-slate-200 bg-[#FFFFFF] hover:border-[#2F5BFF] text-xs font-bold text-[#0B0F14] whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#2F5BFF]" />
                  <span>Download</span>
                </button>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#46536A] leading-relaxed">
              {activeTemplate.description}
            </p>

            <pre className="rounded-xl bg-[#0B0F14] text-slate-100 p-4 text-xs font-mono leading-relaxed overflow-x-auto whitespace-pre-wrap">
              {activeTemplate.previewSnippet}
            </pre>

            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <Link
                href="/courses"
                data-testid="offer-try-lesson-free"
                className="tactile-press inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-white hover:bg-[#EEF2FF] border border-slate-300 hover:border-[#2F5BFF] text-[#0B0F14] text-sm font-bold whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-[#D4F53C] text-[#2F5BFF]" />
                <span>Browse courses and try Lesson 1 free</span>
              </Link>

              <Link
                href="/pricing#plan-spotlight"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 text-xs font-bold text-[#2F5BFF] hover:underline whitespace-nowrap"
              >
                <span>Start 7-Day NiZ Plus Trial</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Pricing in plain terms + credential standard */}
        <div
          id="pricing"
          data-testid="offer-pricing-plain"
          className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-7 shadow-xs space-y-6"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#2F5BFF]">
                What it costs
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold text-[#0B0F14] tracking-[-0.02em]">
                NiZ Plus Annual is {formatPlanPrice(PRICING_PLANS.pro_annual, 'AED')} (
                {formatPlanPrice(PRICING_PLANS.pro_annual, 'USD')}) for 366 days
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm text-[#46536A]">
                That is {annualSavings('AED')} ({annualSavings('USD')}) less than 12 Monthly
                payments. Start with a 7-day free trial — free account, no card upfront;
                it simply expires with no charge. {BECAUSE_RATIONALES.annualInterval}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 shrink-0 tabular-nums">
              <div>
                <p className="text-[11px] font-semibold text-[#5A6B84]">Monthly</p>
                <p className="mt-0.5 text-lg font-bold text-[#0B0F14]">
                  {formatPlanPrice(PRICING_PLANS.pro_monthly, 'AED')}{' '}
                  <span className="text-xs font-medium text-[#5A6B84]">
                    ({formatPlanPrice(PRICING_PLANS.pro_monthly, 'USD')}) / 31 days
                  </span>
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold text-[#2F5BFF]">Annual</p>
                <p className="mt-0.5 text-xl font-extrabold text-[#0B0F14]">
                  {formatPlanPrice(PRICING_PLANS.pro_annual, 'AED')}{' '}
                  <span className="text-xs font-medium text-[#5A6B84]">
                    ({formatPlanPrice(PRICING_PLANS.pro_annual, 'USD')}) / 366 days
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-5">
            {CREDENTIAL_RIGOR_PILLARS.map((pillar) => (
              <div key={pillar.id} className="space-y-1.5">
                <p className="text-xs sm:text-sm font-extrabold text-[#0B0F14] flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2F5BFF] mt-0.5 shrink-0" />
                  <span>{pillar.title}</span>
                </p>
                <p className="text-xs text-[#46536A] leading-relaxed pl-6">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Hesitation check-in */}
        <JoltHesitationCheckIn variant="panel" />
      </div>
    </section>
  );
}

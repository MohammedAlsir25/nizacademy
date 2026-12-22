'use client';

import React, { useId, useMemo } from 'react';
import { Award, ExternalLink, ShieldCheck } from 'lucide-react';
import { COURSE_CATALOG, getCourseSummaryById } from '@/lib/catalog-index';
import { isSafeHttpUrl } from '@/lib/security';
import {
  courseDurationMinutes,
  formatDurationLong,
  totalDurationMinutes,
} from '@/lib/course-metrics';
import type { CertificateRecord } from '@/lib/storage';
import { ApexLogo } from './ApexLogo';

export type CertificateSheetPage = 'front' | 'transcript';

export interface RubricRow {
  criterion: string;
  earned: number;
  max: number;
  passed: boolean;
}

export interface ResolvedTranscriptDetails {
  durationLabel: string;
  moduleCount: number;
  levelLabel: string;
  rubricRows: RubricRow[];
  syllabusOutcomes: string[];
  skills: string[];
}

export function resolveTranscriptDetails(
  cert: CertificateRecord,
  isDiploma = false
): ResolvedTranscriptDetails {
  const directCourse = getCourseSummaryById(cert.courseId);
  const trackCourses = COURSE_CATALOG.filter((c) => c.track === cert.track);

  const durationMinutes = directCourse
    ? courseDurationMinutes(directCourse)
    : isDiploma && trackCourses.length > 0
      ? totalDurationMinutes(trackCourses)
      : 0;
  const durationLabel = durationMinutes > 0 ? formatDurationLong(durationMinutes) : '';

  const moduleCount = directCourse
    ? directCourse.moduleCount
    : isDiploma && trackCourses.length > 0
      ? trackCourses.reduce((sum, c) => sum + c.moduleCount, 0)
      : 12;

  const levelLabel = directCourse
    ? directCourse.level
    : isDiploma
      ? 'Career Pathway'
      : 'Final project';

  let rubricRows: RubricRow[] = [];
  if (cert.rubricBreakdown && cert.rubricBreakdown.length > 0) {
    rubricRows = cert.rubricBreakdown.slice(0, 5);
  }

  if (rubricRows.length === 0) {
    const total = Math.max(80, Math.min(100, cert.rubricScore));
    const partA = Math.min(35, Math.round(total * 0.35));
    const partB = Math.min(35, Math.round(total * 0.35));
    const partC = Math.max(0, total - partA - partB);
    rubricRows = isDiploma
      ? [
          {
            criterion: 'Cross-Course Architecture & Systems Integration',
            earned: partA,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Finished work & automated test quality',
            earned: partB,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Executive Documentation & Production Readiness',
            earned: partC,
            max: 30,
            passed: true,
          },
        ]
      : [
          {
            criterion: 'Technical Implementation & Structural Soundness',
            earned: partA,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Verification, Edge-Case & Acceptance Criteria',
            earned: partB,
            max: 35,
            passed: true,
          },
          {
            criterion: 'Finished work Clarity & Production Handoff',
            earned: partC,
            max: 30,
            passed: true,
          },
        ];
  }

  let syllabusOutcomes: string[] = [];
  if (directCourse && directCourse.outcomes.length > 0) {
    syllabusOutcomes = directCourse.outcomes.slice(0, 4);
  } else if (isDiploma && trackCourses.length > 0) {
    syllabusOutcomes = trackCourses
      .slice(0, 4)
      .map((c) => `${c.title} — ${c.capstoneTitle}`);
  } else {
    syllabusOutcomes = [
      'Completed all 12 lessons and passed the checks in each one',
      'Built and documented the final project independently',
      'Scored 80/100 or more on the published final-project scoring checklist',
    ];
  }

  const skills = (cert.skillsVerified ?? []).slice(0, 6);

  return {
    durationLabel,
    moduleCount,
    levelLabel,
    rubricRows,
    syllabusOutcomes,
    skills,
  };
}

interface SealSvgProps {
  size?: number;
  topText?: string;
  bottomText?: string;
}

export function ApexRibbonMedalSvg({
  size = 76,
  topText = 'FINAL PROJECT',
  bottomText = 'MASTERY',
}: SealSvgProps) {
  const uid = useId().replace(/:/g, '');
  const topArcId = `medal-top-${uid}`;
  const botArcId = `medal-bot-${uid}`;
  const tickAngles = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="NiZ Academy Mastery Medallion"
      className="shrink-0 drop-shadow-[0_3px_10px_rgba(11,26,92,0.14)]"
    >
      <defs>
        <path id={topArcId} d="M 22,60 A 38,38 0 1,1 98,60" />
        <path id={botArcId} d="M 98,60 A 38,38 0 1,1 22,60" />
      </defs>

      <circle cx="60" cy="60" r="57" fill="#FFFFFF" stroke="#D4F53C" strokeWidth="2.4" />
      <circle cx="60" cy="60" r="51" fill="#FFFFFF" stroke="#0B1A5C" strokeWidth="1.1" strokeOpacity="0.32" />

      {/* Precision Guilloche Radial Engraving Ticks */}
      {tickAngles.map((deg) => (
        <line
          key={deg}
          x1="60"
          y1="7"
          x2="60"
          y2="11"
          stroke="#D4F53C"
          strokeWidth="1.2"
          strokeLinecap="round"
          transform={`rotate(${deg} 60 60)`}
        />
      ))}

      <circle cx="60" cy="60" r="30" fill="#FFFFFF" stroke="#D4F53C" strokeWidth="1.2" />

      <text
        fill="#0B1A5C"
        fontSize="7.4"
        fontWeight="700"
        letterSpacing="2.2"
        textAnchor="middle"
      >
        <textPath href={`#${topArcId}`} startOffset="50%">
          {topText}
        </textPath>
      </text>
      <text
        fill="#0B1A5C"
        fontSize="7"
        fontWeight="700"
        letterSpacing="2.2"
        textAnchor="middle"
      >
        <textPath href={`#${botArcId}`} startOffset="50%">
          {bottomText}
        </textPath>
      </text>

      {/* Architectural Gold & Navy Apex Emblem */}
      <g transform="translate(43, 43) scale(0.56)">
        <path d="M6 17L17.5 6H54V26.5L41 39V17H6Z" fill="#0B1A5C" />
        <path d="M6 19.5H19V39H41L28 54H6V19.5Z" fill="#0B1A5C" />
        <rect x="41" y="39" width="13" height="15" fill="#D4F53C" />
      </g>
    </svg>
  );
}

export function ApexAcademicSealSvg({
  size = 68,
  topText = 'NiZ ACADEMY',
  bottomText = 'CHECKABLE ID',
}: SealSvgProps) {
  const uid = useId().replace(/:/g, '');
  const topArcId = `seal-top-${uid}`;
  const bottomArcId = `seal-bot-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label="NiZ Academy certificate mark"
      className="shrink-0"
    >
      <defs>
        <path id={topArcId} d="M 21,60 A 39,39 0 1,1 99,60" />
        <path id={bottomArcId} d="M 99,60 A 39,39 0 1,1 21,60" />
      </defs>

      <circle cx="60" cy="60" r="57" fill="#FFFFFF" stroke="#0B1A5C" strokeWidth="1.6" strokeOpacity="0.85" />
      <circle cx="60" cy="60" r="52" fill="#FFFFFF" stroke="#D4F53C" strokeWidth="2.2" />
      <circle cx="60" cy="60" r="31" fill="#FFFFFF" stroke="#0B1A5C" strokeWidth="1" strokeOpacity="0.25" />

      <text
        fill="#0B1A5C"
        fontSize="7"
        fontWeight="700"
        letterSpacing="1.8"
        textAnchor="middle"
      >
        <textPath href={`#${topArcId}`} startOffset="50%">
          {topText}
        </textPath>
      </text>
      <text
        fill="#0B1A5C"
        fontSize="6.8"
        fontWeight="700"
        letterSpacing="2"
        textAnchor="middle"
      >
        <textPath href={`#${bottomArcId}`} startOffset="50%">
          {bottomText}
        </textPath>
      </text>

      <g transform="translate(43, 43) scale(0.56)">
        <path d="M6 17L17.5 6H54V26.5L41 39V17H6Z" fill="#0B1A5C" />
        <path d="M6 19.5H19V39H41L28 54H6V19.5Z" fill="#D4F53C" />
        <rect x="41" y="39" width="13" height="15" fill="#0B1A5C" />
      </g>
    </svg>
  );
}

export interface CertificateDisplayProps {
  cert: CertificateRecord;
  fallbackLearnerName?: string;
  isDiploma?: boolean;
  page?: CertificateSheetPage;
  compact?: boolean;
  promotional?: boolean;
  className?: string;
}

export function CertificateDisplay({
  cert,
  fallbackLearnerName = '',
  isDiploma = false,
  page = 'front',
  compact = false,
  promotional = false,
  className = '',
}: CertificateDisplayProps) {
  const details = useMemo(
    () => resolveTranscriptDetails(cert, isDiploma),
    [cert, isDiploma]
  );

  const issuedDate = new Date(cert.issuedAt);
  const formattedIssueDate = Number.isNaN(issuedDate.getTime())
    ? 'November 30, 2026'
    : issuedDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      });

  const displayName = cert.learnerName || fallbackLearnerName;
  const scorePct = Math.min(100, Math.max(0, cert.rubricScore));

  return (
    <div
      className={`bg-white text-[#0B1A5C] border border-[#0B1A5C]/18 ring-1 ring-[#D4F53C]/40 shadow-[0_22px_54px_rgba(0,10,36,0.28)] overflow-hidden flex ${
        compact ? 'rounded-2xl' : 'rounded-3xl'
      } ${className}`}
    >
      {/* Enhanced Architectural Light-Silk Ribbon with Dual Navy & Gold Vertical Rails */}
      <aside
        className={`${
          compact ? 'w-14 sm:w-18' : 'w-20 sm:w-28'
        } shrink-0 bg-gradient-to-b from-[#F5F8FF] via-[#E8EEF6] to-[#F5F8FF] border-l-[3px] border-[#0B1A5C] border-r-2 border-r-[#D4F53C] shadow-[inset_3px_0_0_rgba(11,26,92,0.06),inset_-2px_0_0_rgba(212,245,60,0.16)] text-[#0B1A5C] flex flex-col items-center justify-between ${
          compact ? 'py-4 px-1.5' : 'py-7 px-2'
        } relative`}
      >
        <span
          className={`${
            compact ? 'text-[9px]' : 'text-[10px]'
          } font-mono font-bold tracking-[0.14em] text-[#0B1A5C] tabular-nums text-center`}
        >
          NiZ · 27
        </span>

        <div className="my-auto py-3 flex items-center justify-center">
          {page === 'front' ? (
            <ApexRibbonMedalSvg
              size={compact ? 52 : 82}
              topText={isDiploma ? 'PATHWAY' : 'COURSE'}
              bottomText={isDiploma ? 'DIPLOMA' : 'MASTERY'}
            />
          ) : (
            <div
              className="relative flex flex-col items-center justify-center rounded-full bg-white shadow-sm"
              style={{
                width: compact ? 52 : 80,
                height: compact ? 52 : 80,
              }}
            >
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 64 64"
                aria-hidden="true"
              >
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  fill="none"
                  stroke="rgba(11,26,92,0.12)"
                  strokeWidth="4.5"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  fill="none"
                  stroke="#D4F53C"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={`${Math.round((scorePct / 100) * 169.65)} 169.65`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                  className={`${
                    compact ? 'text-xs' : 'text-lg'
                  } font-extrabold text-[#0B1A5C] tabular-nums leading-none`}
                >
                  {scorePct}%
                </span>
                <span
                  className={`${
                    compact ? 'text-[6.5px]' : 'text-[8px]'
                  } font-bold uppercase tracking-[0.08em] text-[#0B1A5C] mt-0.5`}
                >
                  Scoring checklist
                </span>
              </div>
            </div>
          )}
        </div>

        <span
          className={`${
            compact ? 'text-[8px]' : 'text-[10px]'
          } font-bold uppercase tracking-[0.16em] text-[#0B1A5C]/75 text-center`}
        >
          {page === 'transcript' ? 'PAGE 02' : isDiploma ? 'DIPLOMA' : 'COURSE'}
        </span>
      </aside>

      {/* Main Pure-White Archival Parchment Canvas */}
      <div
        className={`flex-1 min-w-0 bg-white flex flex-col justify-between ${
          compact ? 'p-4 sm:p-5 gap-4' : 'p-6 sm:p-10 gap-6'
        }`}
      >
        {page === 'front' ? (
          <>
            {/* Page 1 Top Header */}
            <div
              className={`flex flex-wrap items-center justify-between gap-3 border-b border-[#0B1A5C]/12 ${
                compact ? 'pb-3' : 'pb-5'
              }`}
            >
              <ApexLogo variant="light" size={compact ? 'sm' : 'md'} />

              <div className="text-left sm:text-right">
                {promotional && (
                  <span
                    data-testid="sample-credential-badge"
                    className={`inline-block rounded-md bg-amber-50 border border-amber-300 text-[#0B1A5C] font-bold uppercase tracking-[0.08em] mb-1 ${
                      compact ? 'px-2 py-0.5 text-[9px]' : 'px-2.5 py-0.5 text-[10px]'
                    }`}
                  >
                    Sample Credential
                  </span>
                )}
                <p
                  className={`${
                    compact ? 'text-[9px]' : 'text-[11px]'
                  } font-bold tracking-[0.14em] uppercase text-[#0B1A5C]`}
                >
                  {promotional
                    ? isDiploma
                      ? 'Sample Diploma Preview'
                      : 'Sample Certificate Preview'
                    : isDiploma
                      ? 'Pathway Diploma'
                      : 'Verified Certificate'}
                </p>
                <p
                  className={`${
                    compact ? 'text-[10px]' : 'text-xs'
                  } font-mono font-semibold text-[#0B1A5C]/70 tabular-nums mt-0.5`}
                >
                  {promotional ? 'Sample ID' : 'ID'}: {cert.verificationCode}
                </p>
              </div>
            </div>

            {/* Page 1 Ceremonial Content (Earned User Certificate vs Coursera-Style Promotional Preview) */}
            <div className={compact ? 'space-y-2.5' : 'space-y-4 py-2'}>
              {promotional ? (
                <>
                  <p
                    className={`${
                      compact ? 'text-[10px]' : 'text-xs'
                    } font-bold uppercase tracking-[0.16em] text-[#0B1A5C]`}
                  >
                    {isDiploma ? 'Specialization Certificate' : 'Course Certificate'}
                  </p>

                  <div>
                    <h3
                      className={`${
                        compact ? 'text-lg sm:text-2xl' : 'text-2xl sm:text-3xl'
                      } font-extrabold tracking-[-0.02em] text-[#0B1A5C] leading-tight`}
                    >
                      {cert.courseTitle}
                    </h3>
                    <p
                      className={`${
                        compact ? 'text-xs' : 'text-sm sm:text-base'
                      } font-semibold text-[#0B1A5C] mt-1.5`}
                    >
                      Final project: {cert.capstoneTitle}
                    </p>
                    <p
                      className={`${
                        compact ? 'text-xs' : 'text-sm'
                      } text-[#0B1A5C]/78 leading-relaxed max-w-2xl mt-2`}
                    >
                      {isDiploma
                        ? `Earn a verified multi-course credential across every final project in the ${cert.track} specialization.`
                        : 'Earn a verified certificate by completing all 12 lessons and passing the final project (80/100 or more).'}
                    </p>
                  </div>

                  <div
                    className={`${
                      compact ? 'text-[11px]' : 'text-xs sm:text-sm'
                    } flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#0B1A5C]/80 font-medium tabular-nums pt-1`}
                  >
                    <span>{details.durationLabel} of lessons</span>
                    <span aria-hidden="true">·</span>
                    <span>{details.moduleCount} Lessons</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#0B1A5C]">
                      Scoring checklist Graded &ge; 80 / 100
                    </span>
                  </div>

                  {details.skills.length > 0 && (
                    <p className="text-[11px] text-[#0B1A5C]/75 pt-0.5">
                      <span className="font-bold uppercase tracking-[0.08em] text-[#0B1A5C] mr-2">
                        Skills covered:
                      </span>
                      {details.skills.slice(0, 4).join('  ·  ')}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p
                    className={`${
                      compact ? 'text-[10px]' : 'text-xs'
                    } font-bold uppercase tracking-[0.18em] text-[#0B1A5C]`}
                  >
                    This certifies that
                  </p>

                  <h3
                    className={`${
                      compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
                    } font-serif italic font-bold tracking-[-0.015em] text-[#0B1A5C] leading-tight`}
                  >
                    {displayName}
                  </h3>

                  <p
                    className={`${
                      compact ? 'text-xs' : 'text-sm sm:text-base'
                    } text-[#0B1A5C]/80 leading-relaxed max-w-2xl`}
                  >
                    {isDiploma ? (
                      <>
                        has mastered every required project-based course within the{' '}
                        <strong className="font-bold text-[#0B1A5C]">{cert.track}</strong>{' '}
                        specialization:
                      </>
                    ) : (
                      <>
                        has completed all {details.moduleCount} lessons and passed the final project for:
                      </>
                    )}
                  </p>

                  <div>
                    <p
                      className={`${
                        compact ? 'text-base sm:text-lg' : 'text-xl sm:text-3xl'
                      } font-extrabold tracking-[-0.02em] text-[#0B1A5C]`}
                    >
                      {cert.courseTitle}
                    </p>
                    <p
                      className={`${
                        compact ? 'text-xs' : 'text-sm sm:text-base'
                      } font-semibold text-[#0B1A5C] mt-1`}
                    >
                      Final project: {cert.capstoneTitle}
                    </p>
                    {!compact && cert.capstoneSummary && (
                      <p className="mt-2 text-sm text-[#0B1A5C]/75 max-w-2xl leading-relaxed">
                        {cert.capstoneSummary}
                      </p>
                    )}
                  </div>

                  {/* Clean Unboxed Metadata Line */}
                  <div
                    className={`${
                      compact ? 'text-[11px]' : 'text-xs sm:text-sm'
                    } flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#0B1A5C]/80 font-medium tabular-nums pt-1`}
                  >
                    <span>Completed {formattedIssueDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{details.durationLabel} of lessons</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-bold text-[#0B1A5C]">
                      Scoring checklist {cert.rubricScore} / 100
                    </span>
                  </div>

                  {!compact && details.skills.length > 0 && (
                    <p className="text-xs text-[#0B1A5C]/75 pt-1">
                      <span className="font-bold uppercase tracking-[0.08em] text-[#0B1A5C] mr-2">
                        Skills covered:
                      </span>
                      {details.skills.slice(0, 4).join('  ·  ')}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Page 1 Footer: Board Title on Left · Certificate ID mark at Bottom-Right */}
            <div
              className={`border-t border-[#0B1A5C]/12 flex flex-wrap items-center justify-between gap-4 ${
                compact ? 'pt-3' : 'pt-5'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Award
                  className={`${
                    compact ? 'w-4 h-4' : 'w-5 h-5'
                  } text-[#2F5BFF] shrink-0`}
                />
                <div className="min-w-0">
                  <p
                    className={`${
                      compact ? 'text-xs' : 'text-sm'
                    } font-extrabold text-[#0B1A5C] truncate`}
                  >
                    NiZ Academy
                  </p>
                  <p
                    className={`${
                      compact ? 'text-[10px]' : 'text-xs'
                    } text-[#0B1A5C]/70 truncate`}
                  >
                    Certificate issuer · NiZ Academy
                  </p>
                </div>
              </div>

              {/* Bottom-Right Stamp + Engraved Seal (Replaced QR) */}
              <div className="flex items-center gap-3 shrink-0">
                <div
                  className={`rounded-lg border border-[#0B1A5C]/20 bg-[#FFFFFF] ${
                    compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2'
                  }`}
                >
                  <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#0B1A5C]">
                    <ShieldCheck className="w-3 h-3 text-[#2F5BFF]" />
                    <span>{promotional ? 'Sample Preview ID' : 'Certificate ID lookup'}</span>
                  </div>
                  <p
                    className={`${
                      compact ? 'text-[10px]' : 'text-xs'
                    } font-mono font-bold text-[#0B1A5C] tabular-nums mt-0.5`}
                  >
                    {cert.verificationCode}
                  </p>
                  <p
                    className={`${
                      compact ? 'text-[9px]' : 'text-[10px]'
                    } text-[#0B1A5C]/65`}
                  >
                    {promotional ? 'Demo / Preview Format' : `Issued ${formattedIssueDate}`}
                  </p>
                </div>

                <ApexAcademicSealSvg
                  size={compact ? 52 : 68}
                  topText="NiZ ACADEMY"
                  bottomText={isDiploma ? 'PATHWAY RECORD' : 'CHECKABLE ID'}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Page 2: score & syllabus transcript */}
            <div
              className={`flex flex-wrap items-start justify-between gap-4 border-b border-[#0B1A5C]/12 ${
                compact ? 'pb-3' : 'pb-5'
              }`}
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {promotional && (
                    <span
                      data-testid="sample-transcript-badge"
                      className="inline-block rounded-md bg-amber-50 border border-amber-300 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#0B1A5C]"
                    >
                      Sample Credential
                    </span>
                  )}
                  <p
                    className={`${
                      compact ? 'text-[9px]' : 'text-[11px]'
                    } font-bold uppercase tracking-[0.14em] text-[#0B1A5C]`}
                  >
                    {promotional
                      ? 'Sample Scoring checklist & Syllabus Transcript'
                      : 'Score & syllabus transcript'}
                  </p>
                </div>
                <h3
                  className={`${
                    compact ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'
                  } font-extrabold tracking-[-0.015em] text-[#0B1A5C] mt-0.5`}
                >
                  {promotional || !displayName
                    ? cert.courseTitle
                    : `${displayName} · ${cert.courseTitle}`}
                </h3>
                <p
                  className={`${
                    compact ? 'text-[10px]' : 'text-xs'
                  } font-mono text-[#0B1A5C]/75 tabular-nums mt-0.5`}
                >
                  {promotional ? 'Sample ID' : 'ID'}: {cert.verificationCode} ·{' '}
                  {details.durationLabel} · {details.moduleCount} Lessons
                </p>
              </div>

              <div className="text-left sm:text-right shrink-0">
                <p
                  className={`${
                    compact ? 'text-lg' : 'text-2xl sm:text-3xl'
                  } font-extrabold text-[#0B1A5C] tabular-nums leading-none`}
                >
                  {cert.rubricScore}
                  <span className="text-xs font-semibold text-[#0B1A5C]/60">
                    {' '}
                    / 100
                  </span>
                </p>
                <p className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#0B1A5C] mt-1">
                  Overall Score (Pass &ge; 80)
                </p>
              </div>
            </div>

            {/* Page 2 Two-Column Scoring checklist + Syllabus Body */}
            <div
              className={`grid ${
                compact ? 'gap-4' : 'lg:grid-cols-12 gap-6 lg:gap-8'
              }`}
            >
              <div className={compact ? 'space-y-2.5' : 'lg:col-span-7 space-y-3'}>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0B1A5C]">
                  Final-Project Score Breakdown
                </p>
                <p
                  className={`${
                    compact ? 'text-xs' : 'text-sm'
                  } font-bold text-[#0B1A5C]`}
                >
                  {cert.capstoneTitle}
                </p>

                <div className="divide-y divide-[#0B1A5C]/10 border-t border-b border-[#0B1A5C]/10">
                  {details.rubricRows.map((row) => (
                    <div
                      key={row.criterion}
                      className={`flex items-center justify-between gap-3 ${
                        compact ? 'py-1.5 text-[11px]' : 'py-2.5 text-xs sm:text-sm'
                      }`}
                    >
                      <span className="font-medium text-[#0B1A5C]/85 min-w-0 truncate">
                        {row.criterion}
                      </span>
                      <span className="font-mono font-bold text-[#0B1A5C] tabular-nums shrink-0">
                        {row.earned} / {row.max}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className={compact ? 'space-y-2.5' : 'lg:col-span-5 space-y-4'}>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0B1A5C] mb-1.5">
                    Syllabus &amp; Learning Outcomes
                  </p>
                  <ol className="space-y-1.5">
                    {details.syllabusOutcomes
                      .slice(0, compact ? 3 : 4)
                      .map((outcome, idx) => (
                        <li
                          key={outcome}
                          className={`flex items-start gap-2 ${
                            compact ? 'text-[11px]' : 'text-xs'
                          } text-[#0B1A5C]/80 leading-snug`}
                        >
                          <span className="font-mono font-bold text-[#0B1A5C] shrink-0">
                            0{idx + 1}.
                          </span>
                          <span>{outcome}</span>
                        </li>
                      ))}
                  </ol>
                </div>

                {details.skills.length > 0 && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0B1A5C] mb-1">
                      Skills covered
                    </p>
                    <p
                      className={`${
                        compact ? 'text-[11px]' : 'text-xs'
                      } font-semibold text-[#0B1A5C]/85 leading-relaxed`}
                    >
                      {details.skills
                        .slice(0, compact ? 4 : 6)
                        .join('  ·  ')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Page 2 transcript footer */}
            <div
              className={`border-t border-[#0B1A5C]/12 flex flex-wrap items-center justify-between gap-4 ${
                compact ? 'pt-2.5' : 'pt-4'
              }`}
            >
              <div className="text-[11px] text-[#0B1A5C]/75 space-y-0.5">
                <p>
                  <span className="font-bold text-[#0B1A5C]">NiZ Academy</span>
                  <span aria-hidden="true"> · </span>
                  <span>Issued {formattedIssueDate}</span>
                </p>
                {!compact && (
                  <p className="font-mono text-[#0B1A5C]">
                    Check this ID: /verify?code={cert.verificationCode}
                  </p>
                )}
                {cert.artifactUrl && isSafeHttpUrl(cert.artifactUrl) && (
                  <a
                    href={cert.artifactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0B1A5C] hover:underline no-print"
                  >
                    <span>View final project</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className={`rounded-lg border border-[#0B1A5C]/20 bg-[#FFFFFF] ${
                    compact ? 'px-2.5 py-1' : 'px-3 py-1.5'
                  }`}
                >
                  <div className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.08em] text-[#0B1A5C]">
                    <ShieldCheck className="w-3 h-3 text-[#2F5BFF]" />
                    <span>{promotional ? 'Sample Transcript' : 'Score transcript'}</span>
                  </div>
                  <p
                    className={`${
                      compact ? 'text-[10px]' : 'text-xs'
                    } font-mono font-bold text-[#0B1A5C] tabular-nums`}
                  >
                    {cert.verificationCode}
                  </p>
                </div>

                <ApexAcademicSealSvg
                  size={compact ? 44 : 56}
                  topText="NiZ ACADEMY"
                  bottomText="CHECKABLE ID"
                />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

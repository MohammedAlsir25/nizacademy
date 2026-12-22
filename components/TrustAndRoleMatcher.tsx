'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Clock,
  Layers,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { getCourseSummaryById } from '@/lib/catalog-index';
import type { CourseSummary } from '@/lib/curriculum-types';
import { getCourseThumbnail } from '@/lib/course-assets';
import { courseDurationMinutes, formatDuration } from '@/lib/course-metrics';
import { CourseCoverImage } from './CourseCoverImage';
import {
  CAREER_ROLES,
  ECOSYSTEM_BENCHMARKS,
} from '@/lib/career-outcomes';
import {
  ScrollReveal,
  SPRING_CRITICALLY_DAMPED,
  SPRING_SNAPPY,
} from './FluidPrimitives';

interface TrustAndRoleMatcherProps {
  bookmarkedCourseIds?: string[];
  onToggleBookmark?: (courseId: string) => void;
  onPreviewCourse: (course: CourseSummary) => void;
  onSelectCourse?: (course: CourseSummary) => void;
}

export function TrustAndRoleMatcher({
  bookmarkedCourseIds = [],
  onToggleBookmark,
  onPreviewCourse,
  onSelectCourse,
}: TrustAndRoleMatcherProps) {
  const router = useRouter();
  const [selectedRoleId, setSelectedRoleId] = useState<string>(CAREER_ROLES[0].id);
  const [showAllRoles, setShowAllRoles] = useState(false);
  const cardDragOriginRef = useRef<{ x: number; y: number } | null>(null);

  const visibleRoles = showAllRoles ? CAREER_ROLES : CAREER_ROLES.slice(0, 4);

  const activeRole =
    CAREER_ROLES.find((role) => role.id === selectedRoleId) ?? CAREER_ROLES[0];

  const matchedCourses = activeRole.courseIds
    .map((id) => getCourseSummaryById(id))
    .filter((course): course is CourseSummary => Boolean(course));

  return (
    <>
      {/* Clean 4-Unit Ecosystem Benchmark Strip (Miller's Law) */}
      <section
        aria-label="Academy Learning Ecosystem"
        className="bg-white border-y border-slate-200 py-5"
      >
        <div className="apex-container">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-[#2F5BFF] shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#2F5BFF] shrink-0" />
              <span>What you will build</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-1 lg:max-w-3xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              {ECOSYSTEM_BENCHMARKS.slice(0, 4).map((item) => (
                <div
                  key={item.label}
                  className="pt-2 sm:pt-0 sm:pl-4 first:pt-0 first:pl-0 flex flex-col justify-center"
                >
                  <span className="text-xs font-bold text-[#0B0F14] leading-tight">
                    {item.label}
                  </span>
                  <span className="text-[11px] font-medium text-[#5A6B84] mt-0.5">
                    {item.detail}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Career Role Matcher */}
      <section id="role-matcher" className="apex-section bg-[#FFFFFF] border-b border-slate-200">
        <div className="apex-container">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold tracking-[0.06em] uppercase text-[#2F5BFF]">
                  Career Pathway Matcher
                </p>
                <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-[#0B0F14] text-balance">
                  Choose your target role, see the exact final projects
                </h2>
                <p className="mt-3 text-base text-[#46536A] leading-relaxed">
                  Pick a job you are aiming for to see the skills involved, how long it takes, and which courses lead there.
                </p>
              </div>

              <Link
                href="/courses"
                className="tactile-press inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-[#0B0F14] text-xs font-bold whitespace-nowrap self-start lg:self-auto shadow-xs"
              >
                <span>Browse All 14 Courses</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#2F5BFF]" />
              </Link>
            </div>
          </ScrollReveal>

          {/* Role Switcher Tabs with Hick's Law Progressive Disclosure (4 Primary Roles + Reveal) */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Target career roles"
            >
              {visibleRoles.map((role) => {
                const active = role.id === selectedRoleId;
                return (
                  <button
                    key={role.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedRoleId(role.id)}
                    className={`tactile-press relative min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                      active
                        ? 'bg-[#2F5BFF] border-[#2F5BFF] text-white shadow-[0_6px_16px_rgba(47,91,255,0.22)]'
                        : 'bg-white text-[#0B0F14] hover:text-[#2F5BFF] border-slate-300 hover:border-[#2F5BFF]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="role-matcher-pill"
                        transition={SPRING_CRITICALLY_DAMPED}
                        className="absolute inset-0 rounded-[11px] bg-[#2F5BFF]"
                      />
                    )}
                    <span className="relative z-10">{role.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {CAREER_ROLES.length > 4 && (
              <button
                type="button"
                onClick={() => setShowAllRoles((prev) => !prev)}
                className="tactile-press min-h-[44px] px-3.5 py-2 rounded-xl border border-dashed border-slate-300 hover:border-[#2F5BFF] text-xs font-semibold text-[#2F5BFF] bg-white/70 hover:bg-white cursor-pointer whitespace-nowrap shrink-0"
              >
                {showAllRoles
                  ? 'Show Top 4'
                  : `+ ${CAREER_ROLES.length - 4} More Roles`}
              </button>
            )}
          </div>

          {/* Role Profile + Matched Courses Stage */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeRole.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={SPRING_SNAPPY}
              className="grid lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Career Outcomes Summary Card */}
              <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-7 shadow-[0_12px_32px_rgba(11,15,20,0.05)]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
                  <span className="inline-flex items-center gap-2 text-xs font-bold text-[#2F5BFF] uppercase tracking-[0.05em]">
                    <Briefcase className="w-4 h-4 shrink-0" />
                    <span>{activeRole.roleTitle}</span>
                  </span>
                  <span className="text-xs font-bold text-[#46536A] tabular-nums">
                    {matchedCourses.length} Courses
                  </span>
                </div>

                <h3 className="mt-5 text-2xl font-extrabold tracking-[-0.015em] leading-snug text-[#0B0F14]">
                  {activeRole.headline}
                </h3>

                <p className="mt-3 text-sm text-[#46536A] leading-relaxed">
                  {activeRole.summary}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 pt-5 border-t border-slate-100">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#46536A]">
                      <Layers className="w-3.5 h-3.5 text-[#2F5BFF]" />
                      <span>Curriculum Focus</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#0B0F14]">
                      {activeRole.focusArea}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.04em] text-[#46536A]">
                      <Clock className="w-3.5 h-3.5 text-[#2F5BFF]" />
                      <span>Timeline</span>
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#0B0F14]">
                      {activeRole.completionTimeline}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-5 border-t border-slate-100">
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#5A6B84] mb-1.5">
                    Skills you will practise
                  </p>
                  <p className="text-xs font-semibold text-[#0B0F14] leading-relaxed">
                    {activeRole.keySkills.join(' · ')}
                  </p>
                </div>
              </div>

              {/* Right Matched Course Sequence */}
              <div className="lg:col-span-7">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#46536A]">
                    Recommended Sequence ({matchedCourses.length} Project-Based Courses)
                  </p>

                </div>

                <div className="grid grid-cols-1 min-[560px]:grid-cols-2 lg:grid-cols-3 gap-4">
                  {matchedCourses.map((course, idx) => {
                    const thumb = getCourseThumbnail(course);
                    const isBookmarked = bookmarkedCourseIds.includes(course.id);
                    return (
                      <motion.article
                        key={course.id}
                        data-testid={`role-course-card-${course.id}`}
                        whileHover={{ y: -4 }}
                        transition={SPRING_CRITICALLY_DAMPED}
                        onPointerDown={(e) => {
                          cardDragOriginRef.current = { x: e.clientX, y: e.clientY };
                        }}
                        onClick={(e) => {
                          const targetEl = e.target as HTMLElement | null;
                          if (targetEl?.closest('button, a')) return;
                          const origin = cardDragOriginRef.current;
                          cardDragOriginRef.current = null;
                          if (
                            origin &&
                            Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 8
                          ) {
                            return;
                          }
                          router.push(`/courses/${course.slug}`);
                        }}
                        className="h-full min-w-0 rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col justify-between shadow-[0_8px_24px_rgba(11,15,20,0.05)] hover:shadow-[0_14px_32px_rgba(47,91,255,0.12)] hover:border-[#2F5BFF]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5BFF] transition-all cursor-pointer"
                      >
                        <div>
                          <div className="relative aspect-[4/3] w-full bg-[#2F5BFF] overflow-hidden">
                            <Link
                              href={`/courses/${course.slug}`}
                              className="group/thumb relative block h-full w-full"
                            >
                              <CourseCoverImage
                                src={thumb}
                                alt={`${course.title} course cover`}
                                courseId={course.id}
                                track={course.track}
                                sizes="(max-width: 559px) 90vw, (max-width: 1024px) 40vw, 260px"
                              />
                              <span className="sr-only">{course.title} course page</span>
                            </Link>

                            {onToggleBookmark && (
                              <button
                                type="button"
                                onClick={() => onToggleBookmark(course.id)}
                                aria-pressed={isBookmarked}
                                aria-label={
                                  isBookmarked
                                    ? `Remove ${course.title} from saved courses`
                                    : `Save ${course.title} to bookmarks`
                                }
                                className={`tactile-press absolute top-2.5 right-2.5 z-30 w-11 h-11 rounded-full flex items-center justify-center border shadow-xs cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F53C] focus-visible:ring-offset-2 ${
                                  isBookmarked
                                    ? 'bg-[#FBFEEF] border-[#D4F53C] text-[#0B1A5C]'
                                    : 'bg-white/90 hover:bg-white border-slate-200 text-[#2A3444]'
                                }`}
                              >
                                <Bookmark
                                  className={`w-3.5 h-3.5 ${
                                    isBookmarked ? 'fill-[#2F5BFF] text-[#2F5BFF]' : ''
                                  }`}
                                />
                              </button>
                            )}
                          </div>

                          <div className="p-4">
                            <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[#46536A]">
                              <span className="text-[#2F5BFF]">
                                Step 0{idx + 1} · {course.level}
                              </span>
                              <span className="text-[#46536A] tabular-nums">
                                {formatDuration(courseDurationMinutes(course))}
                              </span>
                            </div>

                            <h3 className="mt-1.5 text-sm font-extrabold text-[#0B0F14] leading-snug">
                              <Link
                                href={`/courses/${course.slug}`}
                                className="tap-link hover:text-[#2F5BFF] transition-colors"
                              >
                                {course.title}
                              </Link>
                            </h3>

                            <p className="mt-1.5 text-xs text-[#5A6B84] leading-relaxed">
                              Final project: <span className="font-semibold text-[#2A3444]">{course.capstoneTitle}</span>
                            </p>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                          {onSelectCourse ? (
                            <button
                              type="button"
                              onClick={() => onSelectCourse(course)}
                              className="min-h-[44px] px-1 text-xs font-bold text-[#46536A] hover:text-[#2F5BFF] cursor-pointer transition-colors"
                            >
                              Syllabus
                            </button>
                          ) : (
                            <Link
                              href={`/courses/${course.slug}`}
                              className="min-h-[44px] inline-flex items-center px-1 text-xs font-bold text-[#46536A] hover:text-[#2F5BFF]"
                            >
                              Syllabus
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => onPreviewCourse(course)}
                            className="tactile-press min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#2F5BFF] hover:bg-[#0B1A5C] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            <span>Try Lesson 1</span>
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>
    </>
  );
}

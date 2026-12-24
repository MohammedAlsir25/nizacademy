'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Loader2,
  Play,
  Search,
  SearchX,
  X,
} from 'lucide-react';
import { COURSE_CATALOG, TRACK_FILTERS } from '@/lib/catalog-index';
import type { CourseSummary, DisciplineTrack, SkillLevel } from '@/lib/curriculum-types';
import { getCourseThumbnail } from '@/lib/course-assets';
import {
  courseDurationMinutes,
  formatDuration,
  totalDurationMinutes,
} from '@/lib/course-metrics';
import type { CertificateRecord, EnrollmentRecord } from '@/lib/storage';
import { CURATED_STARTER_IDS } from '@/lib/marketing-principles';
import { useLang } from '@/lib/i18n';
import { CourseCoverImage } from './CourseCoverImage';
import { InlineMarkdown } from './InlineMarkdown';
import { PRICING_PLANS, formatPlanPrice } from '@/lib/pricing';
import {
  AttentionPulse,
  RollingNumber,
  ScrollReveal,
  SPRING_CRITICALLY_DAMPED,
} from './FluidPrimitives';

const TRACK_BRIEF_SUMMARIES: Record<'All Pathways' | DisciplineTrack, string> = {
  'All Pathways': '14 courses across 3 career pathways — finish a pathway to earn its diploma.',
  'Engineering, AI & Automation': 'Python, Prompt Engineering, ML, Full-Stack TypeScript & AI for Business Leaders.',
  'Data, SQL & IT Operations': 'SQL, Data Analyst BI, Cyber Security, Excel Finance & IT Support.',
  'Design, Growth & Social': 'UI/UX Product Design, Agile PM, Growth & Social Strategy.',
};

interface CourseCatalogProps {
  variant?: 'featured' | 'full';
  initialTrack?: 'All Pathways' | DisciplineTrack;
  enrollments: Record<string, EnrollmentRecord>;
  certificates: Record<string, CertificateRecord>;
  bookmarkedCourseIds?: string[];
  savedOnly?: boolean;
  loadingCourseId?: string | null;
  onSavedOnlyChange?: (savedOnly: boolean) => void;
  onToggleBookmark?: (courseId: string) => void;
  isAuthenticated: boolean;
  onSelectCourse?: (course: CourseSummary) => void;
  onResumeCourse: (course: CourseSummary) => void;
  onPreviewCourse: (course: CourseSummary) => void;
}

export function CourseCatalog({
  variant = 'featured',
  initialTrack = 'All Pathways',
  enrollments,
  certificates,
  bookmarkedCourseIds = [],
  savedOnly: controlledSavedOnly,
  loadingCourseId,
  onSavedOnlyChange,
  onToggleBookmark,
  isAuthenticated,
  onResumeCourse,
  onPreviewCourse,
}: CourseCatalogProps) {
  const router = useRouter();
  const { t } = useLang();
  const trackLabel = (track: string): string =>
    t(
      track === 'All Pathways'
        ? 'trackAll'
        : track === 'Engineering, AI & Automation'
          ? 'trackEngineering'
          : track === 'Data, SQL & IT Operations'
            ? 'trackData'
            : 'trackBusiness',
    );
  const cardDragOriginRef = useRef<{ x: number; y: number } | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<'All Pathways' | DisciplineTrack>(
    initialTrack
  );
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [internalSavedOnly, setInternalSavedOnly] = useState(false);

  const savedOnly = controlledSavedOnly ?? internalSavedOnly;
  const setSavedOnly = (next: boolean) => {
    setInternalSavedOnly(next);
    onSavedOnlyChange?.(next);
  };

  const savedSet = useMemo(() => new Set(bookmarkedCourseIds), [bookmarkedCourseIds]);

  const trackSummaries = useMemo(
    () =>
      TRACK_FILTERS.map((track) => {
        const items =
          track === 'All Pathways'
            ? COURSE_CATALOG
            : COURSE_CATALOG.filter((course) => course.track === track);
        const totalMinutes = totalDurationMinutes(items);
        const totalLessons = items.reduce((sum, c) => sum + c.moduleCount, 0);
        return {
          track,
          count: items.length,
          totalMinutes,
          totalLessons,
          tagline: TRACK_BRIEF_SUMMARIES[track],
        };
      }),
    []
  );

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    // APEX-10: rank by where the query matches — exact title first, then
    // title, final project, lesson titles, skills/outcomes, then description.
    // The pathway name is deliberately NOT searched: searching "SQL" used
    // to return every course in the "Data, SQL & IT Operations" pathway
    // (including IT Support) even when the course never teaches SQL.
    const scoreCourse = (course: CourseSummary): number => {
      if (!q) return 0;
      const count = (text: string) =>
        text.toLowerCase().split(q).length - 1;
      let score = 0;
      if (course.title.toLowerCase() === q) score += 100;
      else if (course.title.toLowerCase().includes(q)) score += 50;
      score += count(course.capstoneTitle) * 10;
      score +=
        course.modulesMeta.reduce((sum, m) => sum + count(m.title), 0) * 5;
      score += course.outcomes.reduce((sum, o) => sum + count(o), 0) * 3;
      score += count(course.subtitle);
      return score;
    };
    return COURSE_CATALOG.filter((course) => {
      if (selectedTrack !== 'All Pathways' && course.track !== selectedTrack) return false;
      if (variant === 'full' && selectedLevel !== 'All' && course.level !== selectedLevel) {
        return false;
      }
      if (savedOnly && !savedSet.has(course.id)) return false;
      if (q && scoreCourse(course) === 0) return false;
      return true;
    })
      .map((course, index) => ({ course, index, score: scoreCourse(course) }))
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .map(({ course }) => course);
  }, [selectedTrack, selectedLevel, searchQuery, savedOnly, savedSet, variant]);

  const isSearchingOrSaved = Boolean(searchQuery.trim()) || savedOnly;

  const displayedCourses = useMemo(() => {
    if (variant === 'full' || isSearchingOrSaved) return filteredCourses;
    if (selectedTrack === 'All Pathways') {
      const curated = CURATED_STARTER_IDS.map((id) =>
        filteredCourses.find((course) => course.id === id)
      ).filter((course): course is CourseSummary => Boolean(course));
      if (curated.length === 3) return curated;
    }
    return filteredCourses.slice(0, 3);
  }, [filteredCourses, selectedTrack, variant, isSearchingOrSaved]);

  const trackCatalogHref =
    selectedTrack === 'All Pathways'
      ? '/courses'
      : `/courses?track=${encodeURIComponent(selectedTrack)}`;

  const isCuratedThreeMode =
    variant === 'featured' && !isSearchingOrSaved && displayedCourses.length <= 3;
  const gridColumnsClass = isCuratedThreeMode ? 'lg:grid-cols-3' : 'lg:grid-cols-4';

  return (
    <section
      id="catalog"
      className={variant === 'featured' ? 'apex-section bg-(--bg-canvas)' : 'py-8 md:py-10 bg-(--bg-canvas)'}
    >
      <div className="apex-container">
        {/* Catalog Header + Search & Saved Filter */}
        <ScrollReveal>
          <div className={`flex flex-col lg:flex-row lg:items-end justify-between gap-4 ${variant === 'featured' ? 'mb-6' : 'mb-5'}`}>
            <div>
              <p className="text-xs font-semibold tracking-[0.06em] uppercase text-(--brand-text)">
                {variant === 'featured'
                  ? t('coursesEyebrowFeatured')
                  : t('coursesTaxonomy')}
              </p>
              {variant === 'featured' ? (
                <h2 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-(--ink-primary)">
                  {t('coursesH2Featured')}
                </h2>
              ) : (
                <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-[1.12] text-(--ink-primary)">
                  {t('coursesH1')}
                </h1>
              )}
              <p className="mt-2 max-w-2xl text-sm text-(--ink-muted) leading-relaxed">
                {t('coursesTaxonomy')}. {t('coursesIntro')} {t('coursesFormatNote')}
              </p>
              <p className="mt-2 max-w-2xl text-xs text-(--ink-muted) leading-relaxed">
                <strong className="text-(--ink-primary)">{t('levelBeginner')}:</strong>{' '}
                {t('levelBeginnerDesc')}{' '}
                <strong className="text-(--ink-primary)">{t('levelIntermediate')}:</strong>{' '}
                {t('levelIntermediateDesc')}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial">
                <Search className="w-4 h-4 text-(--ink-faint) absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('coursesSearchPlaceholder')}
                  aria-label={t('coursesSearchLabel')}
                  data-testid="catalog-search-input"
                  className="w-full sm:w-64 min-h-[44px] ps-10 pe-9 py-2 rounded-xl bg-(--bg-surface) border border-(--border-hairline) text-sm text-(--ink-primary) placeholder:text-(--ink-faint) focus:outline-none focus:border-[#2F5BFF] transition-colors shadow-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t('coursesClearSearch')}
                    className="absolute end-0 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full hover:bg-(--bg-surface-muted) text-(--ink-faint) flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {variant === 'full' && (
                <select
                  value={selectedLevel}
                  onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
                  aria-label={t('coursesLevelLabel')}
                  className="tactile-press min-h-[44px] px-3.5 py-2 rounded-xl bg-(--bg-surface) border border-(--border-hairline) text-sm text-(--ink-primary) focus:outline-none focus:border-[#2F5BFF] cursor-pointer shadow-xs"
                >
                  <option value="All">{t('coursesAllLevels')}</option>
                  <option value="Beginner">{t('levelBeginnerLong')}</option>
                  <option value="Intermediate">{t('levelIntermediateLong')}</option>
                </select>
              )}

              {onToggleBookmark && (
                <AttentionPulse changeKey={bookmarkedCourseIds.length}>
                  <button
                    type="button"
                    onClick={() => setSavedOnly(!savedOnly)}
                    aria-pressed={savedOnly}
                    data-testid="catalog-saved-filter"
                    className={`tactile-press min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors shadow-xs ${
                      savedOnly
                        ? 'bg-(--bg-lime-wash) border-[#D4F53C] text-(--ink-brand)'
                        : 'bg-(--bg-surface) border-(--border-hairline) text-(--ink-secondary) hover:border-[#2F5BFF] hover:text-(--brand-text)'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        savedOnly || bookmarkedCourseIds.length > 0
                          ? 'fill-[#2F5BFF] text-(--brand-text)'
                          : ''
                      }`}
                    />
                    <span className="tabular-nums">
                      {t('coursesSaved', { count: bookmarkedCourseIds.length })}
                    </span>
                  </button>
                </AttentionPulse>
              )}

              {variant === 'featured' && (
                <Link
                  href="/courses"
                  className="tactile-press min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-(--bg-surface) hover:bg-[#2F5BFF] border border-(--border-hairline) hover:border-[#2F5BFF] text-(--ink-primary) hover:text-white text-xs font-bold whitespace-nowrap transition-colors shadow-xs"
                >
                  <span>{t('coursesAllCount', { count: COURSE_CATALOG.length })}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                </Link>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Scroll-Snap Track Shelf (Scroll Snap + Rolling Track Stats + Morphing Active Border) */}
        <div className="mb-5">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <AttentionPulse changeKey={`${selectedTrack}-${selectedLevel}-${searchQuery}-${filteredCourses.length}`}>
              <p
                className="text-xs font-semibold text-(--ink-muted) tabular-nums"
                data-testid="catalog-result-count"
              >
                {isCuratedThreeMode ? (
                  <>
                    <strong className="text-(--ink-primary)">3</strong> {t('coursesCurated')}{' '}
                    <strong className="text-(--brand-text)">{trackLabel(selectedTrack)}</strong> ·{' '}
                    <span className="font-normal text-(--ink-faint)">{t('coursesJamNote')}</span>
                  </>
                ) : (
                  <>
                    {t('coursesShowing')}{' '}
                    <strong className="text-(--ink-primary)"><RollingNumber value={displayedCourses.length} /></strong>{' '}
                    {t(displayedCourses.length === 1 ? 'coursesMatchingOne' : 'coursesMatchingMany')}{' '}
                    {t('coursesAcross')}{' '}
                    <strong className="text-(--brand-text)">{trackLabel(selectedTrack)}</strong>
                  </>
                )}
              </p>
            </AttentionPulse>
          </div>

          <div
            data-testid="snap-track-shelf"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            {trackSummaries.map((item) => {
              const active = selectedTrack === item.track;
              return (
                <button
                  key={item.track}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedTrack(item.track)}
                  data-testid={`track-shelf-card-${item.track}`}
                  className={`tactile-press relative h-full text-start rounded-2xl p-4 border transition-colors cursor-pointer ${
                    active
                      ? 'bg-(--bg-wash) border-[#2F5BFF] shadow-xs'
                      : 'bg-(--bg-surface) border-(--border-hairline) hover:border-[#2F5BFF]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold tabular-nums">
                    <span className={active ? 'text-(--brand-text)' : 'text-(--ink-muted)'}>
                      {t('trackCoursesCount', { count: item.count })} · {formatDuration(item.totalMinutes)}
                    </span>
                    <span className="text-(--ink-muted)">
                      {t('trackLessonsCount', { count: item.totalLessons })}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs sm:text-[13px] font-extrabold text-(--ink-primary) leading-snug">
                    {trackLabel(item.track)}
                  </p>
                  <p className="mt-1 text-[11px] text-(--ink-faint) leading-relaxed">
                    {item.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Track Filter Tabs (4 Core Choices = Miller/Hick Sweet Spot) */}
        <div
          role="group"
          aria-label={t('coursesFilterLabel')}
          data-testid="catalog-track-filter-bar"
          className={`flex flex-wrap items-center gap-2 py-1.5 pb-3 border-b border-(--border-hairline) ${
            variant === 'featured' ? 'mb-6' : 'mb-5'
          }`}
        >
          {TRACK_FILTERS.map((track) => {
            const active = selectedTrack === track;
            return (
              <button
                key={track}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTrack(track)}
                className={`tactile-press relative min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                  active
                    ? 'bg-[#2F5BFF] border-[#2F5BFF] text-white shadow-[0_6px_16px_rgba(47,91,255,0.2)]'
                    : 'bg-(--bg-surface) text-(--ink-primary) hover:text-(--brand-text) border-(--border-strong) hover:border-[#2F5BFF]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={`catalog-track-pill-${variant}`}
                    transition={SPRING_CRITICALLY_DAMPED}
                    className="absolute inset-0 rounded-[11px] bg-[#2F5BFF]"
                  />
                )}
                <span className="relative z-10">{trackLabel(track)}</span>
              </button>
            );
          })}
        </div>

        <p className="sr-only" aria-live="polite">
          {t(displayedCourses.length === 1 ? 'coursesShownSrOne' : 'coursesShownSr', {
            count: displayedCourses.length,
          })}
        </p>

        {/* Responsive course grid: full card text at every width, no carousel truncation */}
        {displayedCourses.length === 0 ? (
          <div className="rounded-2xl bg-(--bg-surface) border border-dashed border-(--border-strong) px-6 py-12 text-center shadow-sm">
            <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-(--bg-wash) text-(--brand-text)"><SearchX className="h-5 w-5" aria-hidden="true" /></span>
            <p className="text-lg font-bold text-(--ink-primary)">
              {savedOnly && bookmarkedCourseIds.length === 0
                ? t('coursesEmptySaved')
                : t('coursesEmptyFilters')}
            </p>
            <p className="mt-2 text-sm text-(--ink-muted) max-w-md mx-auto">
              {savedOnly && bookmarkedCourseIds.length === 0
                ? t('coursesEmptySavedBody')
                : t('coursesEmptyFiltersBody')}
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTrack('All Pathways');
                setSelectedLevel('All');
                setSearchQuery('');
                setSavedOnly(false);
              }}
              className="tactile-press mt-6 min-h-[44px] px-5 py-2.5 rounded-full bg-[#2F5BFF] hover:bg-(--brand-primary-hover) text-white text-sm font-bold cursor-pointer"
            >
              {t('coursesReset')}
            </button>
          </div>
        ) : (
          <>
            <div
              data-testid="course-catalog-list"
              className={`grid grid-cols-1 min-[560px]:grid-cols-2 ${gridColumnsClass} gap-4`}
            >
              {displayedCourses.map((course) => {
                const enrollment = enrollments[course.id];
                const certificate = certificates[course.id];
                const isBookmarked = savedSet.has(course.id);
                const isLoading = loadingCourseId === course.id;
                const completedCount = enrollment
                  ? Object.values(enrollment.modules).filter((m) => m.completed).length
                  : 0;
                const percentComplete = Math.round(
                  (completedCount / Math.max(1, course.moduleCount)) * 100
                );
                const thumb = getCourseThumbnail(course);
                return (
                  <div key={course.id} className="min-w-0 h-full">
                    <article
                      data-testid={`tilted-course-card-${course.id}`}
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
                      className="h-full w-full flex flex-col justify-between rounded-2xl bg-(--bg-surface) text-(--ink-primary) border border-(--border-hairline) overflow-hidden shadow-[0_8px_24px_rgba(11,15,20,0.05)] hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(47,91,255,0.12)] hover:border-[#2F5BFF]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5BFF] transition-all cursor-pointer"
                    >
                      {/* Top Landscape Course Cover Link + Sibling Bookmark Button */}
                      <div className="relative aspect-[4/3] shrink-0 w-full bg-[#2F5BFF] overflow-hidden">
                        <Link
                          href={`/courses/${course.slug}`}
                          data-testid={`course-card-image-link-${course.id}`}
                          className="group/thumb relative block h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F53C] focus-visible:ring-inset"
                        >
                          <CourseCoverImage
                            src={thumb}
                            alt={`${course.title} course cover`}
                            courseId={course.id}
                            track={course.track}
                            sizes="(max-width: 559px) 90vw, (max-width: 1024px) 45vw, 380px"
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
                            data-testid={`bookmark-course-${course.id}`}
                            className={`tactile-press absolute top-2.5 end-2.5 z-30 w-11 h-11 rounded-full flex items-center justify-center border shadow-sm cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4F53C] focus-visible:ring-offset-2 ${
                              isBookmarked
                                ? 'bg-(--bg-lime-wash) border-[#D4F53C] text-(--ink-brand)'
                                : 'bg-white/95 hover:bg-(--bg-surface) border-(--border-hairline) text-(--ink-secondary)'
                            }`}
                          >
                            <Bookmark
                              className={`w-4 h-4 ${
                                isBookmarked ? 'fill-[#2F5BFF] text-(--brand-text)' : ''
                              }`}
                            />
                          </button>
                        )}

                        {/* Daylight Frosted Glass Circular Progress Indicator */}
                        {enrollment && !certificate && (
                          <div className="pointer-events-none absolute bottom-2.5 end-2.5 z-30 glass-daylight-chip text-(--ink-primary) px-2.5 py-1 rounded-full flex items-center gap-2 shadow-sm">
                            <svg
                              className="w-4 h-4 -rotate-90"
                              viewBox="0 0 36 36"
                              aria-hidden="true"
                            >
                              <path
                                className="text-slate-200"
                                strokeWidth="4"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className="text-(--brand-text)"
                                strokeDasharray={`${percentComplete}, 100`}
                                strokeWidth="4"
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                            </svg>
                            <span className="text-[11px] font-extrabold tabular-nums text-(--ink-primary)">
                              {percentComplete}%
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Metadata, Title & Primary CTA */}
                      <div className="flex-1 flex flex-col justify-between min-h-0">
                        <div className="p-3.5 min-w-0">
                            <p className="text-[11px] font-semibold text-(--ink-faint) tabular-nums leading-relaxed">
                              <span className="text-(--brand-text)">{t(course.level === 'Intermediate' ? 'levelIntermediate' : 'levelBeginner')}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{formatDuration(courseDurationMinutes(course))}</span>
                              <span aria-hidden="true"> · </span>
                              <span>{t('trackLessonsCount', { count: course.moduleCount })}</span>
                            </p>

                            {variant === 'full' ? (
                              <h2 dir="ltr" className="mt-1 text-left text-sm sm:text-[15px] font-extrabold tracking-[-0.015em] text-(--ink-primary) leading-snug">
                                <Link
                                  href={`/courses/${course.slug}`}
                                  className="tap-link hover:text-(--brand-text) transition-colors"
                                >
                                  {course.title}
                                </Link>
                              </h2>
                            ) : (
                              <h3 dir="ltr" className="mt-1 text-left text-sm sm:text-[15px] font-extrabold tracking-[-0.015em] text-(--ink-primary) leading-snug">
                                <Link
                                  href={`/courses/${course.slug}`}
                                  className="tap-link hover:text-(--brand-text) transition-colors"
                                >
                                  {course.title}
                                </Link>
                              </h3>
                            )}

                            <p className="mt-1.5 text-xs text-(--ink-faint) leading-relaxed">
                              {t('cardFinalProject')}{' '}
                              <span className="font-semibold text-(--ink-secondary)">
                                <InlineMarkdown text={course.capstoneTitle} />
                              </span>
                            </p>
                            <p className="mt-1.5 text-xs text-(--ink-faint) leading-relaxed">
                              <span className="font-semibold text-(--ink-secondary)">{t('cardSkills')} </span>
                              {course.outcomes.slice(0, 2).map((skill, skillIdx) => (
                                <span key={skill}>
                                  {skillIdx > 0 ? ' · ' : ''}
                                  <InlineMarkdown text={skill} />
                                </span>
                              ))}
                            </p>
                            <p className="mt-2 text-xs font-bold text-(--ink-primary) tabular-nums">
                              <span dir="ltr" className="niz-ltr">
                                {formatPlanPrice(PRICING_PLANS.single_course, 'AED')} (
                                {formatPlanPrice(PRICING_PLANS.single_course, 'USD')})
                              </span>{' '}
                              {t('cardLifetime')}
                              <span className="font-semibold text-(--ink-faint)">
                                {' '}· {t('cardOrPlus')}{' '}
                                <span dir="ltr" className="niz-ltr">
                                  {formatPlanPrice(PRICING_PLANS.pro_monthly, 'AED')} (
                                  {formatPlanPrice(PRICING_PLANS.pro_monthly, 'USD')})
                                </span>{' '}
                                {t('cardPer31')}
                              </span>
                            </p>
                          </div>

                          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-(--border-hairline) flex items-center justify-end gap-2">

                            {certificate ? (
                              <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => onResumeCourse(course)}
                                className="tactile-press min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-(--navy-surface) text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer hover:bg-(--brand-primary-hover) disabled:opacity-60"
                              >
                                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="w-3.5 h-3.5 text-(--brand-text)" />}
                                <span>{isLoading ? t('cardOpening') : t('cardCertified')}</span>
                              </button>
                            ) : enrollment ? (
                              <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => onResumeCourse(course)}
                                className="tactile-press squash-cta min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#D4F53C] hover:bg-[#D4F53C] text-[#0B1A5C] text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                {isLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                                <span>
                                  {isLoading
                                    ? t('cardOpening')
                                    : t('cardResume', {
                                        done: completedCount,
                                        total: course.moduleCount,
                                      })}
                                </span>
                                {!isLoading && <ArrowUpRight className="w-3.5 h-3.5 rtl:-scale-x-100" />}
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={isLoading}
                                onClick={() => onPreviewCourse(course)}
                                className="tactile-press squash-cta min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#2F5BFF] hover:bg-(--brand-primary-hover) text-white text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" /> : <Play className="w-3 h-3 fill-current" />}
                                <span>
                                  {isLoading
                                    ? t('cardOpening')
                                    : isAuthenticated
                                      ? t('cardStartLesson1')
                                      : t('cardTryLesson1')}
                                </span>
                              </button>
                            )}
                          </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>

            {variant === 'featured' &&
              !isSearchingOrSaved &&
              filteredCourses.length > displayedCourses.length && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-(--ink-muted) border-t border-(--border-hairline) pt-4">
                  <span className="tabular-nums">
                    {t('coursesShowingOf', {
                      shown: displayedCourses.length,
                      total: filteredCourses.length,
                    })}{' '}
                    <strong className="text-(--ink-primary) font-semibold">{trackLabel(selectedTrack)}</strong>
                  </span>
                  <Link
                    href={trackCatalogHref}
                    className="tap-link items-center gap-1.5 font-bold text-(--brand-text) hover:text-(--ink-brand)"
                  >
                    <span>{t('coursesViewAll', { count: filteredCourses.length })}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:-scale-x-100" />
                  </Link>
                </div>
              )}
          </>
        )}
      </div>
    </section>
  );
}

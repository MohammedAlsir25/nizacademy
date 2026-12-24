export const SITE_NAME = 'NiZ Academy';
/**
 * NiZ Academy slogan (locked 22 Dec 2026, Academy only — Jobs/CV use
 * LEARN.PROVE.HIRED). "Build, don't watch" stays as course-page voice.
 */
export const SITE_TAGLINE = 'Learn. Prove. Get hired.';
export const SITE_TITLE_DEFAULT = `NiZ Academy — ${SITE_TAGLINE.replace(/\.$/, '')}`;
export const SITE_TITLE_TEMPLATE = '%s | NiZ Academy';
export const SITE_DESCRIPTION =
  'Dubai-based online academy for tech, data and design — 12-milestone builds, published rubrics, pass at 80/100. Lesson 1 free, no sign-up.';

/** Monitored NiZ umbrella inbox — the one support address shown site-wide. */
export const SUPPORT_EMAIL = 'team.nizofficial@gmail.com';
export const INSTAGRAM_URL = 'https://www.instagram.com/officialniz';
export const INSTAGRAM_HANDLE = '@officialniz';
export const LINKEDIN_URL = 'https://www.linkedin.com/company/nizacademy';

/**
 * Canonical coaching-promise wording: every short mention must say
 * "coaching" (it is not a refund guarantee); the full conditions live in
 * CAPSTONE_SHIP_GUARANTEE (lib/included-templates.ts) and the FAQ.
 */
export const GUARANTEE_SHORT_LABEL = '30-day final-project coaching promise (conditions apply)';

export const SITE_OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: SITE_TITLE_DEFAULT,
  type: 'image/png',
} as const;

export function getSiteBaseUrl(): string {
  const raw =
    process.env.APP_URL?.trim() ||
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.trim()}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL.trim()}` : '') ||
    'https://nizacademy.vercel.app';

  const normalized = raw.replace(/\/+$/, '');
  // Legacy/placeholder hosts must not become canonical after the NiZ switch:
  // stale APP_URL / VERCEL_PROJECT_PRODUCTION_URL values still point at the
  // old Apex domain (which 301-redirects), and nizacademy.com is unclaimed.
  if (
    normalized.includes('apexacademy-app.vercel.app') ||
    normalized.includes('nizacademy.com')
  ) {
    return 'https://nizacademy.vercel.app';
  }
  return normalized;
}

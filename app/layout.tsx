import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import {
  Plus_Jakarta_Sans,
  Playfair_Display,
  IBM_Plex_Mono,
  IBM_Plex_Sans_Arabic,
} from 'next/font/google';
import { LanguageProvider, SkipLink } from '@/lib/i18n';
import { NIZ_LANG_KEY, type NizLang } from '@/lib/i18n-dict';
import { FluidMotionProvider } from '@/components/FluidPrimitives';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';
import { GaAnalytics } from '@/components/GaAnalytics';
import { PwaInstall } from '@/components/PwaInstall';
import {
  getSiteBaseUrl,
  INSTAGRAM_URL,
  LINKEDIN_URL,
  SUPPORT_EMAIL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_TAGLINE,
  SITE_TITLE_DEFAULT,
  SITE_TITLE_TEMPLATE,
} from '@/lib/seo';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-arabic',
  display: 'swap',
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-mono',
  display: 'swap',
});

const resolvedBaseUrl = getSiteBaseUrl();
const googleSiteVerification =
  process.env.GOOGLE_SITE_VERIFICATION?.trim() ||
  '97W_bTYpFS8mlhKbiKp8KDhW6TgpKDrhPaUSi4urmRA';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Required for env(safe-area-inset-*) to be non-zero on notched phones;
  // sticky bars/footer pad themselves with those insets. Zoom stays enabled.
  viewportFit: 'cover',
  // Forced-dark protection: light is the forced default, so tell
  // Samsung Internet / Chrome Auto Dark not to repaint it. When the
  // user toggles dark, the boot script + ThemeToggle rewrite this
  // meta to "dark" and CSS [data-theme="dark"] declares only dark, so
  // our own dark rendering is not blocked by "only light".
  colorScheme: 'only light',
  themeColor: '#0B1A5C',
};

export const metadata: Metadata = {
  metadataBase: new URL(resolvedBaseUrl),
  applicationName: SITE_NAME,
  appleWebApp: { capable: true, title: 'NiZ Academy', statusBarStyle: 'default' },
  title: {
    default: SITE_TITLE_DEFAULT,
    template: SITE_TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    'NiZ Academy',
    'project-based learning',
    'software engineering final projects',
    'AI engineering courses',
    'interactive coding practice workspace',
    'verified tech certificates',
    'graded capstone courses',
    'tech data design courses Dubai',
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: googleSiteVerification ? { google: googleSiteVerification } : undefined,
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    shortcut: ['/icon.svg'],
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: SITE_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    url: resolvedBaseUrl,
    siteName: SITE_NAME,
    locale: 'en_US',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE_DEFAULT,
    description: SITE_DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Manual language choice persists in the niz-lang cookie so the
  // server renders the correct lang/dir/copy on first paint (no
  // EN->AR flash). First visit (no cookie) renders English and the
  // boot script below resolves the system language before paint.
  const cookieLang = (await cookies()).get(NIZ_LANG_KEY)?.value;
  const initialLang: NizLang = cookieLang === 'ar' ? 'ar' : 'en';
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': `${resolvedBaseUrl}/#organization`,
        name: SITE_NAME,
        slogan: SITE_TAGLINE,
        url: resolvedBaseUrl,
        description: SITE_DESCRIPTION,
        logo: `${resolvedBaseUrl}/icon.svg`,
        image: `${resolvedBaseUrl}${SITE_OG_IMAGE.url}`,
        email: SUPPORT_EMAIL,
        sameAs: [INSTAGRAM_URL, LINKEDIN_URL],
      },
      {
        '@type': 'WebSite',
        '@id': `${resolvedBaseUrl}/#website`,
        url: resolvedBaseUrl,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        publisher: {
          '@id': `${resolvedBaseUrl}/#organization`,
        },
      },
    ],
  };

  return (
    <html
      lang={initialLang}
      dir={initialLang === 'ar' ? 'rtl' : 'ltr'}
      data-theme="light"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${playfair.variable} ${ibmMono.variable} ${ibmArabic.variable}`}
    >
      <head>
        {/* Theme + language boot: runs before first paint.
            Theme: light is the forced default — the OS
            prefers-color-scheme setting is deliberately not read;
            only an explicit toggle (localStorage niz-theme) opts in.
            Language: stored niz-lang (localStorage, then cookie)
            wins; first visit follows navigator.language (ar* ->
            Arabic RTL, else English). If the resolved language
            differs from the server-rendered one, body stays hidden
            (data-lang-pending) until the provider applies the
            dictionary — no EN->AR flash; 2.5s safety reveal. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var d=document.documentElement;if(window.localStorage.getItem('niz-theme')==='dark'){d.setAttribute('data-theme','dark');var m=document.querySelector('meta[name=\"color-scheme\"]');if(m){m.setAttribute('content','dark');}}var stored=window.localStorage.getItem('niz-lang');var cm=document.cookie.match(/(?:^|; )niz-lang=(ar|en)/);var lang=(stored==='ar'||stored==='en')?stored:(cm?cm[1]:(/^ar([-_]|$)/i.test(window.navigator.language||'')?'ar':'en'));d.dir=lang==='ar'?'rtl':'ltr';if(lang!==d.lang){d.lang=lang;d.setAttribute('data-lang-pending','');window.setTimeout(function(){d.removeAttribute('data-lang-pending');},2500);}}catch(e){}})();",
          }}
        />
      </head>
      <body suppressHydrationWarning className="min-h-screen bg-(--bg-canvas) text-(--ink-primary) font-sans antialiased selection:bg-[#2F5BFF] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
        <LanguageProvider initialLang={initialLang}>
          <SkipLink />
          <AnalyticsTracker />
          <GaAnalytics />
          <PwaInstall />
          <FluidMotionProvider>{children}</FluidMotionProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

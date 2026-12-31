import type {NextConfig} from 'next';

// Security headers (2026-12-29 preview pack, Finding 1/6).
// Enforced now: only directives that cannot break the app
// (framing, plugins/objects, <base> hijack).
const cspEnforced = [
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "manifest-src 'self'",
].join('; ');
// Full policy in report-only first: the app loads Supabase (https+wss),
// Google One Tap (accounts.google.com), Pyodide from jsDelivr (WASM),
// GA4 after consent (googletagmanager/google-analytics, live only),
// and Next.js + React inline scripts/styles. Ziina is a top-level
// redirect (window.location.assign), not an embed, so no Ziina
// script/frame source is needed. Promote to enforced after a clean
// report-only pass over /, /pricing, /signin, a course page (Pyodide),
// and checkout start. Tighten img-src https: and drop 'unsafe-inline'
// (nonce middleware) as a later step.
const cspReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://accounts.google.com https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co https://accounts.google.com https://www.googletagmanager.com https://*.google-analytics.com https://cdn.jsdelivr.net",
  "frame-src 'self' https://accounts.google.com",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "media-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // Allow access to remote image placeholder.
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**', // This allows any path under the hostname
      },
    ],
  },
  output: 'standalone',
  experimental: {
    optimizePackageImports: ['lucide-react', 'motion'],
  },
  async redirects() {
    return [
      // White NiZ tab icon; old blue favicon.ico no longer referenced.
      { source: '/favicon.ico', destination: '/icon.svg', permanent: false },
      // Certificate registry moved from the homepage SPA view to /verify.
      { source: '/registry', destination: '/verify', permanent: true },
      { source: '/certificates', destination: '/verify', permanent: true },
      { source: '/verify/:code', destination: '/verify?code=:code', permanent: false },
      {
        source: '/',
        has: [{ type: 'query', key: 'verify', value: '(?<code>.+)' }],
        destination: '/verify?code=:code',
        permanent: false,
      },
      {
        source: '/',
        has: [{ type: 'query', key: 'view', value: 'certificates' }],
        destination: '/verify',
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          { key: 'X-DNS-Prefetch-Control', value: 'off' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: cspEnforced },
          { key: 'Content-Security-Policy-Report-Only', value: cspReportOnly },
        ],
      },
    ];
  },
  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify—file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;

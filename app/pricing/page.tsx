import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { PricingHub } from '@/components/PricingHub';
import { SITE_OG_IMAGE, getSiteBaseUrl } from '@/lib/seo';
import { PRICING_PLANS } from '@/lib/pricing';
import BoxLoader from '@/components/ui/box-loader';

const PRICING_DESCRIPTION =
  'NiZ Plus founding prices: 109 AED ($29) for 31 days or 549 AED ($149) for 366 days, all 14 courses. 7-day free trial, no card upfront, nothing auto-renews.';

export const metadata: Metadata = {
  title: 'NiZ Plus & Pricing',
  description: PRICING_DESCRIPTION,
  alternates: {
    canonical: '/pricing',
  },
  openGraph: {
    title: 'NiZ Plus & Pricing | NiZ Academy',
    description: PRICING_DESCRIPTION,
    url: '/pricing',
    type: 'website',
    images: [SITE_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'NiZ Plus & Pricing | NiZ Academy',
    description: PRICING_DESCRIPTION,
    images: [SITE_OG_IMAGE.url],
  },
};

export default function PricingPage() {
  const baseUrl = getSiteBaseUrl();
  const offerCatalog = {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'NiZ Academy plans',
    url: `${baseUrl}/pricing`,
    itemListElement: Object.values(PRICING_PLANS)
      .filter((plan) => plan.publiclyAvailable !== false)
      .map((plan) => ({
        '@type': 'Offer',
        name: plan.name,
        description: plan.tagline,
        url: `${baseUrl}/pricing`,
        availability: 'https://schema.org/InStock',
        priceSpecification: [
          { '@type': 'PriceSpecification', price: plan.priceAed, priceCurrency: 'AED' },
          { '@type': 'PriceSpecification', price: plan.priceUsd, priceCurrency: 'USD' },
        ],
      })),
  };
  return (
    <>
      <h1 className="sr-only">NiZ Academy pricing and NiZ Plus plans</h1>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(offerCatalog).replace(/</g, '\\u003c'),
        }}
      />
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <PricingHub />
    </Suspense>
    </>
  );
}

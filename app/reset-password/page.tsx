import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { AuthExperience } from '@/components/AuthExperience';
import BoxLoader from '@/components/ui/box-loader';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Set New Password — NiZ Academy',
  description: 'Set a strong new password for your NiZ Academy learner account.',
};

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen apple-glass-overlay flex items-center justify-center p-6">
          <BoxLoader />
        </div>
      }
    >
      <AuthExperience mode="reset-password" />
    </Suspense>
  );
}

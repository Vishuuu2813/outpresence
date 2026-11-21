import { Suspense } from 'react';
import { OnboardingPage } from '@/components/admin/pages/OnboardingPage.jsx';

export const metadata = {
  title: 'Business Onboarding & HTML/CSS Studio',
};

export default function AdminOnboardingRoute() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-ink-500">Loading onboarding studio...</div>}>
      <OnboardingPage />
    </Suspense>
  );
}

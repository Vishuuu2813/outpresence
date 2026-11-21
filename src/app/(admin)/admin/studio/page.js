import { Suspense } from 'react';
import { StudioPage } from '@/components/admin/pages/StudioPage.jsx';

export const metadata = {
  title: 'Card studio',
  robots: { index: false, follow: false },
};

export default function AdminStudioRoute() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-sm text-ink-500">Loading Card Studio...</div>}>
      <StudioPage />
    </Suspense>
  );
}

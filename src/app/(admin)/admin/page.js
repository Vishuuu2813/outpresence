import { OverviewPage } from '@/components/admin/pages/OverviewPage.jsx';

export const metadata = {
  title: 'Admin overview',
  robots: { index: false, follow: false },
};

export default function AdminOverviewRoute() {
  return <OverviewPage />;
}

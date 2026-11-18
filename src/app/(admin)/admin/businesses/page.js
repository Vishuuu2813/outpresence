import { BusinessesPage } from '@/components/admin/pages/BusinessesPage.jsx';

export const metadata = {
  title: 'Businesses',
  robots: { index: false, follow: false },
};

export default function AdminBusinessesRoute() {
  return <BusinessesPage />;
}

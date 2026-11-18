import { StudioPage } from '@/components/admin/pages/StudioPage.jsx';

export const metadata = {
  title: 'Card studio',
  robots: { index: false, follow: false },
};

export default function AdminStudioRoute() {
  return <StudioPage />;
}

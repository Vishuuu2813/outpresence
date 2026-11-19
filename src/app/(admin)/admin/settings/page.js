import { SettingsPage } from '@/components/admin/pages/SettingsPage.jsx';

export const metadata = {
  title: 'Settings',
  robots: { index: false, follow: false },
};

export default function AdminSettingsRoute() {
  return <SettingsPage />;
}

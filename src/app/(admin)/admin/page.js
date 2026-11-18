import { AdminConsole } from '@/components/admin/AdminConsole.jsx';

export const metadata = {
  title: 'Admin · OutPresence',
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminConsole />;
}

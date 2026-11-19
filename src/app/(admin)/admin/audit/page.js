import { AuditPage } from '@/components/admin/pages/AuditPage.jsx';

export const metadata = {
  title: 'Audit log',
  robots: { index: false, follow: false },
};

export default function AdminAuditRoute() {
  return <AuditPage />;
}

import { QrRegistryPage } from '@/components/admin/pages/QrRegistryPage.jsx';

export const metadata = {
  title: 'QR & NFC registry',
  robots: { index: false, follow: false },
};

export default function AdminQrRoute() {
  return <QrRegistryPage />;
}

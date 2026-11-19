import { AccountsPage } from '@/components/admin/pages/AccountsPage.jsx';

export const metadata = {
  title: 'Accounts',
  robots: { index: false, follow: false },
};

export default function AdminAccountsRoute() {
  return <AccountsPage />;
}

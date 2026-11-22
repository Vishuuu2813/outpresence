import Link from 'next/link';

export const metadata = {
  title: 'Workspace Access',
  description: 'OutPresence accounts are provisioned by your workspace administrator.',
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <div>
      <h1 className="font-display text-3xl tracking-tight text-ink-900">Accounts are set up by us</h1>
      <p className="mt-2 text-sm text-ink-500">
        OutPresence is an invite-only workspace. There is no public signup — every owner login is
        created by the OutPresence team.
      </p>

      <ol className="mt-7 space-y-3 text-sm text-ink-600">
        <li>1. Share your business details with your OutPresence contact.</li>
        <li>2. We create your owner account and send you the login.</li>
        <li>3. Sign in, change the temporary password, and add your first business.</li>
      </ol>

      <div className="mt-8 space-y-3">
        <Link href="/login" className="op-btn-primary w-full">
          Sign in
        </Link>
        <Link href="/" className="op-btn-ghost w-full">
          Back to home
        </Link>
      </div>

      <p className="mt-6 text-center text-sm text-ink-500">
        Already have credentials?{' '}
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </div>
  );
}

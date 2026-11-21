'use client';

import { useEffect, useState } from 'react';
import { Check, CreditCard, Sparkles } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { useAuth } from '@/components/auth/AuthProvider.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Badge } from '@/components/ui/Badge.jsx';

export default function DashboardBillingPage() {
  const { activeBusiness } = useAuth();
  const [plans, setPlans] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    api
      .get('/api/billing/plans')
      .then((res) => setPlans(Array.isArray(res) ? res : []))
      .catch(() => setPlans([]));
  }, []);

  useEffect(() => {
    if (!activeBusiness?._id) {
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    api
      .get(`/api/billing/subscription/${activeBusiness._id}`, { fresh: true })
      .then((res) => {
        if (!cancelled) setSubscription(res || null);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeBusiness?._id]);

  async function selectPlan(planCode) {
    if (!activeBusiness?._id) return;
    setSwitching(planCode);
    setNotice('');
    try {
      const updated = await api.post(`/api/billing/subscription/${activeBusiness._id}/change-plan`, { planCode });
      setSubscription(updated);
      setNotice(`Switched plan to ${updated?.planId?.name || planCode}.`);
    } finally {
      setSwitching('');
    }
  }

  if (!activeBusiness) {
    return <p className="text-sm text-ink-500">Select or create a business first.</p>;
  }

  const currentCode = subscription?.planId?.code || 'starter';

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Subscription</p>
        <h1 className="mt-1 font-display text-3xl tracking-tight text-ink-900">Billing & Plans</h1>
        <p className="mt-1 text-sm text-ink-500">Manage subscription tier for {activeBusiness.name}.</p>
      </header>

      {notice && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">{notice}</p>}

      {loading ? (
        <p className="text-sm text-ink-500">Loading subscription details…</p>
      ) : (
        <>
          <div className="op-card flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <CreditCard className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-400">Current Plan</p>
                <p className="text-lg font-bold text-ink-900">{subscription?.planId?.name || 'Starter Plan'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <Badge tone="green">{subscription?.status || 'active'}</Badge>
              {subscription?.currentPeriodEnd && (
                <span className="text-ink-500">
                  Renews {new Date(subscription.currentPeriodEnd).toLocaleDateString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {plans.map((plan) => {
              const isCurrent = plan.code === currentCode;
              return (
                <div
                  key={plan.code}
                  className={`op-card flex flex-col justify-between gap-5 ${
                    isCurrent ? 'ring-2 ring-brand-500' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-ink-900">{plan.name}</h3>
                      {isCurrent && <Badge tone="green">Active</Badge>}
                    </div>
                    <p className="mt-2 font-display text-3xl font-semibold text-ink-900">
                      ₹{plan.priceMonthly}
                      <span className="font-sans text-xs font-normal text-ink-500"> / mo</span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-ink-500">{plan.description}</p>
                    <ul className="mt-4 space-y-1.5 text-xs text-ink-700">
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        {plan.features?.aiDraftLimitMonthly ?? 100} AI drafts / month
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        {plan.features?.analyticsDepthDays ?? 30}-day analytics depth
                      </li>
                      <li className="flex items-center gap-1.5">
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        {plan.features?.customDesignEnabled ? 'Custom HTML/CSS mini-site' : 'Standard mini-site theme'}
                      </li>
                    </ul>
                  </div>

                  <Button
                    size="sm"
                    variant={isCurrent ? 'secondary' : 'brand'}
                    disabled={isCurrent}
                    loading={switching === plan.code}
                    onClick={() => selectPlan(plan.code)}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {isCurrent ? 'Current Plan' : `Switch to ${plan.name}`}
                  </Button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

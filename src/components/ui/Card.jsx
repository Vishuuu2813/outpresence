'use client';

import { ArrowUpRight } from 'lucide-react';

export function Card({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag className={`op-card ${className}`} {...props}>
      {children}
    </Tag>
  );
}

export function CardHeader({ title, description, action, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-4 ${className}`}>
      <div>
        <h3 className="text-base font-semibold text-ink-900">{title}</h3>
        {description && <p className="mt-1 text-sm text-ink-500">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const TONES = {
  brand: 'bg-brand-50 text-brand-700',
  green: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  red: 'bg-red-50 text-red-700',
  neutral: 'bg-ink-100 text-ink-700',
};

export function StatCard({ label, value, hint, tone = 'brand', icon: Icon, trend }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">{label}</p>
          <p className="mt-1.5 text-2xl font-semibold tracking-tight text-ink-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-ink-500">{hint}</p>}
        </div>
        {Icon && (
          <span className={`grid h-9 w-9 place-items-center rounded-xl ${TONES[tone] || TONES.brand}`}>
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      {trend && (
        <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
          <ArrowUpRight className="h-3.5 w-3.5" />
          {trend}
        </p>
      )}
    </div>
  );
}

export default Card;

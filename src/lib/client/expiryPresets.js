export const EXPIRY_PRESETS = [
  { label: '+30 Days', days: 30 },
  { label: '+3 Months', days: 90 },
  { label: '+6 Months', days: 180 },
  { label: '+1 Year', days: 365 },
];

export function addDaysToDateInput(days) {
  const target = new Date();
  target.setDate(target.getDate() + Number(days || 0));
  return target.toISOString().slice(0, 10);
}

export function toDateInputValue(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

export function getExpiryMeta(expiresAt) {
  if (!expiresAt) {
    return {
      hasExpiry: false,
      isExpired: false,
      isExpiringSoon: false,
      daysLeft: null,
      label: 'No expiry',
      tone: 'slate',
    };
  }

  const end = new Date(expiresAt);
  if (Number.isNaN(end.getTime())) {
    return {
      hasExpiry: false,
      isExpired: false,
      isExpiringSoon: false,
      daysLeft: null,
      label: 'No expiry',
      tone: 'slate',
    };
  }

  const diffMs = end.getTime() - Date.now();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const formatted = end.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  if (diffMs <= 0) {
    return {
      hasExpiry: true,
      isExpired: true,
      isExpiringSoon: false,
      daysLeft,
      label: `Expired · ${formatted}`,
      tone: 'rose',
    };
  }

  if (daysLeft <= 7) {
    return {
      hasExpiry: true,
      isExpired: false,
      isExpiringSoon: true,
      daysLeft,
      label: `${daysLeft}d left · ${formatted}`,
      tone: 'amber',
    };
  }

  return {
    hasExpiry: true,
    isExpired: false,
    isExpiringSoon: false,
    daysLeft,
    label: formatted,
    tone: 'emerald',
  };
}

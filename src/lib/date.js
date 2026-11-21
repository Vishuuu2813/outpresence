import { badRequest } from '@/lib/http.js';

/**
 * Parse an optional expiration input (ISO string, YYYY-MM-DD, or Date) into a Date or null.
 * Date-only strings resolve to the end of that UTC day so the chosen date remains valid all day.
 */
export function parseOptionalExpiry(value) {
  if (value === null || value === undefined || String(value).trim() === '') {
    return null;
  }

  const raw = String(value).trim();
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T23:59:59.999Z`) : new Date(raw);

  if (Number.isNaN(parsed.getTime())) {
    throw badRequest('Invalid expiration date format.');
  }

  return parsed;
}

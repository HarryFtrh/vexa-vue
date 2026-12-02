import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

/** Canonical default IANA timezone for international applications (override per tenant/region). */
export const DEFAULT_TIMEZONE = 'UTC';

/** @deprecated Prefer `DEFAULT_TIMEZONE` or pass an explicit IANA timezone (e.g. `'Asia/Jakarta'`). */
export const DEFAULT_ERP_TIMEZONE = 'Asia/Jakarta';

function parseInTz(input: dayjs.ConfigType, tz: string) {
  if (typeof input === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return dayjs.tz(input, tz);
  }
  return dayjs(input).tz(tz);
}

/** Return current timestamp in the specified IANA timezone (defaults to UTC). */
export function nowInTimezone(tz = DEFAULT_TIMEZONE) {
  return dayjs().tz(tz);
}

/** Format a date/ISO timestamp consistently in the given IANA timezone (prevents local clock drift). */
export function formatInTimezone(
  input: dayjs.ConfigType,
  pattern = 'YYYY-MM-DD HH:mm',
  tz = DEFAULT_TIMEZONE
): string {
  return parseInTz(input, tz).format(pattern);
}

/** @deprecated Prefer `formatInTimezone(input, pattern, tz)`. Defaults to `DEFAULT_ERP_TIMEZONE` for backward compatibility. */
export function formatErpDate(
  input: dayjs.ConfigType,
  pattern = 'YYYY-MM-DD HH:mm',
  tz = DEFAULT_ERP_TIMEZONE
): string {
  return formatInTimezone(input, pattern, tz);
}

/** Check whether an expiry date (e.g. batch expiry or contract date) is expired. */
export function isDateExpired(
  expiryDate: dayjs.ConfigType,
  referenceDate: dayjs.ConfigType = new Date(),
  tz = DEFAULT_TIMEZONE
): boolean {
  return parseInTz(expiryDate, tz).endOf('day').isBefore(parseInTz(referenceDate, tz));
}

/** Return whole days remaining until a target/due date (negative if overdue/expired). */
export function daysUntil(
  targetDate: dayjs.ConfigType,
  referenceDate: dayjs.ConfigType = new Date(),
  tz = DEFAULT_TIMEZONE
): number {
  const target = parseInTz(targetDate, tz).startOf('day');
  const ref = parseInTz(referenceDate, tz).startOf('day');
  return target.diff(ref, 'day');
}

export { dayjs };

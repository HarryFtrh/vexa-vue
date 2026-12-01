import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

export const DEFAULT_ERP_TIMEZONE = 'Asia/Jakarta';

/** Return current timestamp in the ERP canonical timezone (defaults to Asia/Jakarta WIB). */
export function nowInTimezone(tz = DEFAULT_ERP_TIMEZONE) {
  return dayjs().tz(tz);
}

/** Format a date/ISO timestamp consistently in the ERP timezone (prevents laptop clock drift). */
export function formatErpDate(
  input: dayjs.ConfigType,
  pattern = 'YYYY-MM-DD HH:mm',
  tz = DEFAULT_ERP_TIMEZONE
): string {
  return dayjs(input).tz(tz).format(pattern);
}

/** Check whether an expiry date (e.g. PBF pharmaceutical batch ED or Vault contract) is expired. */
export function isDateExpired(
  expiryDate: dayjs.ConfigType,
  referenceDate: dayjs.ConfigType = new Date(),
  tz = DEFAULT_ERP_TIMEZONE
): boolean {
  return dayjs(expiryDate).tz(tz).endOf('day').isBefore(dayjs(referenceDate).tz(tz));
}

/** Return whole days remaining until an expiry or TOP due date (negative if overdue/expired). */
export function daysUntil(
  targetDate: dayjs.ConfigType,
  referenceDate: dayjs.ConfigType = new Date(),
  tz = DEFAULT_ERP_TIMEZONE
): number {
  const target = dayjs(targetDate).tz(tz).startOf('day');
  const ref = dayjs(referenceDate).tz(tz).startOf('day');
  return target.diff(ref, 'day');
}

export { dayjs };

import Decimal from 'decimal.js';

export type DecimalInput = Decimal.Value;

/** Construct a Decimal instance safely (returns 0 for empty strings). */
export function d(value: DecimalInput): Decimal {
  if (typeof value === 'string' && value.trim() === '') return new Decimal(0);
  return new Decimal(value);
}

/** Round monetary amounts to 2 decimal places (matches PostgreSQL NUMERIC(18,2)). */
export function roundMoney(value: DecimalInput): Decimal {
  return d(value).toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
}

/** Round inventory quantities to 4 decimal places (matches PostgreSQL NUMERIC(18,4)). */
export function roundQty(value: DecimalInput): Decimal {
  return d(value).toDecimalPlaces(4, Decimal.ROUND_HALF_UP);
}

/** Sum an array of decimal values with zero floating-point drift. */
export function sumDecimals(values: DecimalInput[]): Decimal {
  return values.reduce<Decimal>((acc, val) => acc.plus(d(val)), new Decimal(0));
}

/** Calculate a line item total: qty * unitPrice * (1 - discountPct / 100), rounded to 2 decimals. */
export function calcLineTotal(
  qty: DecimalInput,
  unitPrice: DecimalInput,
  discountPct: DecimalInput = 0
): Decimal {
  const gross = d(qty).times(d(unitPrice));
  const discountFactor = new Decimal(1).minus(d(discountPct).dividedBy(100));
  return roundMoney(gross.times(discountFactor));
}

/** Calculate tax amount (e.g. VAT/GST/sales tax) from a subtotal, rounded to 2 decimals. */
export function calcTax(subtotal: DecimalInput, ratePct: DecimalInput): Decimal {
  return roundMoney(d(subtotal).times(d(ratePct)).dividedBy(100));
}

/** Verify double-entry accounting balance: SUM(debits) === SUM(credits) to 2 decimal places. */
export function isJournalBalanced(debits: DecimalInput[], credits: DecimalInput[]): boolean {
  return roundMoney(sumDecimals(debits)).equals(roundMoney(sumDecimals(credits)));
}

/** Format a decimal value as localized currency (defaults to USD / en-US). */
export function formatCurrency(value: DecimalInput, locale = 'en-US', currency = 'USD'): string {
  const num = roundMoney(value).toNumber();
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'IDR' || currency === 'JPY' ? 0 : 2,
    maximumFractionDigits: 2
  }).format(num);
}

export { Decimal };

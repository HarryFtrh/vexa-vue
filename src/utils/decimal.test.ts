import { describe, expect, it } from 'vitest';
import {
  calcLineTotal,
  calcTax,
  formatCurrency,
  isJournalBalanced,
  roundMoney,
  roundQty,
  sumDecimals
} from './decimal';

describe('decimal ERP precision utilities', () => {
  it('avoids IEEE-754 floating-point drift on additions', () => {
    expect(sumDecimals(['0.1', '0.2']).toFixed(2)).toBe('0.30');
    expect(roundMoney('12500.555').toFixed(2)).toBe('12500.56');
    expect(roundQty('72.12345').toFixed(4)).toBe('72.1235');
  });

  it('computes line totals with discounts and tax accurately', () => {
    const subtotal = calcLineTotal('72', '12500', '5');
    expect(subtotal.toFixed(2)).toBe('855000.00');
    expect(calcTax(subtotal, 11).toFixed(2)).toBe('94050.00');
    expect(calcTax(subtotal, 12).toFixed(2)).toBe('102600.00');
  });

  it('verifies double-entry journal balance to 2 decimal places', () => {
    expect(isJournalBalanced(['949050.00'], ['855000.00', '94050.00'])).toBe(true);
    expect(isJournalBalanced(['949050.00'], ['855000.00', '94049.99'])).toBe(false);
  });

  it('formats currency with international USD default and explicit locale overrides', () => {
    expect(formatCurrency('1250.5')).toBe('$1,250.50');
    expect(formatCurrency('125000', 'id-ID', 'IDR')).toContain('125.000');
  });
});

import { describe, expect, it } from 'vitest';
import {
  isValidBpjsNumber,
  isValidBpomNie,
  isValidFakturPajak,
  isValidIndoPhone,
  isValidNik,
  isValidNpwp
} from './indoValidation';
import { normalizeApiError } from '../sdk/httpError';

describe('Indonesian ERP & PBF validators', () => {
  it('validates NPWP 15/16-digit, NIK, phone, Faktur Pajak, BPJS, and BPOM NIE', () => {
    expect(isValidNpwp('01.234.567.8-901.000')).toBe(true);
    expect(isValidNpwp('3174051205950001')).toBe(true);
    expect(isValidNpwp('12345')).toBe(false);

    expect(isValidNik('3174051205950001')).toBe(true);
    expect(isValidNik('3174055205950001')).toBe(true); // female (+40 day)
    expect(isValidNik('0074059999950001')).toBe(false);

    expect(isValidIndoPhone('+62 812-3456-7890')).toBe(true);
    expect(isValidIndoPhone('08123456789')).toBe(true);
    expect(isValidIndoPhone('0215551234')).toBe(false);

    expect(isValidFakturPajak('010.000-26.00000001')).toBe(true);
    expect(isValidBpjsNumber('0001234567890')).toBe(true);

    expect(isValidBpomNie('DKL1234567890A1')).toBe(true);
    expect(isValidBpomNie('GKL9876543210B2')).toBe(true);
    expect(isValidBpomNie('INVALID-123')).toBe(false);
  });

  it('normalizes 401/403/409/422 API errors with field mapping', () => {
    const err422 = normalizeApiError({
      status: 422,
      message: 'Period locked',
      errors: { docDate: ['Accounting period is closed'], qty: 'Must be > 0' }
    });
    expect(err422.kind).toBe('validation');
    expect(err422.fieldErrors.docDate).toBe('Accounting period is closed');
    expect(err422.fieldErrors.qty).toBe('Must be > 0');

    expect(normalizeApiError({ status: 401 }).kind).toBe('unauthorized');
    expect(normalizeApiError({ status: 403 }).kind).toBe('forbidden');
    expect(normalizeApiError({ status: 409 }).kind).toBe('conflict');
  });
});

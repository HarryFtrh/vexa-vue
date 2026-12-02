import { z } from 'zod';

/** Strip formatting characters (dots, hyphens, spaces) from an ID string. */
export function stripIdFormatting(value: string): string {
  return value.replace(/[\s.-]/g, '');
}

/** Validate Indonesian NPWP (supports legacy 15-digit and Coretax 16-digit NIK-NPWP). */
export function isValidNpwp(value: string): boolean {
  const digits = stripIdFormatting(value);
  return /^\d{15,16}$/.test(digits);
}

/** Validate Indonesian NIK KTP (16 digits, valid province/date structure). */
export function isValidNik(value: string): boolean {
  const digits = stripIdFormatting(value);
  if (!/^\d{16}$/.test(digits)) return false;
  const prov = Number(digits.slice(0, 2));
  const day = Number(digits.slice(6, 8));
  const month = Number(digits.slice(8, 10));
  const normalizedDay = day > 40 ? day - 40 : day;
  return prov >= 11 && prov <= 99 && normalizedDay >= 1 && normalizedDay <= 31 && month >= 1 && month <= 12;
}

/** Validate Indonesian mobile number (`08...`, `628...`, or `+628...`, 10-14 digits). */
export function isValidIndoPhone(value: string): boolean {
  const cleaned = value.replace(/[\s()-]/g, '');
  return /^(?:\+62|62|0)8[1-9]\d{7,11}$/.test(cleaned);
}

/** Validate Indonesian Faktur Pajak serial number (16 digits, e.g. `010.000-26.00000001`). */
export function isValidFakturPajak(value: string): boolean {
  const digits = stripIdFormatting(value);
  return /^\d{16}$/.test(digits);
}

/** Validate BPJS Kesehatan / Ketenagakerjaan participant number (11-13 digits). */
export function isValidBpjsNumber(value: string): boolean {
  const digits = stripIdFormatting(value);
  return /^\d{11,13}$/.test(digits);
}

/**
 * Validate BPOM Nomor Izin Edar (NIE) for PBF pharmaceutical products
 * (e.g. `DKL1234567890A1`, `DBL...`, `GKL...`, `GDL...`, `DKI...`, `GKI...`).
 */
export function isValidBpomNie(value: string): boolean {
  const cleaned = value.replace(/[\s-]/g, '').toUpperCase();
  return /^[DG][BK][LI]\d{10}[A-Z]\d$/.test(cleaned);
}

export const npwpSchema = z.string().refine(isValidNpwp, 'NPWP harus 15 atau 16 digit (Coretax)');
export const nikSchema = z.string().refine(isValidNik, 'NIK KTP tidak valid (harus 16 digit)');
export const indoPhoneSchema = z
  .string()
  .refine(isValidIndoPhone, 'Nomor HP Indonesia tidak valid (awalan 08 atau +628)');
export const fakturPajakSchema = z.string().refine(isValidFakturPajak, 'Nomor Faktur Pajak harus 16 digit');
export const bpjsSchema = z.string().refine(isValidBpjsNumber, 'Nomor BPJS harus 11-13 digit');
export const bpomNieSchema = z
  .string()
  .refine(isValidBpomNie, 'Format NIE BPOM tidak valid (contoh: DKL1234567890A1)');

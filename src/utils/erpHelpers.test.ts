import { describe, expect, it } from 'vitest';
import { daysUntil, formatErpDate, formatInTimezone, isDateExpired } from './datetime';
import { haversineDistanceMeters, isWithinGeofence } from './geo';
import { buildXmlString, createZipArchive, parseXmlString } from './xmlZip';

describe('Enterprise helper utilities', () => {
  it('computes Haversine GPS distance and geofence membership', () => {
    const warehouse = { lat: -6.2, lng: 106.816666 };
    const nearbyDriver = { lat: -6.2004, lng: 106.816666 };
    const farDriver = { lat: -6.22, lng: 106.816666 };

    expect(haversineDistanceMeters(warehouse, nearbyDriver)).toBeLessThan(60);
    expect(isWithinGeofence(nearbyDriver, warehouse, 100)).toBe(true);
    expect(isWithinGeofence(farDriver, warehouse, 100)).toBe(false);
  });

  it('formats dates in UTC default and explicit IANA timezones, and evaluates expiry dates', () => {
    expect(formatInTimezone('2026-12-01T00:00:00Z', 'YYYY-MM-DD HH:mm')).toBe('2026-12-01 00:00');
    expect(formatInTimezone('2026-12-01T00:00:00Z', 'YYYY-MM-DD HH:mm', 'Asia/Jakarta')).toBe(
      '2026-12-01 07:00'
    );
    expect(formatErpDate('2026-12-01T00:00:00Z', 'YYYY-MM-DD HH:mm')).toBe('2026-12-01 07:00');
    expect(isDateExpired('2026-11-30', '2026-12-01T10:00:00Z')).toBe(true);
    expect(isDateExpired('2026-12-31', '2026-12-01T10:00:00Z')).toBe(false);
    expect(daysUntil('2026-12-31', '2026-12-01T10:00:00Z')).toBe(30);
  });

  it('parses/builds XML and creates valid ZIP archives', async () => {
    const xml = await buildXmlString({ TaxDocument: { Number: '010.000-26.00000001', Subtotal: 100000 } });
    const parsed = await parseXmlString<{ TaxDocument: { Number: string; Subtotal: number } }>(xml);
    expect(parsed.TaxDocument.Number).toBe('010.000-26.00000001');
    expect(parsed.TaxDocument.Subtotal).toBe(100000);

    const zipBytes = await createZipArchive([
      { filename: 'invoice-001.xml', content: xml },
      { filename: 'readme.txt', content: 'Audit Pack' }
    ]);
    // PK\x03\x04 ZIP local file header magic bytes
    expect(zipBytes[0]).toBe(0x50);
    expect(zipBytes[1]).toBe(0x4b);
  });
});

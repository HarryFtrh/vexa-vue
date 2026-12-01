export interface GeoPoint {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_METERS = 6_371_000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Compute great-circle distance in meters between two GPS coordinates (Haversine formula).
 * Used for HRIS GPS check-in validation and Driver Proof of Delivery (POD) geofencing.
 */
export function haversineDistanceMeters(a: GeoPoint, b: GeoPoint): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(h));
}

/** Return true if `point` lies within `radiusMeters` of `center`. */
export function isWithinGeofence(point: GeoPoint, center: GeoPoint, radiusMeters: number): boolean {
  return haversineDistanceMeters(point, center) <= radiusMeters;
}

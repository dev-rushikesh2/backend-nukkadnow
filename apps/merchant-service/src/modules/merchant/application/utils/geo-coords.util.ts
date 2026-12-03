export interface GeoPoint {
  lat: number;
  lng: number;
}

const CITY_CENTERS: Record<string, GeoPoint> = {
  amravati: { lat: 20.9320, lng: 77.7523 },
  akola: { lat: 20.7002, lng: 77.0082 },
  nagpur: { lat: 21.1458, lng: 79.0882 },
  pune: { lat: 18.5204, lng: 73.8567 },
  nashik: { lat: 19.9975, lng: 73.7898 },
  mumbai: { lat: 19.0760, lng: 72.8777 },
  aurangabad: { lat: 19.8762, lng: 75.3433 },
  "chhatrapati sambhajinagar": { lat: 19.8762, lng: 75.3433 },
};

const LOCALITY_COORDS: Array<{ match: string[]; point: GeoPoint }> = [
  { match: ["sai nagar", "sainagar", "amravati"], point: { lat: 20.9038, lng: 77.7524 } },
  { match: ["rajapeth", "amravati"], point: { lat: 20.9259, lng: 77.7536 } },
  { match: ["camp", "amravati"], point: { lat: 20.9355, lng: 77.7725 } },
  { match: ["badnera", "amravati"], point: { lat: 20.8634, lng: 77.7436 } },
  { match: ["dastur nagar", "amravati"], point: { lat: 20.9165, lng: 77.7705 } },
  { match: ["sitabuldi", "nagpur"], point: { lat: 21.1436, lng: 79.0806 } },
  { match: ["dharampeth", "nagpur"], point: { lat: 21.1398, lng: 79.0598 } },
  { match: ["sadar", "nagpur"], point: { lat: 21.1610, lng: 79.0762 } },
  { match: ["ramdaspeth", "nagpur"], point: { lat: 21.1355, lng: 79.0749 } },
  { match: ["civil lines", "akola"], point: { lat: 20.7002, lng: 77.0082 } },
  { match: ["jatharpeth", "akola"], point: { lat: 20.7069, lng: 77.0155 } },
];

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function resolveCityOrLocalityCoords(city?: string, locality?: string): GeoPoint | null {
  const locLower = String(locality || "").trim().toLowerCase();
  const cityLower = String(city || "").trim().toLowerCase();

  for (const entry of LOCALITY_COORDS) {
    const [locKey, cityKey] = entry.match;
    if (locLower.includes(locKey) && (!cityKey || cityLower.includes(cityKey))) {
      return entry.point;
    }
  }

  for (const [cityKey, pt] of Object.entries(CITY_CENTERS)) {
    if (cityLower.includes(cityKey)) {
      return pt;
    }
  }

  return null;
}

export function resolveAccurateOutletCoords(input: {
  latitude?: number | null;
  longitude?: number | null;
  profileLat?: number | null;
  profileLng?: number | null;
  city?: string | null;
  locality?: string | null;
}): GeoPoint {
  const candidateLat = Number(input.profileLat ?? input.latitude);
  const candidateLng = Number(input.profileLng ?? input.longitude);
  const hasCandidate =
    Number.isFinite(candidateLat) &&
    Number.isFinite(candidateLng) &&
    Math.abs(candidateLat) > 0.1 &&
    Math.abs(candidateLng) > 0.1;

  const fallback = resolveCityOrLocalityCoords(input.city || undefined, input.locality || undefined);

  if (hasCandidate && fallback) {
    // Check if stored coords came from a wrong default city (> 35 km from declared city/locality)
    const cityCenter = resolveCityOrLocalityCoords(input.city || undefined, undefined) || fallback;
    const distFromDeclaredCity = haversineKm(candidateLat, candidateLng, cityCenter.lat, cityCenter.lng);
    if (distFromDeclaredCity > 35) {
      return fallback;
    }
    return { lat: candidateLat, lng: candidateLng };
  }

  if (hasCandidate) {
    return { lat: candidateLat, lng: candidateLng };
  }

  return fallback || { lat: 21.1458, lng: 79.0882 };
}

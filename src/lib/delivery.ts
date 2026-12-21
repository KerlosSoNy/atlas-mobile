import type { DeliveryCity } from '@/types';

/** Cities that have a zone, sorted by their best location priority (web `sortedCities`). */
export function sortedCities(cities: DeliveryCity[] = []): DeliveryCity[] {
  const rank = (c: DeliveryCity) => Math.min(...(c.locations ?? []).map((l) => l.priority ?? 0), Infinity);
  return cities.filter((c) => c.zone_id).sort((a, b) => rank(a) - rank(b));
}

/** Locations of a city that are real sub-zones (web `subZonesOf`). */
export const subZonesOf = (city?: DeliveryCity) => (city?.locations ?? []).filter((l) => l.sub_zone_id);

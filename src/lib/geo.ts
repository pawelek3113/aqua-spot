import type { Coords } from "@/hooks/use-location";
import type { Spot } from "@/types/spot";

export function findNearestSpot(origin: Coords, spots: Spot[]): Spot | null {
  if (spots.length === 0) return null;

  const workingSpots = spots.filter((s) => s.status === "working");
  const candidates = workingSpots.length > 0 ? workingSpots : spots;

  const cosLat = Math.cos((origin.latitude * Math.PI) / 180);
  let nearest = candidates[0];
  let minDist = Infinity;

  for (const spot of candidates) {
    const dLat = spot.latitude - origin.latitude;
    const dLng = (spot.longitude - origin.longitude) * cosLat;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < minDist) {
      minDist = dist;
      nearest = spot;
    }
  }

  return nearest;
}

import { Linking, Platform } from "react-native";

export interface LatLng {
  latitude: number;
  longitude: number;
}

/**
 * Calculates distance between two coordinates in kilometers using Haversine formula
 */
export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculates compass bearing from point A to point B in degrees (0 - 360)
 */
export function calculateBearing(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const y = Math.sin(((lon2 - lon1) * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180);
  const x =
    Math.cos((lat1 * Math.PI) / 180) * Math.sin((lat2 * Math.PI) / 180) -
    Math.sin((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.cos(((lon2 - lon1) * Math.PI) / 180);
  const brng = (Math.atan2(y, x) * 180) / Math.PI;
  return (brng + 360) % 360;
}

/**
 * Formats distance in meters or kilometers
 */
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  return `${km.toFixed(1)} km`;
}

/**
 * Estimates travel time assuming average city speed of 25 km/h
 */
export function estimateDurationMinutes(km: number, avgSpeedKmh = 25): number {
  const hours = km / Math.max(5, avgSpeedKmh);
  return Math.max(1, Math.round(hours * 60));
}

/**
 * Interpolates intermediate points between start and end for smooth route rendering
 */
export function generateCurvedRoute(
  start: LatLng,
  end: LatLng,
  numPoints = 20
): LatLng[] {
  const points: LatLng[] = [];
  const midLat = (start.latitude + end.latitude) / 2;
  const midLng = (start.longitude + end.longitude) / 2;

  // Add subtle natural roadway curvature
  const offsetLat = (end.longitude - start.longitude) * 0.15;
  const offsetLng = (start.latitude - end.latitude) * 0.15;

  const controlPoint: LatLng = {
    latitude: midLat + offsetLat,
    longitude: midLng + offsetLng,
  };

  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    // Quadratic Bezier interpolation
    const lat =
      (1 - t) * (1 - t) * start.latitude +
      2 * (1 - t) * t * controlPoint.latitude +
      t * t * end.latitude;
    const lng =
      (1 - t) * (1 - t) * start.longitude +
      2 * (1 - t) * t * controlPoint.longitude +
      t * t * end.longitude;
    points.push({ latitude: lat, longitude: lng });
  }

  return points;
}

/**
 * Launches external turn-by-turn navigation in Google Maps / Apple Maps / Waze
 */
export async function openExternalNavigation(
  destLat: number,
  destLng: number,
  label = "Delivery Destination"
): Promise<void> {
  const encodedLabel = encodeURIComponent(label);
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}&destination_place_id=${encodedLabel}`;
  const appleMapsUrl = `maps://app?daddr=${destLat},${destLng}&q=${encodedLabel}`;

  if (Platform.OS === "ios") {
    const supported = await Linking.canOpenURL(appleMapsUrl);
    if (supported) {
      await Linking.openURL(appleMapsUrl);
      return;
    }
  }

  const supportedGoogle = await Linking.canOpenURL(googleMapsUrl);
  if (supportedGoogle) {
    await Linking.openURL(googleMapsUrl);
  } else {
    await Linking.openURL(`https://maps.google.com/?q=${destLat},${destLng}`);
  }
}

/**
 * Modern Clean Navigation Map Style JSON for Google Maps
 */
export const NAVIGATION_MAP_STYLE = [
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "poi",
    stylers: [{ visibility: "simplified" }],
  },
  {
    featureType: "poi.business",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#fed7aa" }],
  },
  {
    featureType: "road.arterial",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#bfdbfe" }],
  },
  {
    featureType: "landscape.natural",
    elementType: "geometry",
    stylers: [{ color: "#f1f5f9" }],
  },
];

import { DeliveredOrder } from "@/api/rider-api.type";
import { LatLng } from "@/utils/map.utils";

export type { LatLng };

export interface MapNavigationHudProps {
  isPickupPhase: boolean;
  destinationName: string;
  remainingDistanceKm: number;
  remainingDurationMins: number;
  speedKmh: number;
  topInset: number;
  onBack: () => void;
}

export interface MapNavigationBottomCardProps {
  order: DeliveredOrder | null;
  isPickupPhase: boolean;
  destinationName: string;
  destinationAddress: string;
  remainingDistanceKm: number;
  remainingDurationMins: number;
  bottomInset: number;
  isUpdatingStatus: boolean;
  onCall: () => void;
  onOpenExternal: () => void;
  onEmergencySOS: () => void;
  onPickupComplete: () => void;
  onBackToOrderDetails: () => void;
}

export interface MapNavigationMapViewProps {
  mapRef: React.RefObject<any>;
  riderLocation: LatLng;
  destinationCoords: LatLng;
  routePoints: LatLng[];
  heading: number;
  isPickupPhase: boolean;
  destinationName: string;
  destinationAddress: string;
}

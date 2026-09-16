import { useMutation, useQueryClient } from "@tanstack/react-query";
import { driverApi } from "@/api/driver.api";
import {
  EmergencySosPayload,
  EmergencySosResponse,
  GeofenceArrivalPayload,
  GeofenceArrivalResponse,
  IncidentReportPayload,
  IncidentReportResponse,
  ShareLocationResponse,
} from "@/api/rider-api.type";
import { deliveryOrdersKeys } from "./useRiderOrders";

/**
 * Share live GPS location link with family/contacts
 */
export const useShareLocation = () => {
  return useMutation<ShareLocationResponse, Error>({
    mutationFn: () => driverApi.shareLocation(),
  });
};

/**
 * Trigger emergency SOS alert with live location
 */
export const useEmergencySos = () => {
  return useMutation<EmergencySosResponse, Error, EmergencySosPayload>({
    mutationFn: (payload) => driverApi.emergencySos(payload),
  });
};

/**
 * Report incident during delivery (accident, customer dispute, vehicle breakdown)
 */
export const useReportIncident = () => {
  return useMutation<IncidentReportResponse, Error, IncidentReportPayload>({
    mutationFn: (payload) => driverApi.reportIncident(payload),
  });
};

/**
 * Signal automated geofence arrival at restaurant or customer doorstep
 */
export const useGeofenceArrival = () => {
  const queryClient = useQueryClient();

  return useMutation<
    GeofenceArrivalResponse,
    Error,
    { orderId: string; payload: GeofenceArrivalPayload }
  >({
    mutationFn: ({ orderId, payload }) => driverApi.geofenceArrival(orderId, payload),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
    },
  });
};

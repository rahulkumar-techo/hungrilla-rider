import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { driverApi } from "@/api/driver.api";
import {
  DeliveredItemsResponse,
  DeliveredOrder,
  DeliveryOrderStatus,
} from "@/api/rider-api.type";
import { earningsKeys } from "./useRiderEarningsQuery";

export const deliveryOrdersKeys = {
  all: ["deliveryOrders"] as const,
  list: (riderId: string, status: DeliveryOrderStatus, page: number, limit: number) =>
    ["deliveryOrders", "list", riderId, status, page, limit] as const,
};

export interface UseDeliveredItemsOptions {
  riderId?: string;
  status?: DeliveryOrderStatus;
  page?: number;
  limit?: number;
  enabled?: boolean;
}

/**
 * Fetch list of delivered orders with pagination
 */
export const useDeliveredItems = (
  riderIdOrOptions?: string | UseDeliveredItemsOptions,
  pageArg: number = 1,
  limitArg: number = 10,
  statusArg: DeliveryOrderStatus = "delivered"
) => {
  const options: UseDeliveredItemsOptions =
    typeof riderIdOrOptions === "object"
      ? riderIdOrOptions
      : {
          riderId: riderIdOrOptions,
          page: pageArg,
          limit: limitArg,
          status: statusArg,
        };

  const {
    riderId,
    status = "delivered",
    page = 1,
    limit = 10,
    enabled = true,
  } = options;

  return useQuery<DeliveredItemsResponse, Error>({
    queryKey: deliveryOrdersKeys.list(riderId ?? "", status, page, limit),
    queryFn: () => {
      if (!riderId) {
        throw new Error("Rider ID is required to fetch delivered items");
      }
      return driverApi.deliveredItems({
        riderId,
        params: {
          status,
          page,
          limit,
        },
      });
    },
    enabled: Boolean(riderId) && enabled,
    staleTime: 60 * 1000,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 429 || status === 401 || status === 403 || status === 404) {
        return false;
      }
      return failureCount < 1;
    },
  });
};

export const useDeliverdItems = useDeliveredItems;

/**
 * Update rider live GPS coordinates for an active order
 */
export const useUpdateActiveOrderLocation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    { order: DeliveredOrder },
    Error,
    { orderId: string; payload: { lat: number; lng: number; updatedAt: string } }
  >({
    mutationFn: ({ orderId, payload }) =>
      driverApi.updateOrderLocation(orderId, payload),
    onSuccess: (data, variables) => {
      if (data?.order) {
        queryClient.setQueryData(["activeOrderDetails", variables.orderId], data);
      }
    },
  });
};

/**
 * Update delivery order progress status (picked_up, out_for_delivery, delivered)
 */
export const useUpdateRiderOrderStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    { order: DeliveredOrder },
    Error,
    { orderId: string; status: DeliveryOrderStatus }
  >({
    mutationFn: ({ orderId, status }) =>
      driverApi.updateOrderStatus(orderId, status),
    onSuccess: (data, variables) => {
      if (data?.order) {
        queryClient.setQueryData(["activeOrderDetails", variables.orderId], data);
      }
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

/**
 * Update order payment collection status (paid / cash collected)
 */
export const useUpdateOrderPaymentStatus = () => {
  const queryClient = useQueryClient();

  return useMutation<
    { order: { id: string; paymentStatus: string } },
    Error,
    { orderId: string; status?: "paid" | "pending" | "failed" | string }
  >({
    mutationFn: ({ orderId, status = "paid" }) =>
      driverApi.updatePaymentStatus(orderId, status),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

/**
 * Fetch real-time turn-by-turn route, traffic ETA, and decoded polyline
 */
export const useTrackingRoute = (orderId?: string, enabled = true) => {
  return useQuery({
    queryKey: ["trackingRoute", orderId],
    queryFn: async () => {
      if (!orderId) throw new Error("orderId required for tracking route");
      try {
        return await driverApi.getTrackingRoute(orderId);
      } catch (err: any) {
        // Backend returns 400 if customer or partner location is not yet registered on server
        if (err?.response?.status === 400) {
          return null;
        }
        throw err;
      }
    },
    enabled: Boolean(orderId) && enabled,
    staleTime: 15 * 1000,
    refetchInterval: 30 * 1000,
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 400) return false;
      return failureCount < 1;
    },
  });
};

/**
 * Unassign / drop an order back to the broadcast pool (vehicle breakdown / emergency)
 */
export const useUnassignOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, partnerId, reason }: { orderId: string; partnerId: string; reason?: string }) =>
      driverApi.unassignOrder(orderId, { partnerId, reason }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: ["broadcasts"] });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

/**
 * Directly assign a delivery partner to an order
 */
export const useAssignOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ orderId, partnerId, partnerName }: { orderId: string; partnerId: string; partnerName?: string }) =>
      driverApi.assignOrder(orderId, { partnerId, partnerName }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["activeOrderDetails", variables.orderId] });
      queryClient.invalidateQueries({ queryKey: deliveryOrdersKeys.all });
      queryClient.invalidateQueries({ queryKey: ["broadcasts"] });
    },
  });
};

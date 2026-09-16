import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { driverApi } from "@/api/driver.api";
import {
  BroadcastOffersResponse,
  RejectBroadcastPayload,
  RejectBroadcastResponse,
} from "@/api/rider-api.type";
import { QueryHookOptions } from "./useRiderEarningsQuery";

export const broadcastsKeys = {
  all: ["broadcasts"] as const,
  list: () => ["broadcasts", "list"] as const,
};

/**
 * Reject incoming broadcast offer with reason
 */
export const useRejectBroadcast = () => {
  const queryClient = useQueryClient();

  return useMutation<
    RejectBroadcastResponse,
    Error,
    { orderId: string; payload?: RejectBroadcastPayload }
  >({
    mutationFn: ({ orderId, payload }) =>
      driverApi.rejectBroadcast(orderId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: broadcastsKeys.all });
    },
  });
};

/**
 * Fetch available broadcast delivery offers
 */
export const useBroadcastOffersQuery = (
  enabledOrOptions: boolean | QueryHookOptions = true
) => {
  const enabled =
    typeof enabledOrOptions === "object"
      ? (enabledOrOptions?.enabled ?? true)
      : enabledOrOptions;

  return useQuery<BroadcastOffersResponse, Error>({
    queryKey: broadcastsKeys.list(),
    queryFn: () => driverApi.getBroadcasts(),
    enabled,
    staleTime: 10 * 1000,
    retry: false,
  });
};

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  driverApi,
  UpdateRiderLocationPayload,
  UpdateRiderLocationResponse,
  UpdateRiderProfilePayload,
  UpdateRiderProfileResponse,
} from "@/api/driver.api";
import { earningsKeys } from "./useRiderEarningsQuery";

/**
 * Update rider baseline GPS location
 */
export const useUpdateRiderLocation = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateRiderLocationResponse,
    Error,
    { id: string; payload: UpdateRiderLocationPayload }
  >({
    mutationFn: ({ id, payload }) => driverApi.updateRiderLocation(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

/**
 * Update rider profile details (name, phone, profile image)
 */
export const useUpdateRiderProfile = () => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateRiderProfileResponse,
    Error,
    { id: string; payload: UpdateRiderProfilePayload }
  >({
    mutationFn: ({ id, payload }) => driverApi.updateRiderProfile(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

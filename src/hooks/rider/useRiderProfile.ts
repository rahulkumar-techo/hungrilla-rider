import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  driverApi,
  UpdateRiderLocationPayload,
  UpdateRiderLocationResponse,
  UpdateRiderProfilePayload,
  UpdateRiderProfileResponse,
} from "@/api/driver.api";
import { earningsKeys } from "./useRiderEarningsQuery";

import { useUserStore } from "@/store/user.store";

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
    onSuccess: (data, variables) => {
      // Sync local Zustand user store
      const updates: any = { ...variables.payload };
      if (variables.payload.profileImage) {
        updates.avatarUrl = variables.payload.profileImage;
        updates.avatar = variables.payload.profileImage;
        updates.profileImage = variables.payload.profileImage;
      }
      if (data?.user) {
        Object.assign(updates, data.user);
      }
      useUserStore.getState().updateUser(updates);

      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
      queryClient.invalidateQueries({ queryKey: ["user", "me"] });
      queryClient.invalidateQueries({ queryKey: ["auth", "profile"] });
    },
  });
};

/**
 * Permanently delete rider account and clear local session (GDPR / Store compliance)
 */
export const useDeleteAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => driverApi.deleteAccount(userId),
    onSuccess: async () => {
      // Clear local user store and cached queries
      await useUserStore.getState().logout();
      queryClient.clear();
    },
  });
};

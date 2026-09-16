import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useUserStore } from "@/store/user.store";
import { driverApi } from "@/api/driver.api";
import {
  ClockInPayload,
  ClockInResponse,
  ClockOutPayload,
  ClockOutResponse,
  PauseBreakPayload,
  PauseBreakResponse,
} from "@/api/rider-api.type";
import { earningsKeys } from "./useRiderEarningsQuery";

/**
 * Toggle rider online/offline status
 */
export const useRiderStatus = () => {
  const queryClient = useQueryClient();
  const setOnlineStatus = useUserStore((state) => state.setOnlineStatus);

  return useMutation<
    { success: boolean; isOnline: boolean },
    Error,
    { riderId: string; isOnline: boolean }
  >({
    mutationFn: ({ riderId, isOnline }) => driverApi.riderStatus(riderId, isOnline),
    onMutate: async ({ isOnline }) => {
      // Optimistically update global Zustand user store immediately
      setOnlineStatus(isOnline);
    },
    onSuccess: (data) => {
      if (typeof data?.isOnline === "boolean") {
        setOnlineStatus(data.isOnline);
      }
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
    onError: (_error, { isOnline }) => {
      // Revert if API failed
      setOnlineStatus(!isOnline);
    },
  });
};

/**
 * Clock-in to start delivery duty
 */
export const useClockIn = () => {
  const queryClient = useQueryClient();
  const setOnlineStatus = useUserStore((state) => state.setOnlineStatus);

  return useMutation<ClockInResponse, Error, ClockInPayload | undefined>({
    mutationFn: (payload) => driverApi.clockIn(payload),
    onSuccess: (data) => {
      if (typeof data?.isOnline === "boolean") {
        setOnlineStatus(data.isOnline);
      } else {
        setOnlineStatus(true);
      }
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

/**
 * Clock-out to end delivery duty
 */
export const useClockOut = () => {
  const queryClient = useQueryClient();
  const setOnlineStatus = useUserStore((state) => state.setOnlineStatus);

  return useMutation<ClockOutResponse, Error, ClockOutPayload | undefined>({
    mutationFn: (payload) => driverApi.clockOut(payload),
    onSuccess: (data) => {
      if (typeof data?.isOnline === "boolean") {
        setOnlineStatus(data.isOnline);
      } else {
        setOnlineStatus(false);
      }
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

/**
 * Pause duty for tea/meal break
 */
export const usePauseBreak = () => {
  const queryClient = useQueryClient();

  return useMutation<PauseBreakResponse, Error, PauseBreakPayload>({
    mutationFn: (payload) => driverApi.pauseBreak(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

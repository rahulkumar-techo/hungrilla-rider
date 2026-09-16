import { useQuery } from "@tanstack/react-query";
import { driverApi } from "@/api/driver.api";
import { RiderEarningsResponse, RiderGoalResponse } from "@/api/rider-api.type";

export const earningsKeys = {
  all: ["earnings"] as const,
  detail: () => ["earnings", "detail"] as const,
  goals: () => ["earnings", "goals"] as const,
};

export interface QueryHookOptions {
  enabled?: boolean;
}

/**
 * Fetch current rider's earnings summary, trips, and penalties
 */
export const useRiderEarnings = ({ enabled = true }: QueryHookOptions = {}) => {
  return useQuery<RiderEarningsResponse, Error>({
    queryKey: earningsKeys.detail(),
    queryFn: () => driverApi.getEarnings(),
    staleTime: 60 * 1000,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 429 || status === 401 || status === 403 || status === 404) {
        return false;
      }
      return failureCount < 1;
    },
    enabled,
  });
};

/**
 * Fetch current rider's daily goals and milestone targets
 */
export const useRiderGoals = ({ enabled = true }: QueryHookOptions = {}) => {
  return useQuery<RiderGoalResponse, Error>({
    queryKey: earningsKeys.goals(),
    queryFn: () => driverApi.getRiderGoal(),
    staleTime: 60 * 1000,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 429 || status === 401 || status === 403 || status === 404) {
        return false;
      }
      return failureCount < 1;
    },
    enabled,
  });
};

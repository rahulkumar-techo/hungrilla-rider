import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { driverApi } from "@/api/driver.api";
import {
  CashDepositPayload,
  CashDepositsResponse,
  RiderPayoutsResponse,
  SubmitCashDepositResponse,
} from "@/api/rider-api.type";
import { earningsKeys, QueryHookOptions } from "./useRiderEarningsQuery";

export const payoutsKeys = {
  all: ["payouts"] as const,
  list: () => ["payouts", "list"] as const,
};

export const cashDepositsKeys = {
  all: ["cashDeposits"] as const,
  list: () => ["cashDeposits", "list"] as const,
};

/**
 * Fetch rider bank settlement history
 */
export const useRiderPayouts = ({ enabled = true }: QueryHookOptions = {}) => {
  return useQuery<RiderPayoutsResponse, Error>({
    queryKey: payoutsKeys.list(),
    queryFn: () => driverApi.getPayouts(),
    staleTime: 60 * 1000,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 429 || status === 401 || status === 403 || status === 404) return false;
      return failureCount < 1;
    },
    enabled,
  });
};

/**
 * Fetch COD cash deposit records
 */
export const useCashDeposits = ({ enabled = true }: QueryHookOptions = {}) => {
  return useQuery<CashDepositsResponse, Error>({
    queryKey: cashDepositsKeys.list(),
    queryFn: () => driverApi.getCashDeposits(),
    staleTime: 60 * 1000,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 429 || status === 401 || status === 403 || status === 404) return false;
      return failureCount < 1;
    },
    enabled,
  });
};

/**
 * Submit COD cash handover proof (UPI / Hub Drop)
 */
export const useSubmitCashDeposit = () => {
  const queryClient = useQueryClient();

  return useMutation<SubmitCashDepositResponse, Error, CashDepositPayload>({
    mutationFn: (payload) => driverApi.submitCashDeposit(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: cashDepositsKeys.all });
      queryClient.invalidateQueries({ queryKey: earningsKeys.all });
    },
  });
};

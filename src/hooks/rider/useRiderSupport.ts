import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { driverApi } from "@/api/driver.api";
import {
  CreateSupportTicketPayload,
  CreateSupportTicketResponse,
  RegisterPushTokenPayload,
  RegisterPushTokenResponse,
  SupportTicketsResponse,
} from "@/api/rider-api.type";
import { QueryHookOptions } from "./useRiderEarningsQuery";

export const supportTicketsKeys = {
  all: ["supportTickets"] as const,
  list: () => ["supportTickets", "list"] as const,
};

/**
 * Fetch support tickets submitted by rider
 */
export const useSupportTickets = ({ enabled = true }: QueryHookOptions = {}) => {
  return useQuery<SupportTicketsResponse, Error>({
    queryKey: supportTicketsKeys.list(),
    queryFn: () => driverApi.getSupportTickets(),
    staleTime: 30 * 1000,
    retry: (failureCount, error: any) => {
      const status = error?.response?.status;
      if (status === 429 || status === 401 || status === 403 || status === 404) return false;
      return failureCount < 1;
    },
    enabled,
  });
};

/**
 * Create new support ticket
 */
export const useCreateSupportTicket = () => {
  const queryClient = useQueryClient();

  return useMutation<CreateSupportTicketResponse, Error, CreateSupportTicketPayload>({
    mutationFn: (payload) => driverApi.createSupportTicket(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supportTicketsKeys.all });
    },
  });
};

/**
 * Register FCM / Expo Push Token for push notifications
 */
export const useRegisterPushToken = () => {
  return useMutation<RegisterPushTokenResponse, Error, RegisterPushTokenPayload>({
    mutationFn: (payload) => driverApi.registerPushToken(payload),
  });
};

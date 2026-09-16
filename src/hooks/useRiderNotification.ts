import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { driverApi } from "../api/driver.api";
import { RiderNotificationsResponse } from "../api/rider-api.type";

/**
 * Query Keys for Rider Notifications cache management.
 */
export const riderNotificationKeys = {
  all: ["riderNotifications"] as const,
  list: (page: number, limit: number) => ["riderNotifications", "list", page, limit] as const,
};

/**
 * Hook to fetch, manage, and mutate rider notifications.
 *
 * @param page Page index for pagination (default: 1)
 * @param limit Items per page (default: 100)
 */
export const useRiderNotification = (
  page: number = 1,
  limit: number = 100,
  options?: { enabled?: boolean }
) => {
  const queryClient = useQueryClient();

  // Query to fetch paginated notifications
  const query = useQuery<RiderNotificationsResponse, Error>({
    queryKey: riderNotificationKeys.list(page, limit),
    queryFn: () => driverApi.getNotifications({ page, limit }),
    staleTime: 30 * 1000,
    enabled: options?.enabled ?? true,
  });

  // Mutation to mark a single notification as read
  const markAsReadMutation = useMutation({
    mutationFn: (id: string) => driverApi.markNotificationAsRead(id),
    onMutate: async (id: string) => {
      // Optimistic update: cancel ongoing queries and update local cache
      await queryClient.cancelQueries({ queryKey: riderNotificationKeys.all });
      const prevData = queryClient.getQueryData<RiderNotificationsResponse>(
        riderNotificationKeys.list(page, limit)
      );

      if (prevData) {
        queryClient.setQueryData<RiderNotificationsResponse>(
          riderNotificationKeys.list(page, limit),
          {
            ...prevData,
            data: prevData.data.map((item) =>
              item.id === id ? { ...item, read: true } : item
            ),
          }
        );
      }
      return { prevData };
    },
    onError: (_err, _id, context) => {
      // Rollback on error
      if (context?.prevData) {
        queryClient.setQueryData(
          riderNotificationKeys.list(page, limit),
          context.prevData
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: riderNotificationKeys.all });
    },
  });

  // Mutation to mark all notifications as read
  const markAllAsReadMutation = useMutation({
    mutationFn: () => driverApi.markAllNotificationsAsRead(),
    onMutate: async () => {
      // Optimistic update: mark all items as read locally
      await queryClient.cancelQueries({ queryKey: riderNotificationKeys.all });
      const prevData = queryClient.getQueryData<RiderNotificationsResponse>(
        riderNotificationKeys.list(page, limit)
      );

      if (prevData) {
        queryClient.setQueryData<RiderNotificationsResponse>(
          riderNotificationKeys.list(page, limit),
          {
            ...prevData,
            data: prevData.data.map((item) => ({ ...item, read: true })),
          }
        );
      }
      return { prevData };
    },
    onError: (_err, _vars, context) => {
      if (context?.prevData) {
        queryClient.setQueryData(
          riderNotificationKeys.list(page, limit),
          context.prevData
        );
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: riderNotificationKeys.all });
    },
  });

  const notifications = query.data?.data ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  return {
    ...query,
    notifications,
    pagination: query.data?.pagination,
    unreadCount,
    markAsRead: markAsReadMutation.mutate,
    markAsReadAsync: markAsReadMutation.mutateAsync,
    isMarkingRead: markAsReadMutation.isPending,
    markAllAsRead: markAllAsReadMutation.mutate,
    markAllAsReadAsync: markAllAsReadMutation.mutateAsync,
    isMarkingAllRead: markAllAsReadMutation.isPending,
  };
};

/** Alias for convenience */
export const useRiderNotifications = useRiderNotification;

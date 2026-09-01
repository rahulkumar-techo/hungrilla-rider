import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error: any) => {
        const status = error?.response?.status;
        // Never retry on Rate Limit (429), Auth errors (401, 403), or Not Found (404)
        if (status === 429 || status === 401 || status === 403 || status === 404) {
          return false;
        }
        return failureCount < 1;
      },
      staleTime: 1000 * 60 * 1, // 1 minute cache
      gcTime: 1000 * 60 * 10,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      refetchOnMount: false,
    },
    mutations: {
      retry: false,
    },
  },
});
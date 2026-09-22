import { useMutation } from "@tanstack/react-query";
import { authApi } from "@/api/auth.api";
import type {
  PasswordResetRequestPayload,
  PasswordResetRequestResponse,
  PasswordResetConfirmPayload,
  PasswordResetConfirmResponse,
} from "@/types/auth.types";

/**
 * Hook to request password reset OTP via email
 */
export const usePasswordResetRequest = () => {
  return useMutation<PasswordResetRequestResponse, Error, PasswordResetRequestPayload>({
    mutationFn: (payload) => authApi.requestPasswordReset(payload),
  });
};

/**
 * Hook to confirm password reset with verification code and new password
 */
export const usePasswordResetConfirm = () => {
  return useMutation<PasswordResetConfirmResponse, Error, PasswordResetConfirmPayload>({
    mutationFn: (payload) => authApi.confirmPasswordReset(payload),
  });
};

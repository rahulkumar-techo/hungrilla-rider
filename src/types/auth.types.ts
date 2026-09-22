import { TextInputProps } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { LoginFormValues } from "@/validation/login.schema";
import type { RegisterFormValues } from "@/validation/register.schema";

export type AuthMode = "login" | "register";
export type UserRole = "delivery";
export type SocialProviderId = "google" | "apple";

export interface CurrentLocation {
  lat: number;
  lng: number;
  updatedAt?: string;
}

export interface User {
  id: string;
  name: string;
  username: string;
  phone?: string;
  email?: string;
  role: UserRole;
  currentLocation?: CurrentLocation;
  isOnline?: boolean;
  avatarUrl?: string;
  avatar?: string;
  profileImage?: string;
  kycStatus?: string;
  kycNotes?: string | null;
  vehicleType?: string | null;
  vehicleNumber?: string | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  accessTokenExpiresAt?: number;
  refreshTokenExpiresAt?: number;
}

export interface LoginApiResponse {
  token?: string;
  accessToken?: string;
  refreshToken?: string;
  tokens?: AuthTokens;
  user: User;
}

export interface MeApiResponse {
  user: User;
}

export interface AuthFormProps {
  mode: AuthMode;
  onForgotPassword?: () => void;
  onSubmit: (values: LoginFormValues | RegisterFormValues) => void;
  isSubmitting?: boolean;
  submitError?: string | null;
}

export interface SocialProvider {
  id: SocialProviderId;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
}

export interface SocialAuthProps {
  onProviderPress?: (providerId: SocialProviderId) => void;
  disabled?: boolean;
}

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ComponentProps<typeof Ionicons>["name"];
  rightElement?: React.ReactNode;
  hint?: string;
  containerStyle?: any;
}

// ---- Password Recovery Types ----
export interface PasswordResetRequestPayload {
  email: string;
}

export interface PasswordResetRequestResponse {
  success: boolean;
  message: string;
  otpId?: string;
}

export interface PasswordResetConfirmPayload {
  email?: string;
  otpId?: string;
  code: string;
  newPassword: string;
}

export interface PasswordResetConfirmResponse {
  success: boolean;
  message: string;
}

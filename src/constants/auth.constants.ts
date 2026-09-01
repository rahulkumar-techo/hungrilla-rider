import type { AuthMode, SocialProvider } from "@/types/auth.types";

export const ROUTES = {
  FORGOT_PASSWORD: '/(auth)/forgot-password',
  HOME: '/(tabs)/home',
} as const;

export const AUTH_COPY: Record<
  AuthMode,
  { heading: string; subheading: string; submitLabel: string; toggleLabel: string; togglePrompt: string }
> = {
  login: {
    heading: 'Welcome Back',
    subheading: 'Sign in to continue delivering with Hungrilla',
    submitLabel: 'Sign In',
    togglePrompt: "Don't have a rider account?",
    toggleLabel: 'Sign Up',
  },
  register: {
    heading: 'Create Account',
    subheading: 'Join the Hungrilla Express Rider Fleet',
    submitLabel: 'Create Account',
    togglePrompt: 'Already have an account?',
    toggleLabel: 'Sign In',
  },
};

export const SOCIAL_PROVIDERS: SocialProvider[] = [
  { id: 'google', label: 'Google', icon: 'logo-google' },
  { id: 'apple', label: 'Apple', icon: 'logo-apple' },
];

export const AUTH_STRINGS = {
  orContinueWith: 'or continue with',
  forgotPassword: 'Forgot Password?',
  usernameLabel: 'Username / Email',
  usernamePlaceholder: 'rider123 or rider@hungrilla.com',
  passwordLabel: 'Password',
  passwordPlaceholder: 'Enter your password',
  nameLabel: 'Full Name',
  namePlaceholder: 'John Doe',
  phoneLabel: 'Phone Number',
  phonePlaceholder: '+91 9876543210',
  emailLabel: 'Email',
  emailPlaceholder: 'rider@hungrilla.com',
  forgotPasswordHeading: 'Reset Password',
  forgotPasswordSubheading:
    "Enter the email associated with your rider account and we'll send you a link to reset your password.",
  forgotPasswordSubmit: 'Send Reset Link',
  forgotPasswordSuccess: "If an account exists for that email, we've sent a reset link.",
} as const;

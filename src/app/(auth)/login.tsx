import { useLogin } from "@/hooks/useAuthQuery";
import { router } from "expo-router";
import Screen from "@/components/layout/Screen";
import AuthScreen from "@/screens/AuthScreen";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AUTH_COPY } from "@/constants/auth.constants";
import type { LoginFormValues } from "@/validation/login.schema";
import { isAxiosError } from "axios";

export default function LoginScreen() {
  const loginMutation = useLogin();

  const handleSubmit = async (values: any) => {
    try {
      await loginMutation.mutateAsync(values as LoginFormValues);
      router.replace("/");
    } catch (error) {
      if (isAxiosError(error)) {
        console.log("Login error:", {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
          code: error.code,
        });
      } else {
        console.log("Login error:", error);
      }
    }
  };

  const errorMessage = loginMutation.error
    ? isAxiosError(loginMutation.error)
      ? (loginMutation.error.response?.data as any)?.message ||
        (loginMutation.error.response?.data as any)?.error ||
        loginMutation.error.message
      : loginMutation.error.message
    : null;

  return (
    <Screen safeArea={["bottom"]}>
      <AuthScreen onForgotPassword={() => router.push("/(auth)/forgot-password")}>
        <AuthForm
          mode="login"
          onForgotPassword={() => router.push("/(auth)/forgot-password")}
          onSubmit={handleSubmit}
          isSubmitting={loginMutation.isPending}
          submitError={errorMessage}
        />
      </AuthScreen>
      <AuthFooter
        prompt={AUTH_COPY.login.togglePrompt}
        label={AUTH_COPY.login.toggleLabel}
        href="/(auth)/signup"
      />
    </Screen>
  );
}

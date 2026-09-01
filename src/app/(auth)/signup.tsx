import { useRegister } from "@/hooks/useAuthQuery";
import { router } from "expo-router";
import Screen from "@/components/layout/Screen";
import AuthScreen from "@/screens/AuthScreen";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthFooter } from "@/components/auth/AuthFooter";
import { AUTH_COPY } from "@/constants/auth.constants";
import type { RegisterFormValues } from "@/validation/register.schema";
import { isAxiosError } from "axios";

export default function SignupScreen() {
  const registerMutation = useRegister();

  const handleSubmit = async (values: any) => {
    try {
      await registerMutation.mutateAsync(values as RegisterFormValues);
      router.replace("/");
    } catch (error) {
      if (isAxiosError(error)) {
        console.log("Register error:", {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
          code: error.code,
        });
      } else {
        console.log("Register error:", error);
      }
    }
  };

  const errorMessage = registerMutation.error
    ? isAxiosError(registerMutation.error)
      ? (registerMutation.error.response?.data as any)?.message ||
        (registerMutation.error.response?.data as any)?.error ||
        registerMutation.error.message
      : registerMutation.error.message
    : null;

  return (
    <Screen safeArea={["bottom"]}>
      <AuthScreen>
        <AuthForm
          mode="register"
          onSubmit={handleSubmit}
          isSubmitting={registerMutation.isPending}
          submitError={errorMessage}
        />
      </AuthScreen>
      <AuthFooter
        prompt={AUTH_COPY.register.togglePrompt}
        label={AUTH_COPY.register.toggleLabel}
        href="/(auth)/login"
      />
    </Screen>
  );
}

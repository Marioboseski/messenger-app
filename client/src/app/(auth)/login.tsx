import { useState } from "react";

import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { AuthScreen } from "@/components/auth/auth-screen";
import { FormField } from "@/components/auth/form-field";
import { PrimaryButton } from "@/components/auth/primary-button";
import { login } from "@/services/authService";
import { useAuthStore } from "@/stores/auth-store";
import type { LoginInput } from "@/types/auth";

const initialForm: LoginInput = {
  email: "",
  password: "",
};

export default function LoginScreen() {
  const [form, setForm] = useState<LoginInput>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const signIn = useAuthStore((state) => state.signIn);

  // Returns a handler for one field: updateField("email") gives (text) => sets form.email
  const updateField = (field: keyof LoginInput) => (text: string) => {
    setForm((prev) => ({ ...prev, [field]: text }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const session = await login(form);
      // The protected routes in the root layout switch to the app automatically.
      await signIn(session);
    } catch (error) {
      // TODO: show the error on the screen (client error handling step).
      console.warn("Login failed:", error instanceof Error ? error.message : error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Sign in to continue your conversations."
      footer={
        <AuthFooterLink question="Don't have an account?" linkText="Sign up" href="/register" />
      }
    >
      <FormField
        label="Email"
        placeholder="name@example.com"
        value={form.email}
        onChangeText={updateField("email")}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <FormField
        label="Password"
        placeholder="Enter your password"
        value={form.password}
        onChangeText={updateField("password")}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={handleSubmit}
        returnKeyType="go"
      />

      <PrimaryButton title="Sign in" onPress={handleSubmit} loading={isSubmitting} />
    </AuthScreen>
  );
}

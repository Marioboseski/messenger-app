import { useState } from "react";
import { AuthFooterLink } from "@/components/auth/auth-footer-link";
import { AuthScreen } from "@/components/auth/auth-screen";
import { FormField } from "@/components/auth/form-field";
import { PrimaryButton } from "@/components/auth/primary-button";
import { register } from "@/services/authService";
import { useAuthStore } from "@/stores/auth-store";
import type { RegisterInput } from "@/types/auth";

const initialForm: RegisterInput = {
  name: "",
  username: "",
  email: "",
  password: "",
};

export default function RegisterScreen() {
  const [form, setForm] = useState<RegisterInput>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const signIn = useAuthStore((state) => state.signIn);

  const updateField = (field: keyof RegisterInput) => (text: string) => {
    setForm((prev) => ({ ...prev, [field]: text }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const session = await register(form);
      await signIn(session);
    } catch (error) {
  
      console.warn("Register failed:", error instanceof Error ? error.message : error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthScreen
      title="Create account"
      subtitle="Sign up to start chatting."
      footer={
        <AuthFooterLink question="Already have an account?" linkText="Sign in" href="/login" />
      }
    >
      <FormField
        label="Full name"
        placeholder="John Smith"
        value={form.name}
        onChangeText={updateField("name")}
        autoComplete="name"
        textContentType="name"
      />
      <FormField
        label="Username"
        placeholder="john.smith"
        value={form.username}
        onChangeText={updateField("username")}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
      />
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
        placeholder="At least 8 characters"
        value={form.password}
        onChangeText={updateField("password")}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="new-password"
        textContentType="newPassword"
      />

      <PrimaryButton title="Sign up" onPress={handleSubmit} loading={isSubmitting} />
    </AuthScreen>
  );
}

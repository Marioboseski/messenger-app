import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FormField } from "@/components/auth/form-field";
import { register } from "@/services/authService";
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

  // Returns a handler for one field: updateField("email") gives (text) => sets form.email
  const updateField = (field: keyof RegisterInput) => (text: string) => {
    setForm((prev) => ({ ...prev, [field]: text }));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const result = await register(form);
      // TODO: save tokens and user (Zustand + SecureStore) and go to the chats
      console.log("Register result:", result);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerClassName="flex-grow px-6 py-10"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mb-6 h-14 w-14 items-center justify-center rounded-2xl bg-primary">
            <Text className="text-2xl text-white">💬</Text>
          </View>

          <Text className="text-3xl font-bold text-ink">Create account</Text>
          <Text className="mt-2 text-base text-muted">
            Sign up to start chatting.
          </Text>

          <View className="mt-8 gap-5">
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
          </View>

          <Pressable
            onPress={handleSubmit}
            disabled={isSubmitting}
            className={`mt-8 h-14 items-center justify-center rounded-2xl bg-primary active:opacity-80 ${isSubmitting ? "opacity-60" : ""}`}
          >
            <Text className="text-base font-semibold text-white">
              {isSubmitting ? "Creating account..." : "Sign up"}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

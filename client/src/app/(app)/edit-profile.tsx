import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { FormField } from "@/components/auth/form-field";
import { PrimaryButton } from "@/components/auth/primary-button";
import { updateMe } from "@/services/userService";
import { useAuthStore } from "@/stores/auth-store";
import type { UpdateMeInput } from "@/types/user";

export default function EditProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [name, setName] = useState(user?.name ?? "");
  const [username, setUsername] = useState(user?.username ?? "");

  const { mutate, isPending } = useMutation({
    mutationFn: updateMe,
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      router.back();
    },
    onError: (error) => {
      console.warn("Update profile failed:", error.message);
    },
  });

  if (!user) return null;

  // Send only what changed: an untouched field must not overwrite anything on the server.
  const changes: UpdateMeInput = {};
  if (name.trim() !== user.name) changes.name = name.trim();
  if (username.trim() !== user.username) changes.username = username.trim();

  const hasChanges = Object.keys(changes).length > 0;
  // Server-side validation is not there yet, so never send an empty value.
  const canSave = hasChanges && name.trim() !== "" && username.trim() !== "" && !isPending;

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerClassName="gap-5 px-5 pt-6 pb-8" keyboardShouldPersistTaps="handled">
        <FormField
          label="Full name"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          textContentType="name"
        />
        <FormField
          label="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
        />

        <View className={canSave ? "" : "opacity-50"}>
          <PrimaryButton
            title="Save"
            loading={isPending}
            onPress={() => {
              if (canSave) mutate(changes);
            }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

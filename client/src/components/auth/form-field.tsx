import { Text, TextInput, View, type TextInputProps } from "react-native";

type FormFieldProps = TextInputProps & {
  label: string;
};

export function FormField({ label, ...inputProps }: FormFieldProps) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-medium text-ink">{label}</Text>
      <TextInput
        className="h-14 rounded-2xl border border-line bg-surface px-4 text-base text-ink"
        placeholderTextColor="#9A968D"
        {...inputProps}
      />
    </View>
  );
}

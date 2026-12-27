import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";

// Same limit the server will enforce once validation is added.
const MAX_MESSAGE_LENGTH = 4000;

type MessageInputProps = {
  onSend: (body: string) => void;
};

export function MessageInput({ onSend }: MessageInputProps) {
  const [text, setText] = useState("");
  const body = text.trim();
  const canSend = body.length > 0;

  const handleSend = () => {
    if (!canSend) return;
    onSend(body);
    setText("");
  };

  return (
    <View className="flex-row items-end gap-2 border-t border-line bg-surface px-3 py-2">
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Message"
        placeholderTextColor="#9A968D"
        multiline
        maxLength={MAX_MESSAGE_LENGTH}
        className="max-h-32 min-h-11 flex-1 rounded-3xl bg-background px-4 py-2.5 text-base text-ink"
        textAlignVertical="center"
      />
      <Pressable
        onPress={handleSend}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send message"
        className={`h-11 w-11 items-center justify-center rounded-full bg-primary active:opacity-80 ${
          canSend ? "" : "opacity-40"
        }`}
      >
        <SymbolView
          name={{ ios: "paperplane.fill", android: "send", web: "send" }}
          tintColor="#FFFFFF"
          size={18}
        />
      </Pressable>
    </View>
  );
}

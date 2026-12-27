export type Message = {
  id: number;
  body: string;
  senderId: number | null;
  createdAt: string;
};

export type ChatMessage = Message & {
  status?: "sending" | "failed";
};

export type MessagesPage = {
  messages: ChatMessage[];
  nextCursor: number | null;
};

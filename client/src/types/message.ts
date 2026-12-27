export type Message = {
  id: number;
  body: string;
  senderId: number | null;
  createdAt: string;
};
 
export type MessagesPage = {
  messages: Message[];
  nextCursor: number | null;
};

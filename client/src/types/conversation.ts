import type { Message } from "@/types/message";
import type { PublicProfile } from "@/types/user";

export type ParticipantRole = "ADMIN" | "MEMBER";

export type Participant = PublicProfile & {
  role: ParticipantRole;
  lastReadMessageId: number | null;
};

export type Conversation = {
  id: number;
  type: "direct" | "group";
  group: { name: string; avatar: string | null } | null;
  participants: Participant[];
};

export type ConversationListItem = {
  id: number;
  type: "direct" | "group";
  group: { name: string; avatar: string | null } | null;
  otherUser: PublicProfile | null;
  // null for a new group nobody has written in yet
  lastMessage: Message | null;
  lastActivityAt: string;
  unreadCount: number;
};

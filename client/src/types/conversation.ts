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

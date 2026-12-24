export type UpdateMeInput = {
  name?: string;
  username?: string;
};

export type PublicProfile = {
  id: number;
  name: string;
  username: string;
  avatar: string | null;
  lastSeenAt: string | null;
};

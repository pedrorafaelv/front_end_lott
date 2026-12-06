export interface Conversation {
  id: number;
  other_user: { id: number; name: string } | null;
  last_message_at: string | null;
}
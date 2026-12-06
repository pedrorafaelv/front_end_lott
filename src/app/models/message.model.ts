export type MessageType =
  | 'text'
  | 'system'
  | 'event_invitation'
  | 'event_announcement';

export interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  receiver_id: number;
  body: string;
  type: MessageType;
  meta: Record<string, any> | null;
  read_at: string | null;
  created_at: string;
}
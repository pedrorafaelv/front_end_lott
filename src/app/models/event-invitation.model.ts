export type InvitationStatus = 'pending' | 'accepted' | 'rejected' | 'expired';

export interface EventInvitation {
  id: number;
  event_id: number;
  inviter: { id: number; name: string };
  invitee: { id: number; name: string };
  status: InvitationStatus;
  code: string | null;
  message: string | null;
  invited_at: string;
  responded_at: string | null;
  expires_at: string | null;
}

export interface CreateInvitationsBody {
  invitee_ids: number[];
  message?: string | null;
  expires_at?: string | null;
}
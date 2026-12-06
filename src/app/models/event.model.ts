import { Raffle } from './raffle.model';
import { EventInvitation } from './event-invitation.model';
import { Level } from './level.model';

export type EventStatus =
  | 'draft'
  | 'scheduled'
  | 'active'
  | 'closing'
  | 'closed'
  | 'cancelled';

export interface EventPermissions {
  update: boolean;
  manage: boolean;
  close: boolean;
  cancel: boolean;
}

export interface Event {
  id: number;
  name: string;
  description: string | null;
  status: EventStatus;
  time_zone: string;
  start_date: string;
  end_date: string;
  privacy: number;
  commission_percent: number;
  host: { id: number; name: string };
  raffles_count?: number;
  can: EventPermissions | null;
}

export interface EventDetail extends Event {
  closing_at?: string | null;
  closed_at?: string | null;
  cancelled_at?: string | null;
  cancelled_reason?: string | null;
  commission_level?: Level | null;
  raffles?: Raffle[];
  invitations?: EventInvitation[];
}

export interface CreateEventBody {
  name: string;
  description?: string | null;
  time_zone: string;
  start_date: string;
  end_date: string;
  privacy: 0 | 1;
}

export interface UpdateEventBody {
  name?: string;
  description?: string | null;
  privacy?: 0 | 1;
  time_zone?: string;
}

export interface ExtendEventBody {
  end_date: string;
  start_date?: string;
}
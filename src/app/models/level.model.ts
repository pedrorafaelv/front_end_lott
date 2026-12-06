export interface Level {
  id: number;
  name: string;
  slug: string;
  event_commission_percent: number;
  can_create_events: boolean;
  can_manage_events: boolean;
}
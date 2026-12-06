import { Level } from './level.model';

export interface AppUser {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  can_create_events: boolean;
  level?: Level | null;
}

/** Respuesta de GET /user/usersList/:user y de GET /api/v1/users?search= */
export interface UserSearchResult {
  id: number;
  name: string;
  email?: string;
}
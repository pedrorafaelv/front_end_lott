import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import {
  CreateInvitationsBody,
  EventInvitation,
} from '../models/event-invitation.model';

@Injectable({ providedIn: 'root' })
export class EventInvitationService {
  private readonly base = `${environment.apiUrl}v1`;

  constructor(private http: HttpClient) {}

  list(eventId: number): Observable<EventInvitation[]> {
    return this.http.get<EventInvitation[]>(
      `${this.base}/events/${eventId}/invitations`,
    );
  }

  invite(
    eventId: number,
    body: CreateInvitationsBody,
  ): Observable<EventInvitation[]> {
    return this.http.post<EventInvitation[]>(
      `${this.base}/events/${eventId}/invitations`,
      body,
    );
  }

  accept(invitationId: number): Observable<EventInvitation> {
    return this.http.post<EventInvitation>(
      `${this.base}/invitations/${invitationId}/accept`,
      {},
    );
  }

  reject(invitationId: number): Observable<EventInvitation> {
    return this.http.post<EventInvitation>(
      `${this.base}/invitations/${invitationId}/reject`,
      {},
    );
  }

  findByCode(code: string): Observable<EventInvitation> {
    return this.http.get<EventInvitation>(
      `${this.base}/invitations/code/${code}`,
    );
  }
}
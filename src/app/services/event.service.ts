import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Paginated } from '../models/paginated.model';
import {
  CreateEventBody,
  Event,
  EventDetail,
  ExtendEventBody,
  UpdateEventBody,
} from '../models/event.model';
import { Raffle } from '../models/raffle.model';

@Injectable({ providedIn: 'root' })
export class EventService {
  private readonly base = `${environment.apiUrl}v1/events`;
  private readonly rafflesBase = `${environment.apiUrl}v1/raffles`;

  constructor(private http: HttpClient) {}

  list(params: {
    page?: number;
    status?: string;
    privacy?: 0 | 1;
    mine?: boolean;
  } = {}): Observable<Paginated<Event>> {
    let p = new HttpParams();
    if (params.page)    p = p.set('page', params.page.toString());
    if (params.status)  p = p.set('status', params.status);
    if (params.privacy !== undefined) p = p.set('privacy', params.privacy.toString());
    if (params.mine)    p = p.set('mine', '1');
    return this.http.get<Paginated<Event>>(this.base, { params: p });
  }

  get(id: number): Observable<EventDetail> {
    return this.http.get<EventDetail>(`${this.base}/${id}`);
  }

  create(body: CreateEventBody): Observable<EventDetail> {
    return this.http.post<EventDetail>(this.base, body);
  }

  update(id: number, body: UpdateEventBody): Observable<EventDetail> {
    return this.http.patch<EventDetail>(`${this.base}/${id}`, body);
  }

  extend(id: number, body: ExtendEventBody): Observable<EventDetail> {
    return this.http.patch<EventDetail>(`${this.base}/${id}/extend`, body);
  }

  close(id: number, reason?: string): Observable<EventDetail> {
    return this.http.post<EventDetail>(`${this.base}/${id}/close`, { reason });
  }

  cancel(id: number, reason: string): Observable<EventDetail> {
    return this.http.post<EventDetail>(`${this.base}/${id}/cancel`, { reason });
  }

  linkRaffle(eventId: number, raffleId: number): Observable<EventDetail> {
    return this.http.post<EventDetail>(`${this.base}/${eventId}/raffles`, {
      raffle_id: raffleId,
    });
  }

  /** Raffles elegibles para vincular a un evento (endpoint nuevo en backend). */
 

  eligibleRafflesForEvent(eventId: number, search = ''): Observable<Paginated<Raffle>> {
  let p = new HttpParams();
  if (search) p = p.set('search', search);
  return this.http.get<Paginated<Raffle>>(
    `${environment.apiUrl}v1/events/${eventId}/eligible-raffles`,
    { params: p },
  );
}
}
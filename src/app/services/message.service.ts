import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Paginated } from '../models/paginated.model';
import { Conversation } from '../models/conversation.model';
import { Message } from '../models/message.model';

@Injectable({ providedIn: 'root' })
export class MessageService {
  private readonly base = `${environment.apiUrl}v1`;

  constructor(private http: HttpClient) {}

  conversations(): Observable<Paginated<Conversation>> {
    return this.http.get<Paginated<Conversation>>(
      `${this.base}/conversations`,
    );
  }

  open(userId: number): Observable<Conversation> {
    return this.http.post<Conversation>(`${this.base}/conversations`, {
      user_id: userId,
    });
  }

  messages(conversationId: number): Observable<Paginated<Message>> {
    return this.http.get<Paginated<Message>>(
      `${this.base}/conversations/${conversationId}/messages`,
    );
  }

  send(conversationId: number, body: string): Observable<Message> {
    return this.http.post<Message>(
      `${this.base}/conversations/${conversationId}/messages`,
      { body },
    );
  }

  markRead(messageId: number): Observable<Message> {
    return this.http.patch<Message>(
      `${this.base}/messages/${messageId}/read`,
      {},
    );
  }
}
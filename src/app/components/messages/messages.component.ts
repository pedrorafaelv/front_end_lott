import {
  AfterViewChecked,
  Component,
  ElementRef,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { MessageService } from '../../services/message.service';
import { AuthService } from '../../services/auth.service';   // ajusta la ruta
import { Conversation } from '../../models/conversation.model';
import { Message } from '../../models/message.model';

@Component({
  selector: 'app-message',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.css'],
})
export class MessagesComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer') private messagesContainer!: ElementRef;

  private messageService = inject(MessageService);
  private auth = inject(AuthService);

  conversations = signal<Conversation[]>([]);
  active = signal<Conversation | null>(null);
  messages = signal<Message[]>([]);
  newMessage = '';
  loadingConversations = signal(false);
  loadingMessages = signal(false);
  private currentUserId: number | null = null;
  private shouldScroll = false;

  ngOnInit(): void {
    this.auth.getUserId$().subscribe((id) => (this.currentUserId = id));
    this.loadConversations();
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  loadConversations(): void {
    this.loadingConversations.set(true);
    this.messageService.conversations().subscribe({
      next: (resp) => {
        this.conversations.set(resp.data);
        this.loadingConversations.set(false);
        if (resp.data.length > 0 && !this.active()) {
          this.select(resp.data[0]);
        }
      },
      error: () => this.loadingConversations.set(false),
    });
  }

  async select(conv: Conversation): Promise<void> {
    this.active.set(conv);
    this.loadingMessages.set(true);
    const resp = await firstValueFrom(this.messageService.messages(conv.id));
    this.messages.set(resp.data);
    this.loadingMessages.set(false);
    this.shouldScroll = true;
    this.markUnreadAsRead(resp.data);
  }

  private markUnreadAsRead(list: Message[]): void {
    const unread = list.filter(
      (m) => m.receiver_id === this.currentUserId && !m.read_at,
    );
    for (const m of unread) {
      this.messageService.markRead(m.id).subscribe();
    }
  }

  send(): void {
    const conv = this.active();
    const body = this.newMessage.trim();
    if (!conv || !body) return;

    this.messageService.send(conv.id, body).subscribe({
      next: (msg) => {
        this.messages.set([...this.messages(), msg]);
        this.newMessage = '';
        this.shouldScroll = true;
      },
    });
  }

  isMine(m: Message): boolean {
    return m.sender_id === this.currentUserId;
  }

  isSystem(m: Message): boolean {
    return m.type !== 'text';
  }

  private scrollToBottom(): void {
    try {
      const el = this.messagesContainer?.nativeElement;
      if (el) el.scrollTop = el.scrollHeight;
    } catch {}
  }

  timeOf(iso: string): string {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
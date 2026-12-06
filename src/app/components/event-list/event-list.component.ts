import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

import { EventService } from '../../services/event.service';
import { AuthService } from '../../services/auth.service';   // ajusta la ruta real
import { Event, EventStatus } from '../../models/event.model';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
  ],
  templateUrl: './event-list.component.html',
  styleUrls: ['./event-list.component.css'],
})
export class EventListComponent implements OnInit {
  private eventService = inject(EventService);
  private auth = inject(AuthService);

  events = signal<Event[]>([]);
  loading = signal(false);
  total = signal(0);
  page = signal(1);
  perPage = 20;

  filterStatus = signal<EventStatus | ''>('');
  filterPrivacy = signal<'0' | '1' | ''>('');
  filterMine = signal(false);

  statuses: EventStatus[] = [
    'draft', 'scheduled', 'active', 'closing', 'closed', 'cancelled',
  ];
  canCreate = computed(() => this.auth.isAdmin() || this.auth.canCreateEvents());

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.eventService
      .list({
        page: this.page(),
        status: this.filterStatus() || undefined,
        privacy: this.filterPrivacy() === '' ? undefined : (Number(this.filterPrivacy()) as 0 | 1),
        mine: this.filterMine() || undefined,
      })
      .subscribe({
        next: (resp) => {
          this.events.set(resp.data);
          this.total.set(resp.total);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }

  onFilterChange(): void {
    this.page.set(1);
    this.load();
  }

  onPage(ev: PageEvent): void {
    this.page.set(ev.pageIndex + 1);
    this.load();
  }
}
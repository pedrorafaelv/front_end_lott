import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { EventService } from '../../services/event.service';
import { EventInvitationService } from '../../services/event-invitation.service';
import { EventDetail } from '../../models/event.model';
import { EventInvitation } from '../../models/event-invitation.model';
import { Raffle } from '../../models/raffle.model';
import { EventInviteDialogComponent } from '../event-invite-dialog/event-invite-dialog.component';
import { RaffleLinkDialogComponent } from '../raffle-link-dialog/raffle-link-dialog.component';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatTabsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './event-detail.component.html',
  styleUrls: ['./event-detail.component.css'],
})
export class EventDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private eventService = inject(EventService);
  private invitationService = inject(EventInvitationService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  event = signal<EventDetail | null>(null);
  loading = signal(true);
  countdown = signal('');

  private timer?: any;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.load(id);
    this.timer = setInterval(() => this.updateCountdown(), 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  private load(id: number): void {
    this.loading.set(true);
    this.eventService.get(id).subscribe({
      next: (e) => {
        this.event.set(e);
        this.loading.set(false);
        this.updateCountdown();
        // Cargar invitaciones si el usuario puede gestionar
        if (e.can?.manage) {
          this.invitationService.list(id).subscribe({
            next: (invs) =>
              this.event.set({ ...e, invitations: invs }),
          });
        }
      },
      error: () => this.loading.set(false),
    });
  }

  private updateCountdown(): void {
    const e = this.event();
    if (!e) return;
    const end = new Date(e.end_date).getTime();
    const diff = end - Date.now();
    if (diff <= 0) {
      this.countdown.set('Finalizado por fecha');
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    this.countdown.set(`${d}d ${h}h ${m}m ${s}s`);
  }

  openInviteDialog(): void {
    const e = this.event();
    if (!e) return;
    const ref = this.dialog.open(EventInviteDialogComponent, {
      data: { event: e },
      width: '520px',
    });
    ref.afterClosed().subscribe((created: boolean) => {
      if (created) {
        this.snack.open('Invitaciones enviadas', 'OK', { duration: 3000 });
        this.load(e.id);
      }
    });
  }

  openLinkRaffleDialog(): void {
    const e = this.event();
    if (!e) return;
    const ref = this.dialog.open(RaffleLinkDialogComponent, {
      data: { event: e },
      width: '640px',
    });
    ref.afterClosed().subscribe((linked: boolean) => {
      if (linked) {
        this.snack.open('Sorteo vinculado', 'OK', { duration: 3000 });
        this.load(e.id);
      }
    });
  }

  closeEvent(): void {
    const e = this.event();
    if (!e) return;
    if (!confirm('¿Cerrar el evento ahora?')) return;
    this.eventService.close(e.id).subscribe({
      next: () => {
        this.snack.open('Evento cerrado', 'OK', { duration: 3000 });
        this.load(e.id);
      },
      error: (err) =>
        this.snack.open(err?.error?.message ?? 'Error', 'OK', { duration: 4000 }),
    });
  }

  cancelEvent(): void {
    const e = this.event();
    if (!e) return;
    const reason = prompt('Motivo de cancelación:');
    if (!reason) return;
    this.eventService.cancel(e.id, reason).subscribe({
      next: () => {
        this.snack.open('Evento cancelado', 'OK', { duration: 3000 });
        this.load(e.id);
      },
      error: (err) =>
        this.snack.open(err?.error?.message ?? 'Error', 'OK', { duration: 4000 }),
    });
  }
}
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { EventInvitationService } from '../../services/event-invitation.service';
import { AuthService } from '../../services/auth.service';   // ajusta la ruta
import { EventInvitation } from '../../models/event-invitation.model';

@Component({
  selector: 'app-invitation-accept',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './invitation-accept.component.html',
  styleUrls: ['./invitation-accept.component.css'],
})
export class InvitationAcceptComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private invitations = inject(EventInvitationService);
  private auth = inject(AuthService);
  private snack = inject(MatSnackBar);

  invitation = signal<EventInvitation | null>(null);
  loading = signal(true);
  acting = signal(false);
  error = signal('');

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('code');
    if (!code) {
      this.error.set('Código de invitación inválido.');
      this.loading.set(false);
      return;
    }
    this.invitations.findByCode(code).subscribe({
      next: (inv) => {
        this.invitation.set(inv);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('La invitación no existe o expiró.');
        this.loading.set(false);
      },
    });
  }

  canRespond(): boolean {
    const inv = this.invitation();
    const me = this.auth.getUserId();
    return !!inv && inv.status === 'pending' && me === inv.invitee?.id;
  }

  accept(): void {
    const inv = this.invitation();
    if (!inv) return;
    this.acting.set(true);
    this.invitations.accept(inv.id).subscribe({
      next: (updated) => {
        this.acting.set(false);
        this.invitation.set(updated);
        this.snack.open('Invitación aceptada', 'OK', { duration: 3000 });
      },
      error: (err) => {
        this.acting.set(false);
        this.snack.open(err?.error?.message ?? 'Error', 'OK', { duration: 4000 });
      },
    });
  }

  reject(): void {
    const inv = this.invitation();
    if (!inv) return;
    this.acting.set(true);
    this.invitations.reject(inv.id).subscribe({
      next: (updated) => {
        this.acting.set(false);
        this.invitation.set(updated);
        this.snack.open('Invitación rechazada', 'OK', { duration: 3000 });
      },
      error: (err) => {
        this.acting.set(false);
        this.snack.open(err?.error?.message ?? 'Error', 'OK', { duration: 4000 });
      },
    });
  }

  goToEvent(): void {
    const inv = this.invitation();
    if (inv) this.router.navigate(['/events', inv.event_id]);
  }
}
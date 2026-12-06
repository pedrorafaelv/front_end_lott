import { Component, Inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { debounceTime, distinctUntilChanged, Subject, switchMap, of } from 'rxjs';

import { Event } from '../../models/event.model';
import { UserSearchResult } from '../../models/app-user.model';
import { UserSearchService } from '../../services/user-search.service';
import { EventInvitationService } from '../../services/event-invitation.service';

@Component({
  selector: 'app-event-invite-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatAutocompleteModule,
    MatChipsModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './event-invite-dialog.component.html',
  styleUrls: ['./event-invite-dialog.component.css'],
})
export class EventInviteDialogComponent {
  searchCtrl = this.fb.control('');
  messageCtrl = this.fb.control('');
  results = signal<UserSearchResult[]>([]);
  selected = signal<UserSearchResult[]>([]);
  searching = signal(false);
  saving = signal(false);
  error = signal('');

  private search$ = new Subject<string>();

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EventInviteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { event: Event },
    private userSearch: UserSearchService,
    private invitations: EventInvitationService,
  ) {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((q) => {
          if (!q.trim()) return of(null);
          this.searching.set(true);
          return this.userSearch.search(q);
        }),
      )
      .subscribe((resp) => {
        this.searching.set(false);
        if (resp) this.results.set(resp.data);
      });

    this.searchCtrl.valueChanges.subscribe((v) => this.search$.next(v ?? ''));
  }

  add(user: UserSearchResult): void {
    if (!this.selected().find((u) => u.id === user.id)) {
      this.selected.set([...this.selected(), user]);
    }
    this.searchCtrl.setValue('');
    this.results.set([]);
  }

  remove(user: UserSearchResult): void {
    this.selected.set(this.selected().filter((u) => u.id !== user.id));
  }

  submit(): void {
    if (this.selected().length === 0) {
      this.error.set('Selecciona al menos un usuario.');
      return;
    }
    this.saving.set(true);
    this.invitations
      .invite(this.data.event.id, {
        invitee_ids: this.selected().map((u) => u.id),
        message: this.messageCtrl.value || null,
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.saving.set(false);
          this.error.set(err?.error?.message ?? 'Error al invitar.');
        },
      });
  }

  close(): void {
    this.dialogRef.close(false);
  }
}
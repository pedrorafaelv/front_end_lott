import { Component, Inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { debounceTime, distinctUntilChanged, Subject, switchMap, of } from 'rxjs';

import { Event } from '../../models/event.model';
import { Raffle } from '../../models/raffle.model';
import { EventService } from '../../services/event.service';

@Component({
  selector: 'app-raffle-link-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './raffle-link-dialog.component.html',
  styleUrls: ['./raffle-link-dialog.component.css'],
})
export class RaffleLinkDialogComponent {
  searchCtrl = new FormControl('');
  raffles = signal<Raffle[]>([]);
  loading = signal(false);
  linking = signal<number | null>(null);
  error = signal('');

  private search$ = new Subject<string>();

  constructor(
    private dialogRef: MatDialogRef<RaffleLinkDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { event: Event },
    private eventService: EventService,
  ) {
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((q) => {
          this.loading.set(true);
          return this.eventService.eligibleRafflesForEvent(this.data.event.id, q);
        }),
      )
      .subscribe({
        next: (resp) => {
          this.raffles.set(resp.data);
          this.loading.set(false);
        },
        error: (err) => {
          this.error.set(err?.error?.message ?? 'Error al cargar sorteos.');
          this.loading.set(false);
        },
      });

    this.searchCtrl.valueChanges.subscribe((v) => this.search$.next(v ?? ''));
    this.search$.next('');
  }

  link(raffle: Raffle): void {
    this.linking.set(raffle.id);
    this.eventService.linkRaffle(this.data.event.id, raffle.id).subscribe({
      next: () => {
        this.linking.set(null);
        this.dialogRef.close(true);
      },
      error: (err) => {
        this.linking.set(null);
        this.error.set(err?.error?.message ?? 'Error al vincular.');
      },
    });
  }

  close(): void {
    this.dialogRef.close(false);
  }
}
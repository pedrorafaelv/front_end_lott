import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatRadioModule } from '@angular/material/radio';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { EventService } from '../../services/event.service';
import { EventDetail } from '../../models/event.model';

@Component({
  selector: 'app-event-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatRadioModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './event-form.component.html',
  styleUrls: ['./event-form.component.css'],
})
export class EventFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private eventService = inject(EventService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEdit = false;
  eventId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';

  timezones: string[] =
    (Intl as any).supportedValuesOf?.('timeZone') ?? ['America/Caracas', 'UTC'];

  form = this.fb.group({
    name:        ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.maxLength(255)]],
    time_zone:   ['America/Caracas', Validators.required],
    start_date:  [null as Date | null, Validators.required],
    end_date:    [null as Date | null, Validators.required],
    privacy:     [0, Validators.required],
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.eventId = Number(id);
      this.loadEvent();
    }
  }

  private loadEvent(): void {
    this.loading = true;
    this.eventService.get(this.eventId!).subscribe({
      next: (e) => {
        this.form.patchValue({
          name: e.name,
          description: e.description ?? '',
          time_zone: e.time_zone,
          start_date: e.start_date ? new Date(e.start_date) : null,
          end_date: e.end_date ? new Date(e.end_date) : null,
          privacy: e.privacy,
        });
        // Deshabilitar TZ y start_date si hay raffles vinculados
        if ((e.raffles?.length ?? 0) > 0) {
          this.form.get('time_zone')!.disable();
          this.form.get('start_date')!.disable();
        }
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.errorMessage = '';

    const raw = this.form.getRawValue();
    const body = {
      name: raw.name!,
      description: raw.description || null,
      time_zone: raw.time_zone!,
      start_date: raw.start_date!.toISOString(),
      end_date: raw.end_date!.toISOString(),
      privacy: Number(raw.privacy) as 0 | 1,
    };

    const req$ = this.isEdit
      ? this.eventService.update(this.eventId!, {
          name: body.name,
          description: body.description,
          time_zone: body.time_zone,
          privacy: body.privacy,
        })
      : this.eventService.create(body);

    req$.subscribe({
      next: (e: EventDetail) => {
        this.saving = false;
        this.router.navigate(['/events', e.id]);
      },
      error: (err) => {
        this.saving = false;
        this.errorMessage =
          err?.error?.message ?? 'Ocurrió un error al guardar el evento.';
      },
    });
  }
}
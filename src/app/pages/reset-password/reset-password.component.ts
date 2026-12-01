import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import { auth } from '../../firebase.config'; // ⬅️ ajusta a tu archivo de config
import { environment } from '../../../environments/environment';


@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css']
})
export class ResetPasswordComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  submitted = false;
  validatingCode = true;

  errorMessage = '';
  successMessage = '';

  showPassword = false;
  showConfirm = false;

  private oobCode = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required]]
      },
      { validators: this.passwordsMatchValidator }
    );

    // Firebase envía el código en ?oobCode=...
    this.route.queryParams.subscribe(params => {
      this.oobCode = params['oobCode'] || '';

      if (!this.oobCode) {
        this.validatingCode = false;
        this.errorMessage =
          'El enlace de recuperación no es válido o ha expirado. Solicita uno nuevo.';
        return;
      }

      // Verifica que el código sea válido antes de mostrar el formulario
      verifyPasswordResetCode(auth, this.oobCode)
        .then(() => {
          this.validatingCode = false;
        })
        .catch(() => {
          this.validatingCode = false;
          this.errorMessage =
            'El enlace de recuperación no es válido o ha expirado. Solicita uno nuevo.';
        });
    });
  }

  // Validador: password === confirmPassword
  private passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
    const pass = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return pass && confirm && pass !== confirm ? { mismatch: true } : null;
  }

  get passwordCtrl() {
    return this.form.get('password')!;
  }

  get confirmCtrl() {
    return this.form.get('confirmPassword')!;
  }

  get passwordNoValido(): boolean {
    return this.passwordCtrl.invalid && (this.passwordCtrl.touched || this.submitted);
  }

  get confirmNoValido(): boolean {
    return this.confirmCtrl.invalid && (this.confirmCtrl.touched || this.submitted);
  }

  get mismatch(): boolean {
    return (
      this.form.hasError('mismatch') &&
      (this.confirmCtrl.touched || this.submitted)
    );
  }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';
    this.successMessage = '';

    if (this.form.invalid || !this.oobCode) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;

    confirmPasswordReset(auth, this.oobCode, this.passwordCtrl.value)
      .then(() => {
        this.loading = false;
        this.successMessage =
          'Tu contraseña se actualizó correctamente. Redirigiendo al inicio de sesión...';
        // Redirige al login después de 2.5s
        setTimeout(() => this.router.navigate(['/login']), 2500);
      })
      .catch((err) => {
        this.loading = false;
        // Mapeo básico de errores de Firebase
        switch (err?.code) {
          case 'auth/expired-action-code':
            this.errorMessage = 'El enlace ha expirado. Solicita uno nuevo.';
            break;
          case 'auth/invalid-action-code':
            this.errorMessage = 'El enlace no es válido. Solicita uno nuevo.';
            break;
          case 'auth/weak-password':
            this.errorMessage = 'La contraseña es demasiado débil.';
            break;
          default:
            this.errorMessage =
              'No se pudo actualizar la contraseña. Intenta nuevamente.';
        }
      });
  }
}
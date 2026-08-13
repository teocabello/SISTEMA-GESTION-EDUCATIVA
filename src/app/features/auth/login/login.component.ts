import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password_hash: ['', [Validators.required, Validators.minLength(4)]]
    });
  }

  // Getter práctico para acceder a los campos en la vista HTML
  get f() {
    return this.loginForm.controls;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: (res: any) => {
        this.isLoading = false;

        // 1. Guardar explícitamente Token y Rol para el AuthGuard
        if (res.token) {
          localStorage.setItem('token', res.token);
          localStorage.setItem('id_rol', res.usuario?.id_rol || '1');
        }

        // 2. Notificación de éxito con SweetAlert2
        Swal.fire({
          icon: 'success',
          title: '¡Bienvenido!',
          text: `Hola, ${res.usuario?.nombre || 'Usuario'} ${res.usuario?.apellido || ''}`,
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          // 3. Redirigir a la ruta correcta protegida por el Guard
          this.router.navigate(['/usuarios']);
        });
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Credenciales incorrectas o error en el servidor.';

        Swal.fire({
          icon: 'error',
          title: 'Error de autenticación',
          text: this.errorMessage,
          confirmButtonColor: '#0d6efd'
        });
      }
    });
  }
}
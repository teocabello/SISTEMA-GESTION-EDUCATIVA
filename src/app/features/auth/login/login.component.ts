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
        const userRol = Number(res.usuario?.id_rol || 1);

        Swal.fire({
          icon: 'success',
          title: '¡Bienvenido!',
          text: `Hola, ${res.usuario?.nombre || 'Docente'} ${res.usuario?.apellido || ''}`,
          timer: 1300,
          showConfirmButton: false
        }).then(() => {
          // 👈 Redirección inteligente según el Rol
          if (userRol === 1) {
            this.router.navigate(['/usuarios']); // Administrador
          } else if (userRol === 2) {
            this.router.navigate(['/docente/notas']); // Portal Docente
          } else {
            this.router.navigate(['/login']);
          }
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
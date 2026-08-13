import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const loginGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  // Si ya existe un token activo, redirigir al módulo principal
  if (token) {
    router.navigate(['/usuarios']);
    return false; // Bloquea la navegación a /login
  }

  // Si no está autenticado, permite entrar a la pantalla de login
  return true;
};
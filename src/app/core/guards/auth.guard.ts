import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  // Si existe el token, se le permite el acceso
  if (token) {
    return true;
  }

  // Si NO hay token, redirigir al login
  router.navigate(['/login']);
  return false;
};
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

export const loginGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  if (typeof window === 'undefined') return true;

  const token = localStorage.getItem('token') || localStorage.getItem('jwt_token');
  const rolId = Number(localStorage.getItem('id_rol')) || 1;

  if (token && token !== 'null' && token !== 'undefined') {
    if (rolId === 2) {
      router.navigate(['/docente/notas']);
    } else {
      router.navigate(['/usuarios']);
    }
    return false;
  }

  return true;
};
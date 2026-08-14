import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (typeof window === 'undefined') return true;

  const allowedRoles = (route.data['roles'] as Array<number>) || [];
  const user = authService.currentUser();
  
  // Extraer el rol del signal o del almacenamiento local
  const userRolId = user?.id_rol || Number(localStorage.getItem('id_rol')) || 0;

  if (allowedRoles.includes(userRolId)) {
    return true;
  }

  Swal.fire({
    icon: 'error',
    title: 'Acceso Denegado',
    text: 'No tienes los permisos necesarios para acceder a este módulo.'
  });

  router.navigate(['/dashboard']); // Redirigir a una página segura o de inicio
  return false;
};
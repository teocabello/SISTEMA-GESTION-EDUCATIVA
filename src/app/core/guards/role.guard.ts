import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Obtener roles permitidos desde la configuración de la ruta (route.data)
  const allowedRoles = route.data['roles'] as Array<number>;
  const user = authService.currentUser() as any;

  // Obtener id_rol desde el usuario guardado o decodificado
  const userRolId = user?.id_rol || Number(localStorage.getItem('id_rol'));

  if (user && allowedRoles.includes(userRolId)) {
    return true; // El rol está autorizado
  }

  // Si el rol no tiene permiso para ver esta vista
  Swal.fire({
    icon: 'error',
    title: 'Acceso Denegado',
    text: 'No tienes los permisos necesarios para acceder a este módulo.'
  });

  router.navigate(['/dashboard']);
  return false;
};
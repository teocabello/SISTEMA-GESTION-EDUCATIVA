import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('token');

  // Clone la petición e inyecta el encabezado Authorization si existe un token
  let authReq = req;
  if (token) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      // Manejo global si el token venció o el servidor rechaza por credenciales (401 o 403)
      if (error.status === 401 || error.status === 403) {
        localStorage.clear();
        
        Swal.fire({
          icon: 'warning',
          title: 'Sesión Expirada',
          text: 'Tu sesión ha caducado. Por favor, vuelve a ingresar.',
          confirmButtonText: 'Aceptar'
        });

        router.navigate(['/login']);
      }

      return throwError(() => error);
    })
  );
};
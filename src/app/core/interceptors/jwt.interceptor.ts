import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  // Verificación de entorno antes de acceder a localStorage
  const token = typeof window !== 'undefined' 
    ? (localStorage.getItem('token') || localStorage.getItem('jwt_token')) 
    : null;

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
      if (error.status === 401 || error.status === 403) {
        if (typeof window !== 'undefined') {
          localStorage.clear();
        }
        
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
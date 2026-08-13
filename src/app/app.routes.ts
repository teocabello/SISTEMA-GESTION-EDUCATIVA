import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { loginGuard } from './core/guards/login.guard'; // 👈 Importar LoginGuard

export const routes: Routes = [
  // 1. Ruta Pública de Login (Protegida por LoginGuard para usuarios ya autenticados)
  { 
    path: 'login', 
    loadComponent: () => 
      import('./features/auth/login/login.component')
        .then(m => m.LoginComponent)
        .catch(() => import('./features/users/user-list/user-list.component').then(m => m.UserListComponent)),
    canActivate: [loginGuard] // 👈 Previene acceso si ya hay token
  },

  // 2. Módulo de Usuarios (Protegido por AuthGuard y RoleGuard)
  {
    path: 'usuarios',
    loadComponent: () => 
      import('./features/users/user-list/user-list.component').then(m => m.UserListComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: [1] } // Solo ADMINISTRADOR
  },

  // 3. Módulo de Cursos (Protegido por AuthGuard y RoleGuard)
  {
    path: 'cursos',
    loadComponent: () => 
      import('./modules/course/course-list/course-list').then(m => m.CourseList),
    canActivate: [authGuard, roleGuard],
    data: { roles: [1, 2] } // ADMIN y DOCENTE
  },

  // Redirecciones por defecto
  { path: '', redirectTo: 'usuarios', pathMatch: 'full' },
  { path: '**', redirectTo: 'usuarios' }
];
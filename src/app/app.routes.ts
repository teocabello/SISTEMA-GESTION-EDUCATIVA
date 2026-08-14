import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { loginGuard } from './core/guards/login.guard';

export const routes: Routes = [
  // 1. Login Público
  { 
    path: 'login', 
    loadComponent: () => 
      import('./features/auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [loginGuard]
  },

  // 2. Personal Docente y Administrativo (Solo Administrador)
  {
    path: 'usuarios',
    loadComponent: () => 
      import('./features/users/user-list/user-list.component').then(m => m.UserListComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: [1] }
  },

  // 3. Alumnos (Administrador)
  {
    path: 'alumnos',
    loadComponent: () => 
      import('./features/students/student-list/student-list.component').then(m => m.StudentListComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: [1] }
  },

  // 4. Cursos (Administrador)
  {
    path: 'cursos',
    loadComponent: () => 
      import('./modules/course/course-list/course-list').then(m => m.CourseList),
    canActivate: [authGuard, roleGuard],
    data: { roles: [1] }
  },

  // 5. Calificaciones General (Administrador)
  {
    path: 'notas',
    loadComponent: () => 
      import('./features/grades/grade-list/grade-list.component').then(m => m.GradeListComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: [1] }
  },

  // 6. Portal Exclusivo Docente
  {
    path: 'docente/notas',
    loadComponent: () => 
      import('./features/teacher/teacher-grades/grades.component').then(m => m.TeacherGradesComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: [2] }
  },

  // Redirecciones seguras
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
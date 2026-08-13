import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginRequest, AuthResponse } from '../models/auth.model';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // Cambiar esta URL por el endpoint real de tu API backend
  private readonly API_URL = 'http://localhost:3000/api/auth';
  private readonly TOKEN_KEY = 'jwt_token';
  private readonly USER_KEY = 'current_user';

  // Signal tipada explícitamente como Usuario | null
  currentUser = signal<Usuario | null>(this.getUserFromStorage());

  // Iniciar sesión y guardar credenciales
  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap((response) => {
        this.setToken(response.token);
        this.setUser(response.usuario);
      })
    );
  }

  // Cerrar sesión y limpiar almacenamiento
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  // Verificar si hay token almacenado
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Obtener el token guardado
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private setUser(user: Usuario): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    this.currentUser.set(user);
  }

  // Caster explicito para evitar que JSON.parse retorne 'unknown'
  private getUserFromStorage(): Usuario | null {
  const userJson = localStorage.getItem(this.USER_KEY);
  if (!userJson) return null;
  try {
    return JSON.parse(userJson) as Usuario;
  } catch {
    return null;
  }
}

  // Obtener el rol del usuario autenticado
  getUserRole(): string | null {
    const user = this.currentUser();
    if (!user) return null;
    
    if (user.rol?.nombre_rol) {
      return user.rol.nombre_rol;
    }

    switch (user.id_rol) {
      case 1: return 'ADMINISTRADOR';
      case 2: return 'DOCENTE';
      case 3: return 'ESTUDIANTE';
      default: return null;
    }
  }
}
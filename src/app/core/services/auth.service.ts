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

  private readonly API_URL = 'http://localhost:3000/api/auth';
  private readonly TOKEN_KEY = 'token';
  private readonly USER_KEY = 'current_user';

  currentUser = signal<Usuario | null>(this.getUserFromStorage());

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/login`, credentials).pipe(
      tap((response) => {
        this.setToken(response.token);
        this.setUser(response.usuario);
      })
    );
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.clear();
    }
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(this.TOKEN_KEY) || localStorage.getItem('jwt_token');
  }

  private setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.TOKEN_KEY, token);
      localStorage.setItem('jwt_token', token);
    }
  }

  private setUser(user: Usuario): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.USER_KEY, JSON.stringify(user));
      localStorage.setItem('id_rol', String(user.id_rol));
    }
    this.currentUser.set(user);
  }

  private getUserFromStorage(): Usuario | null {
    if (typeof window === 'undefined') return null;
    const userJson = localStorage.getItem(this.USER_KEY);
    if (!userJson) return null;
    try {
      return JSON.parse(userJson) as Usuario;
    } catch {
      return null;
    }
  }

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
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Usuario } from '../models/usuario.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/api/usuarios'; // Cambiar por tu URL de API real/mock

  // Obtener la lista general de usuarios
  getUsuarios(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.API_URL);
  }

  // Obtener un usuario especifico por ID
  getUsuarioById(id: number): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.API_URL}/${id}`);
  }

  // Registrar un nuevo Administrador o Docente
  createUsuario(usuarioData: Usuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.API_URL, usuarioData);
  }

  // Actualizar datos de un usuario
  updateUsuario(id: number, usuarioData: Partial<Usuario>): Observable<Usuario> {
    return this.http.put<Usuario>(`${this.API_URL}/${id}`, usuarioData);
  }

  // Desactivar o eliminar un usuario
  deleteUsuario(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_URL}/${id}`);
  }
}
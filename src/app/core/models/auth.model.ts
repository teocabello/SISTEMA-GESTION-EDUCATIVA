import { Usuario } from './usuario.model';

export interface LoginRequest {
  email: string;
  password_hash: string;
}

export interface AuthResponse {
  token: string;
  usuario: Usuario;
}
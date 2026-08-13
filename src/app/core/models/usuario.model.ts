import { Rol } from './rol.model';
import { Docente } from './docente.model';
import { Alumno } from './alumno.model';

export interface Usuario {
  id_usuario?: number;
  dni: string;
  nombre: string;
  apellido: string;
  email: string;
  password_hash?: string;
  estado: number; // 1 = Activo, 0 = Inactivo (TINYINT)
  fecha_creacion?: string;
  id_rol: number;

  // Propiedades opcionales para objetos anidados
  rol?: Rol;
  docente?: Docente;
  alumno?: Alumno;
}
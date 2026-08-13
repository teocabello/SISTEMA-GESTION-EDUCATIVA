export interface Rol {
  id_rol: number;
  nombre_rol: 'ADMINISTRADOR' | 'DOCENTE' | 'ESTUDIANTE';
  descripcion?: string;
}
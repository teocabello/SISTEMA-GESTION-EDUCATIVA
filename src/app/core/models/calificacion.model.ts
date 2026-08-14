export interface Calificacion {
  id_nota?: number;
  id_usuario: number; // ID del Alumno
  id_curso: number;
  nota_parcial: number;
  nota_final: number;
  promedio?: number;
  observacion?: string;
  nombre_alumno?: string;
  apellido_alumno?: string;
  dni?: string;
  nombre_curso?: string;
  codigo_curso?: string;
}
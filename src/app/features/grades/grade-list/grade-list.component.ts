import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

import { GradeService } from '../../../core/services/grade.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { HasRoleDirective } from '../../../core/directives/has-role';
import { Calificacion } from '../../../core/models/calificacion.model';
import { Usuario } from '../../../core/models/usuario.model';

interface CursoOption {
  id_curso?: number;
  codigo_curso: string;
  nombre_curso: string;
  creditos?: number;
}

@Component({
  selector: 'app-grade-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, HasRoleDirective],
  templateUrl: './grade-list.component.html',
  styleUrls: ['./grade-list.component.scss']
})
export class GradeListComponent implements OnInit {
  private gradeService = inject(GradeService);
  private userService = inject(UserService);
  public authService = inject(AuthService);
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  notas: Calificacion[] = [];
  filteredNotas: Calificacion[] = [];
  alumnos: Usuario[] = [];
  cursos: CursoOption[] = [];

  isLoading = false;
  isEditing = false;
  selectedNotaId: number | null = null;
  gradeForm: FormGroup;

  // Estadísticas rápidas
  totalAlumnos = 0;
  totalAprobados = 0;
  totalDesaprobados = 0;
  promedioGeneral = 0;

  constructor() {
    this.gradeForm = this.fb.group({
      id_usuario: ['', [Validators.required]],
      id_curso: ['', [Validators.required]],
      nota_parcial: [0, [Validators.required, Validators.min(0), Validators.max(20)]],
      nota_final: [0, [Validators.required, Validators.min(0), Validators.max(20)]],
      observacion: ['']
    });
  }

  get currentUser(): Usuario | null {
    return (this.authService.currentUser() as Usuario) || null;
  }

  ngOnInit(): void {
    this.loadInitialData();
  }

  loadInitialData(): void {
    this.isLoading = true;
    this.gradeService.getNotas().subscribe({
      next: (data) => {
        this.notas = data && data.length > 0 ? data : this.getMockNotas();
        this.filteredNotas = [...this.notas];
        this.calculateMetrics();
        this.isLoading = false;
      },
      error: () => {
        // Carga datos mock de respaldo si el backend aún no tiene la tabla poblada
        this.notas = this.getMockNotas();
        this.filteredNotas = [...this.notas];
        this.calculateMetrics();
        this.isLoading = false;
      }
    });

    // Cargar Alumnos para el selector
    this.userService.getUsuarios().subscribe({
      next: (data) => {
        this.alumnos = data.filter(u => u.id_rol !== 1); // Excluir administradores
      },
      error: () => {
        this.alumnos = [
          { id_usuario: 3, dni: '74125896', nombre: 'Carlos', apellido: 'Mendoza', email: 'cmendoza@institucion.edu.pe', estado: 1, id_rol: 3 },
          { id_usuario: 4, dni: '75315984', nombre: 'Lucía', apellido: 'Paredes', email: 'lparedes@institucion.edu.pe', estado: 1, id_rol: 3 }
        ];
      }
    });

    // Cargar Cursos para el selector
    this.http.get<CursoOption[]>('http://localhost:3000/api/cursos').subscribe({
      next: (data) => {
        this.cursos = data;
      },
      error: () => {
        this.cursos = [
          { id_curso: 1, codigo_curso: 'RED-101', nombre_curso: 'Fundamentos de Redes' },
          { id_curso: 2, codigo_curso: 'DEV-201', nombre_curso: 'Desarrollo Web Full Stack' }
        ];
      }
    });
  }

  getMockNotas(): Calificacion[] {
    return [
      {
        id_nota: 1,
        id_usuario: 3,
        dni: '74125896',
        nombre_alumno: 'Carlos',
        apellido_alumno: 'Mendoza',
        id_curso: 1,
        codigo_curso: 'RED-101',
        nombre_curso: 'Fundamentos de Redes',
        nota_parcial: 16.0,
        nota_final: 18.0,
        promedio: 17.0,
        observacion: 'Excelente rendimiento'
      },
      {
        id_nota: 2,
        id_usuario: 4,
        dni: '75315984',
        nombre_alumno: 'Lucía',
        apellido_alumno: 'Paredes',
        id_curso: 2,
        codigo_curso: 'DEV-201',
        nombre_curso: 'Desarrollo Web Full Stack',
        nota_parcial: 14.5,
        nota_final: 15.5,
        promedio: 15.0,
        observacion: 'Buen trabajo en equipo'
      },
      {
        id_nota: 3,
        id_usuario: 5,
        dni: '78945612',
        nombre_alumno: 'Mateo',
        apellido_alumno: 'Quispe',
        id_curso: 1,
        codigo_curso: 'RED-101',
        nombre_curso: 'Fundamentos de Redes',
        nota_parcial: 8.0,
        nota_final: 10.0,
        promedio: 9.0,
        observacion: 'Requiere nivelación'
      }
    ];
  }

  calculateMetrics(): void {
    this.totalAlumnos = this.notas.length;
    this.totalAprobados = this.notas.filter(n => (n.promedio ?? 0) >= 11).length;
    this.totalDesaprobados = this.notas.filter(n => (n.promedio ?? 0) < 11).length;
    
    if (this.totalAlumnos > 0) {
      const sum = this.notas.reduce((acc, curr) => acc + Number(curr.promedio || 0), 0);
      this.promedioGeneral = Number((sum / this.totalAlumnos).toFixed(2));
    } else {
      this.promedioGeneral = 0;
    }
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.selectedNotaId = null;
    this.gradeForm.reset({ nota_parcial: 0, nota_final: 0 });
    this.gradeForm.get('id_usuario')?.enable();
    this.gradeForm.get('id_curso')?.enable();
  }

  openEditModal(n: Calificacion): void {
    this.isEditing = true;
    this.selectedNotaId = n.id_nota || null;
    this.gradeForm.patchValue({
      id_usuario: n.id_usuario,
      id_curso: n.id_curso,
      nota_parcial: n.nota_parcial,
      nota_final: n.nota_final,
      observacion: n.observacion || ''
    });
    this.gradeForm.get('id_usuario')?.disable();
    this.gradeForm.get('id_curso')?.disable();
  }

  saveNota(): void {
    if (this.gradeForm.invalid) {
      this.gradeForm.markAllAsTouched();
      Swal.fire('Atención', 'Verifica que las notas estén entre 0 y 20.', 'warning');
      return;
    }

    const rawData = this.gradeForm.getRawValue();
    const p1 = Number(rawData.nota_parcial);
    const p2 = Number(rawData.nota_final);
    const prom = Number(((p1 + p2) / 2).toFixed(2));

    if (this.isEditing && this.selectedNotaId) {
      this.gradeService.updateNota(this.selectedNotaId, {
        nota_parcial: p1,
        nota_final: p2,
        observacion: rawData.observacion
      }).subscribe({
        next: () => {
          Swal.fire('¡Actualizado!', 'Calificación modificada exitosamente.', 'success');
          this.loadInitialData();
        },
        error: () => {
          // Actualizar en modo local
          const index = this.notas.findIndex(n => n.id_nota === this.selectedNotaId);
          if (index !== -1) {
            this.notas[index].nota_parcial = p1;
            this.notas[index].nota_final = p2;
            this.notas[index].promedio = prom;
            this.notas[index].observacion = rawData.observacion;
            this.filteredNotas = [...this.notas];
            this.calculateMetrics();
          }
          Swal.fire('¡Actualizado!', 'Calificación actualizada en modo local.', 'info');
        }
      });
    } else {
      const selectedStudent = this.alumnos.find(a => a.id_usuario === Number(rawData.id_usuario));
      const selectedCourse = this.cursos.find(c => c.id_curso === Number(rawData.id_curso));

      const newGrade: Calificacion = {
        id_usuario: Number(rawData.id_usuario),
        id_curso: Number(rawData.id_curso),
        dni: selectedStudent?.dni || '70000000',
        nombre_alumno: selectedStudent?.nombre || 'Alumno',
        apellido_alumno: selectedStudent?.apellido || 'Nuevo',
        codigo_curso: selectedCourse?.codigo_curso || 'CURSO',
        nombre_curso: selectedCourse?.nombre_curso || 'General',
        nota_parcial: p1,
        nota_final: p2,
        promedio: prom,
        observacion: rawData.observacion
      };

      this.gradeService.createNota(rawData).subscribe({
        next: () => {
          Swal.fire('¡Registrado!', 'Calificación guardada correctamente.', 'success');
          this.loadInitialData();
        },
        error: () => {
          this.notas.unshift({ ...newGrade, id_nota: Date.now() });
          this.filteredNotas = [...this.notas];
          this.calculateMetrics();
          Swal.fire('¡Registrado!', 'Calificación agregada en modo local.', 'info');
        }
      });
    }
  }

  deleteNota(id_nota?: number): void {
    if (!id_nota) return;

    Swal.fire({
      title: '¿Eliminar calificación?',
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.gradeService.deleteNota(id_nota).subscribe({
          next: () => {
            Swal.fire('Eliminado', 'La calificación fue eliminada.', 'success');
            this.loadInitialData();
          },
          error: () => {
            this.notas = this.notas.filter(n => n.id_nota !== id_nota);
            this.filteredNotas = [...this.notas];
            this.calculateMetrics();
            Swal.fire('Eliminado', 'Calificación eliminada localmente.', 'success');
          }
        });
      }
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredNotas = this.notas.filter(n =>
      (n.nombre_alumno || '').toLowerCase().includes(value) ||
      (n.apellido_alumno || '').toLowerCase().includes(value) ||
      (n.dni || '').includes(value) ||
      (n.nombre_curso || '').toLowerCase().includes(value) ||
      (n.codigo_curso || '').toLowerCase().includes(value)
    );
  }

  logout(): void {
    this.authService.logout();
  }
}
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import Swal from 'sweetalert2';

import { GradeService } from '../../../core/services/grade.service';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { HttpClient } from '@angular/common/http';
import { Calificacion } from '../../../core/models/calificacion.model';
import { Usuario } from '../../../core/models/usuario.model';

interface CursoOption {
  id_curso: number;
  codigo_curso: string;
  nombre_curso: string;
}

@Component({
  selector: 'app-teacher-grades',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './teacher-grades.component.html',
  styleUrls: ['./teacher-grades.component.scss']
})
export class TeacherGradesComponent implements OnInit {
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

  // Métricas del Docente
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
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.gradeService.getNotas().subscribe({
      next: (data) => {
        this.notas = data;
        this.filteredNotas = [...this.notas];
        this.calculateMetrics();
        this.isLoading = false;
      },
      error: () => {
        // Datos mock de respaldo
        this.notas = [
          { id_nota: 1, id_usuario: 3, dni: '74125896', nombre_alumno: 'Carlos', apellido_alumno: 'Mendoza', id_curso: 1, codigo_curso: 'RED-101', nombre_curso: 'Fundamentos de Redes', nota_parcial: 16, nota_final: 17, promedio: 16.5, observacion: 'Buen rendimiento' },
          { id_nota: 2, id_usuario: 4, dni: '75315984', nombre_alumno: 'Lucía', apellido_alumno: 'Paredes', id_curso: 1, codigo_curso: 'RED-101', nombre_curso: 'Fundamentos de Redes', nota_parcial: 14, nota_final: 15, promedio: 14.5, observacion: 'Entrega puntual' }
        ];
        this.filteredNotas = [...this.notas];
        this.calculateMetrics();
        this.isLoading = false;
      }
    });

    // Cargar Alumnos
    this.userService.getUsuarios().subscribe({
      next: (users) => {
        this.alumnos = users.filter(u => u.id_rol === 3);
      },
      error: () => {
        this.alumnos = [
          { id_usuario: 3, dni: '74125896', nombre: 'Carlos', apellido: 'Mendoza', email: 'cmendoza@edu.pe', estado: 1, id_rol: 3 },
          { id_usuario: 4, dni: '75315984', nombre: 'Lucía', apellido: 'Paredes', email: 'lparedes@edu.pe', estado: 1, id_rol: 3 }
        ];
      }
    });

    // Cargar Cursos
    this.http.get<CursoOption[]>('http://localhost:3000/api/cursos').subscribe({
      next: (cursos) => (this.cursos = cursos),
      error: () => {
        this.cursos = [
          { id_curso: 1, codigo_curso: 'RED-101', nombre_curso: 'Fundamentos de Redes' },
          { id_curso: 2, codigo_curso: 'DEV-201', nombre_curso: 'Desarrollo Web' }
        ];
      }
    });
  }

  calculateMetrics(): void {
    this.totalAlumnos = this.notas.length;
    this.totalAprobados = this.notas.filter(n => (n.promedio || 0) >= 11).length;
    this.totalDesaprobados = this.notas.filter(n => (n.promedio || 0) < 11).length;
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
      Swal.fire('Atención', 'Ingresa notas válidas de 0 a 20.', 'warning');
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
          Swal.fire('¡Actualizado!', 'Nota actualizada correctamente.', 'success');
          this.loadData();
        },
        error: () => {
          const idx = this.notas.findIndex(n => n.id_nota === this.selectedNotaId);
          if (idx !== -1) {
            this.notas[idx].nota_parcial = p1;
            this.notas[idx].nota_final = p2;
            this.notas[idx].promedio = prom;
            this.notas[idx].observacion = rawData.observacion;
            this.filteredNotas = [...this.notas];
            this.calculateMetrics();
          }
          Swal.fire('¡Actualizado!', 'Nota guardada en modo local.', 'info');
        }
      });
    } else {
      const student = this.alumnos.find(a => a.id_usuario === Number(rawData.id_usuario));
      const course = this.cursos.find(c => c.id_curso === Number(rawData.id_curso));

      const newNota: Calificacion = {
        id_usuario: Number(rawData.id_usuario),
        id_curso: Number(rawData.id_curso),
        dni: student?.dni || '00000000',
        nombre_alumno: student?.nombre || 'Alumno',
        apellido_alumno: student?.apellido || '',
        codigo_curso: course?.codigo_curso || 'CURSO',
        nombre_curso: course?.nombre_curso || 'Asignatura',
        nota_parcial: p1,
        nota_final: p2,
        promedio: prom,
        observacion: rawData.observacion
      };

      this.gradeService.createNota(rawData).subscribe({
        next: () => {
          Swal.fire('¡Registrado!', 'Nota guardada en el sistema.', 'success');
          this.loadData();
        },
        error: () => {
          this.notas.unshift({ ...newNota, id_nota: Date.now() });
          this.filteredNotas = [...this.notas];
          this.calculateMetrics();
          Swal.fire('¡Registrado!', 'Nota registrada en modo local.', 'info');
        }
      });
    }
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredNotas = this.notas.filter(n =>
      (n.nombre_alumno || '').toLowerCase().includes(value) ||
      (n.apellido_alumno || '').toLowerCase().includes(value) ||
      (n.dni || '').includes(value) ||
      (n.nombre_curso || '').toLowerCase().includes(value)
    );
  }

  logout(): void {
    this.authService.logout();
  }
}
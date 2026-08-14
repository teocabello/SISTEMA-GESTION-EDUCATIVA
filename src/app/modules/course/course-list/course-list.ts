import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router'; // 👈 Necesario para los routerLinks del Navbar
import Swal from 'sweetalert2';

import { EstadoPipe } from '../../../core/pipes/estado-pipe';
import { HasRoleDirective } from '../../../core/directives/has-role';
import { AuthService } from '../../../core/services/auth.service';
import { Usuario } from '../../../core/models/usuario.model';

export interface Curso {
  id_curso?: number;
  codigo_curso: string;
  nombre_curso: string;
  descripcion: string;
  creditos: number;
  estado?: number;
}

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, EstadoPipe, HasRoleDirective],
  templateUrl: './course-list.html',
  styleUrl: './course-list.scss',
})
export class CourseList implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);
  public authService = inject(AuthService);

  private apiUrl = 'http://localhost:3000/api/cursos';

  cursos: Curso[] = [];
  filteredCursos: Curso[] = [];
  isLoading = false;
  courseForm: FormGroup;
  isEditing = false;
  selectedCourseId: number | null = null;

  constructor() {
    this.courseForm = this.fb.group({
      codigo_curso: ['', [Validators.required, Validators.pattern('^[A-Z0-9-]{3,10}$')]],
      nombre_curso: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: [''],
      creditos: [3, [Validators.required, Validators.min(1), Validators.max(10)]],
      estado: [1]
    });
  }

  get currentUser(): Usuario | null {
    return (this.authService.currentUser() as Usuario) || null;
  }

  ngOnInit(): void {
    this.loadCursos();
  }

  loadCursos(): void {
    this.isLoading = true;
    this.http.get<Curso[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.cursos = data.map(c => ({ ...c, estado: c.estado ?? 1 }));
        this.filteredCursos = [...this.cursos];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        // Mock de respaldo
        this.cursos = [
          { id_curso: 1, codigo_curso: 'RED-101', nombre_curso: 'Fundamentos de Redes', descripcion: 'Modelos OSI y TCP/IP', creditos: 4, estado: 1 },
          { id_curso: 2, codigo_curso: 'DEV-201', nombre_curso: 'Desarrollo Web Full Stack', descripcion: 'Node.js y Angular', creditos: 5, estado: 1 }
        ];
        this.filteredCursos = [...this.cursos];
      }
    });
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.selectedCourseId = null;
    this.courseForm.reset({ creditos: 3, estado: 1 });
  }

  openEditModal(curso: Curso): void {
    this.isEditing = true;
    this.selectedCourseId = curso.id_curso || null;
    this.courseForm.patchValue({
      codigo_curso: curso.codigo_curso,
      nombre_curso: curso.nombre_curso,
      descripcion: curso.descripcion,
      creditos: curso.creditos,
      estado: curso.estado ?? 1
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    this.filteredCursos = this.cursos.filter(
      (c) =>
        c.nombre_curso.toLowerCase().includes(value) ||
        c.codigo_curso.toLowerCase().includes(value)
    );
  }

  saveCurso(): void {
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      Swal.fire('Atención', 'Por favor, completa los campos requeridos correctamente.', 'warning');
      return;
    }

    const formData = this.courseForm.value;

    if (this.isEditing && this.selectedCourseId) {
      this.http.put(`${this.apiUrl}/${this.selectedCourseId}`, formData).subscribe({
        next: () => {
          Swal.fire('¡Actualizado!', 'Curso modificado correctamente.', 'success');
          this.loadCursos();
        },
        error: () => {
          const idx = this.cursos.findIndex(c => c.id_curso === this.selectedCourseId);
          if (idx !== -1) this.cursos[idx] = { ...formData, id_curso: this.selectedCourseId };
          this.filteredCursos = [...this.cursos];
          Swal.fire('¡Actualizado!', 'Curso modificado en modo local.', 'info');
        }
      });
    } else {
      this.http.post(this.apiUrl, formData).subscribe({
        next: () => {
          Swal.fire('¡Éxito!', 'Curso registrado correctamente.', 'success');
          this.loadCursos();
        },
        error: () => {
          this.cursos.push({ ...formData, id_curso: Date.now() });
          this.filteredCursos = [...this.cursos];
          Swal.fire('¡Registrado!', 'Curso agregado en modo local.', 'info');
        }
      });
    }
  }

  deleteCurso(id_curso?: number): void {
    if (!id_curso) return;

    Swal.fire({
      title: '¿Eliminar curso?',
      text: 'Esta acción no se puede deshacer.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`${this.apiUrl}/${id_curso}`).subscribe({
          next: () => {
            Swal.fire('Eliminado', 'El curso ha sido eliminado.', 'success');
            this.loadCursos();
          },
          error: () => {
            this.cursos = this.cursos.filter(c => c.id_curso !== id_curso);
            this.filteredCursos = [...this.cursos];
            Swal.fire('Eliminado', 'Curso eliminado localmente.', 'success');
          }
        });
      }
    });
  }

  logout(): void {
    this.authService.logout();
  }
}
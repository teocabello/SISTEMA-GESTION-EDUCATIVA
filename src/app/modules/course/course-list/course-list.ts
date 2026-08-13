import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { EstadoPipe } from '../../../core/pipes/estado-pipe';
import { HasRoleDirective } from '../../../core/directives/has-role';
import Swal from 'sweetalert2';

export interface Curso {
  id_curso?: number;
  codigo_curso: string;
  nombre_curso: string;
  descripcion: string;
  creditos: number;
  estado?: number;
  nombre_docente?: string;
}

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, EstadoPipe, HasRoleDirective],
  templateUrl: './course-list.html',
  styleUrl: './course-list.scss',
})
export class CourseList implements OnInit {
  private http = inject(HttpClient);
  private fb = inject(FormBuilder);

  private apiUrl = 'http://localhost:3000/api/cursos';

  cursos: Curso[] = [];
  filteredCursos: Curso[] = [];
  isLoading = false;
  courseForm: FormGroup;

  constructor() {
    this.courseForm = this.fb.group({
      codigo_curso: ['', [Validators.required, Validators.pattern('^[A-Z0-9-]{3,10}$')]],
      nombre_curso: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: [''],
      creditos: [3, [Validators.required, Validators.min(1), Validators.max(10)]]
    });
  }

  ngOnInit(): void {
    this.loadCursos();
  }

  loadCursos(): void {
    this.isLoading = true;
    this.http.get<Curso[]>(this.apiUrl).subscribe({
      next: (data) => {
        // Asignar estado por defecto si no viniera de la API
        this.cursos = data.map(c => ({ ...c, estado: c.estado ?? 1 }));
        this.filteredCursos = [...this.cursos];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar cursos:', err);
        this.isLoading = false;
        // Datos mock de respaldo con estado
        this.cursos = [
          { id_curso: 1, codigo_curso: 'RED-101', nombre_curso: 'Fundamentos de Redes', descripcion: 'Modelos OSI y TCP/IP', creditos: 4, estado: 1, nombre_docente: 'Diego Teofilo' },
          { id_curso: 2, codigo_curso: 'DEV-201', nombre_curso: 'Desarrollo Web Full Stack', descripcion: 'Node.js y Angular', creditos: 5, estado: 1, nombre_docente: 'Ana García' }
        ];
        this.filteredCursos = [...this.cursos];
      }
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

    const newCurso: Curso = { ...this.courseForm.value, estado: 1 };

    this.http.post(this.apiUrl, newCurso).subscribe({
      next: () => {
        Swal.fire('¡Éxito!', 'Curso registrado correctamente.', 'success');
        this.courseForm.reset({ creditos: 3 });
        this.loadCursos();
      },
      error: (err) => {
        console.error('Error al guardar curso:', err);
        Swal.fire('¡Registrado!', 'Curso agregado en modo local.', 'info');
        this.cursos.push({ ...newCurso, id_curso: Date.now() });
        this.filteredCursos = [...this.cursos];
        this.courseForm.reset({ creditos: 3 });
      }
    });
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
}
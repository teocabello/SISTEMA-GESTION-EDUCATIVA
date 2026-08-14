import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import Swal from 'sweetalert2';

import { EstadoPipe } from '../../../core/pipes/estado-pipe';
import { HasRoleDirective } from '../../../core/directives/has-role';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Usuario } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, EstadoPipe, HasRoleDirective],
  templateUrl: './student-list.component.html',
  styleUrls: ['./student-list.component.scss']
})
export class StudentListComponent implements OnInit {
  private userService = inject(UserService);
  public authService = inject(AuthService);
  private fb = inject(FormBuilder);

  alumnos: Usuario[] = [];
  filteredAlumnos: Usuario[] = [];
  isLoading = false;
  searchTerm = '';

  studentForm: FormGroup;
  isEditing = false;
  selectedStudentId: number | null = null;

  constructor() {
    this.studentForm = this.fb.group({
      dni: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password_hash: [''],
      id_rol: [3], // Siempre Rol 3 = ESTUDIANTE
      estado: [1],
      dni_apoderado: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      telefono_alumno: ['', [Validators.required, Validators.pattern('^[0-9]{9}$')]],
      fecha_nacimiento: ['', [Validators.required]]
    });
  }

  get currentUser(): Usuario | null {
    return (this.authService.currentUser() as Usuario) || null;
  }

  ngOnInit(): void {
    this.loadAlumnos();
  }

  loadAlumnos(): void {
    this.isLoading = true;
    this.userService.getUsuarios().subscribe({
      next: (data: Usuario[]) => {
        // Filtrar únicamente los que tienen rol 3 (Alumnos)
        this.alumnos = data.filter(u => u.id_rol === 3);
        this.filteredAlumnos = [...this.alumnos];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  openCreateModal(): void {
    this.isEditing = false;
    this.selectedStudentId = null;
    this.studentForm.reset({ id_rol: 3, estado: 1 });
    this.studentForm.get('password_hash')?.setValidators([Validators.required, Validators.minLength(4)]);
    this.studentForm.get('password_hash')?.updateValueAndValidity();
  }

  openEditModal(a: Usuario): void {
    this.isEditing = true;
    this.selectedStudentId = a.id_usuario || null;

    this.studentForm.get('password_hash')?.clearValidators();
    this.studentForm.get('password_hash')?.updateValueAndValidity();

    this.studentForm.patchValue({
      dni: a.dni,
      nombre: a.nombre,
      apellido: a.apellido,
      email: a.email,
      password_hash: '',
      id_rol: 3,
      estado: a.estado,
      dni_apoderado: a.alumno?.dni_apoderado || '',
      telefono_alumno: a.alumno?.telefono || '',
      fecha_nacimiento: a.alumno?.fecha_nacimiento ? a.alumno.fecha_nacimiento.substring(0, 10) : ''
    });
  }

  saveAlumno(): void {
    if (this.studentForm.invalid && !this.isEditing) {
      this.studentForm.markAllAsTouched();
      Swal.fire('Atención', 'Completa los datos del alumno y apoderado.', 'warning');
      return;
    }

    const formData = this.studentForm.value;

    const payload: any = {
      dni: formData.dni,
      nombre: formData.nombre,
      apellido: formData.apellido,
      email: formData.email,
      id_rol: 3,
      estado: formData.estado ?? 1,
      alumno: {
        dni_apoderado: formData.dni_apoderado,
        telefono: formData.telefono_alumno,
        fecha_nacimiento: formData.fecha_nacimiento
      }
    };

    if (formData.password_hash && formData.password_hash.trim() !== '') {
      payload.password_hash = formData.password_hash;
    }

    if (this.isEditing && this.selectedStudentId) {
      this.userService.updateUsuario(this.selectedStudentId, payload).subscribe({
        next: () => {
          Swal.fire('¡Actualizado!', 'Datos del alumno actualizados.', 'success');
          this.resetFormAndCloseModal();
          this.loadAlumnos();
        }
      });
    } else {
      this.userService.createUsuario(payload).subscribe({
        next: () => {
          Swal.fire('¡Éxito!', 'Alumno registrado exitosamente.', 'success');
          this.resetFormAndCloseModal();
          this.loadAlumnos();
        }
      });
    }
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    this.searchTerm = value;
    this.filteredAlumnos = this.alumnos.filter(
      (a) =>
        (a.nombre || '').toLowerCase().includes(value) ||
        (a.apellido || '').toLowerCase().includes(value) ||
        (a.dni || '').includes(value) ||
        (a.email || '').toLowerCase().includes(value)
    );
  }

  toggleEstado(usuario: Usuario): void {
    const nuevoEstado = usuario.estado === 1 ? 0 : 1;
    usuario.estado = nuevoEstado;
    Swal.fire('Actualizado', 'Estado del alumno actualizado.', 'success');
  }

  resetFormAndCloseModal(): void {
    this.studentForm.reset({ id_rol: 3, estado: 1 });
    this.isEditing = false;
    this.selectedStudentId = null;
    const modalElement = document.getElementById('modalRegistroAlumno');
    if (modalElement) {
      const modal = (window as any).bootstrap?.Modal?.getInstance(modalElement);
      modal?.hide();
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
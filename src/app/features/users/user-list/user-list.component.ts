import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import Swal, { SweetAlertResult } from 'sweetalert2';

import { EstadoPipe } from '../../../core/pipes/estado-pipe';
import { HasRoleDirective } from '../../../core/directives/has-role';
import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Usuario } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, EstadoPipe, HasRoleDirective],
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.scss']
})
export class UserListComponent implements OnInit {
  private userService = inject(UserService);
  public authService = inject(AuthService);
  private fb = inject(FormBuilder);

  usuarios: Usuario[] = [];
  filteredUsuarios: Usuario[] = [];
  isLoading = false;
  searchTerm = '';

  userForm: FormGroup;
  isDocenteRole = false;
  isEditingUser = false;
  selectedUserId: number | null = null;

  constructor() {
    this.userForm = this.fb.group({
      dni: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password_hash: [''],
      id_rol: [2, [Validators.required]], // 1 = ADMIN, 2 = DOCENTE
      estado: [1],
      especialidad: [''],
      grado_academico: [''],
      telefono: ['']
    });
  }

  get currentUser(): Usuario | null {
    return (this.authService.currentUser() as Usuario) || null;
  }

  ngOnInit(): void {
    this.loadUsuarios();
    this.setupRoleValidation();
  }

  loadUsuarios(): void {
    this.isLoading = true;
    this.userService.getUsuarios().subscribe({
      next: (data: Usuario[]) => {
        // Filtrar exclusivamente Administradores (1) y Docentes (2)
        this.usuarios = data.filter(u => u.id_rol === 1 || u.id_rol === 2);
        this.filteredUsuarios = [...this.usuarios];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  setupRoleValidation(): void {
    this.userForm.get('id_rol')?.valueChanges.subscribe((rolId: number | string) => {
      const isDocente = Number(rolId) === 2;
      this.isDocenteRole = isDocente;

      const especCtrl = this.userForm.get('especialidad');
      const gradoCtrl = this.userForm.get('grado_academico');
      const telCtrl = this.userForm.get('telefono');

      if (isDocente) {
        especCtrl?.setValidators([Validators.required]);
        gradoCtrl?.setValidators([Validators.required]);
        telCtrl?.setValidators([Validators.required, Validators.pattern('^[0-9]{9}$')]);
      } else {
        especCtrl?.clearValidators();
        gradoCtrl?.clearValidators();
        telCtrl?.clearValidators();
      }

      especCtrl?.updateValueAndValidity();
      gradoCtrl?.updateValueAndValidity();
      telCtrl?.updateValueAndValidity();
    });
  }

  openCreateUserModal(): void {
    this.isEditingUser = false;
    this.selectedUserId = null;
    this.userForm.reset({ id_rol: 2, estado: 1 });
    this.userForm.get('password_hash')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('password_hash')?.updateValueAndValidity();
    this.isDocenteRole = true;
  }

  openEditUserModal(u: Usuario): void {
    this.isEditingUser = true;
    this.selectedUserId = u.id_usuario || null;
    this.isDocenteRole = Number(u.id_rol) === 2;

    this.userForm.get('password_hash')?.clearValidators();
    this.userForm.get('password_hash')?.updateValueAndValidity();

    this.userForm.patchValue({
      dni: u.dni,
      nombre: u.nombre,
      apellido: u.apellido,
      email: u.email,
      password_hash: '',
      id_rol: u.id_rol,
      estado: u.estado,
      especialidad: u.docente?.especialidad || '',
      grado_academico: u.docente?.grado_academico || '',
      telefono: u.docente?.telefono || ''
    });
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    this.searchTerm = value;
    this.filteredUsuarios = this.usuarios.filter(
      (u) =>
        (u.nombre || '').toLowerCase().includes(value) ||
        (u.apellido || '').toLowerCase().includes(value) ||
        (u.dni || '').includes(value) ||
        (u.email || '').toLowerCase().includes(value)
    );
  }

  saveUsuario(): void {
    if (this.userForm.invalid && !this.isEditingUser) {
      this.userForm.markAllAsTouched();
      Swal.fire('Formulario incompleto', 'Verifica los datos obligatorios.', 'warning');
      return;
    }

    const formData = this.userForm.value;
    const rol = Number(formData.id_rol);

    const payload: any = {
      dni: formData.dni,
      nombre: formData.nombre,
      apellido: formData.apellido,
      email: formData.email,
      id_rol: rol,
      estado: formData.estado ?? 1
    };

    if (formData.password_hash && formData.password_hash.trim() !== '') {
      payload.password_hash = formData.password_hash;
    }

    if (rol === 2) {
      payload.docente = {
        especialidad: formData.especialidad,
        grado_academico: formData.grado_academico,
        telefono: formData.telefono
      };
    }

    if (this.isEditingUser && this.selectedUserId) {
      this.userService.updateUsuario(this.selectedUserId, payload).subscribe({
        next: () => {
          Swal.fire('¡Actualizado!', 'Personal actualizado exitosamente.', 'success');
          this.resetFormAndCloseModal();
          this.loadUsuarios();
        }
      });
    } else {
      this.userService.createUsuario(payload).subscribe({
        next: () => {
          Swal.fire('¡Éxito!', 'Registrado correctamente.', 'success');
          this.resetFormAndCloseModal();
          this.loadUsuarios();
        }
      });
    }
  }

  toggleEstado(usuario: Usuario): void {
    const nuevoEstado = usuario.estado === 1 ? 0 : 1;
    usuario.estado = nuevoEstado;
    Swal.fire('Actualizado', `Estado actualizado con éxito.`, 'success');
  }

  resetFormAndCloseModal(): void {
    this.userForm.reset({ id_rol: 2, estado: 1 });
    this.isDocenteRole = true;
    this.isEditingUser = false;
    this.selectedUserId = null;
    const modalElement = document.getElementById('modalRegistroUsuario');
    if (modalElement) {
      const modal = (window as any).bootstrap?.Modal?.getInstance(modalElement);
      modal?.hide();
    }
  }

  logout(): void {
    this.authService.logout();
  }
}
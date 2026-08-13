import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal, { SweetAlertResult } from 'sweetalert2';

import { UserService } from '../../../core/services/user.service';
import { AuthService } from '../../../core/services/auth.service';
import { Usuario } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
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

  // Formulario Reaccional
  userForm: FormGroup;
  isDocenteRole = false;

  constructor() {
    this.userForm = this.fb.group({
      dni: ['', [Validators.required, Validators.pattern('^[0-9]{8}$')]],
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      apellido: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password_hash: ['', [Validators.required, Validators.minLength(6)]],
      id_rol: [1, [Validators.required]], // 1 = ADMINISTRADOR, 2 = DOCENTE, 3 = ESTUDIANTE
      estado: [1],
      especialidad: [''],
      grado_academico: [''],
      telefono: ['']
    });
  }

  // Getter para el usuario autenticado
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
        this.usuarios = data;
        this.filteredUsuarios = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error al cargar usuarios desde la API:', err);
        this.isLoading = false;
        // Datos mock de respaldo en caso de desconexión momentánea
        this.usuarios = [
          {
            id_usuario: 1,
            dni: '72839410',
            nombre: 'Diego',
            apellido: 'Cabello',
            email: 'admin@institucion.edu.pe',
            id_rol: 1,
            estado: 1,
            rol: { id_rol: 1, nombre_rol: 'ADMINISTRADOR' }
          },
          {
            id_usuario: 2,
            dni: '45821903',
            nombre: 'Ana',
            apellido: 'García',
            email: 'agarcia@institucion.edu.pe',
            id_rol: 2,
            estado: 1,
            rol: { id_rol: 2, nombre_rol: 'DOCENTE' },
            docente: { id_usuario: 2, especialidad: 'Sistemas y Redes', grado_academico: 'Magíster', telefono: '987654321' }
          }
        ];
        this.filteredUsuarios = [...this.usuarios];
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

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    this.searchTerm = value;
    this.filteredUsuarios = this.usuarios.filter(
      (u) =>
        u.nombre.toLowerCase().includes(value) ||
        u.apellido.toLowerCase().includes(value) ||
        u.dni.includes(value) ||
        u.email.toLowerCase().includes(value)
    );
  }

  saveUsuario(): void {
    // Si la validación falla, marcar campos y alertar al usuario
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      Swal.fire({
        title: 'Formulario incompleto',
        text: 'Por favor, verifica que el DNI tenga 8 dígitos, el correo sea válido y los campos requeridos estén llenos.',
        icon: 'warning',
        confirmButtonText: 'Entendido'
      });
      return;
    }

    const formData = this.userForm.value;

    const newUsuario: Usuario = {
      dni: formData.dni,
      nombre: formData.nombre,
      apellido: formData.apellido,
      email: formData.email,
      password_hash: formData.password_hash,
      id_rol: Number(formData.id_rol),
      estado: 1
    };

    if (this.isDocenteRole) {
      newUsuario.docente = {
        id_usuario: 0,
        especialidad: formData.especialidad,
        grado_academico: formData.grado_academico,
        telefono: formData.telefono
      };
    }

    this.userService.createUsuario(newUsuario).subscribe({
      next: () => {
        Swal.fire('¡Éxito!', 'Usuario registrado correctamente en la base de datos.', 'success');
        this.resetFormAndCloseModal();
        this.loadUsuarios();
      },
      error: (error: unknown) => {
        console.error('Error al guardar usuario:', error);
        // Fallback local si el servidor no responde
        this.usuarios.push({ ...newUsuario, id_usuario: Date.now() });
        this.filteredUsuarios = [...this.usuarios];
        Swal.fire('¡Registrado!', 'El usuario se registró temporalmente en modo simulación.', 'info');
        this.resetFormAndCloseModal();
      }
    });
  }

  toggleEstado(usuario: Usuario): void {
    const nuevoEstado = usuario.estado === 1 ? 0 : 1;
    const accion = nuevoEstado === 1 ? 'activar' : 'desactivar';

    Swal.fire({
      title: `¿Deseas ${accion} al usuario?`,
      text: `${usuario.nombre} ${usuario.apellido}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, confirmar',
      cancelButtonText: 'Cancelar'
    }).then((result: SweetAlertResult) => {
      if (result.isConfirmed) {
        usuario.estado = nuevoEstado;
        Swal.fire('Actualizado', `Usuario ${accion}do con éxito.`, 'success');
      }
    });
  }

  resetFormAndCloseModal(): void {
    this.userForm.reset({ id_rol: 1, estado: 1 });
    this.isDocenteRole = false;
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
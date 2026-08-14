import { Directive, Input, TemplateRef, ViewContainerRef } from '@angular/core';

@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective {
  private isVisible = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef
  ) {}

  @Input() set appHasRole(allowedRoles: number[]) {
    // 1. Verificación de entorno seguro para SSR
    if (typeof window === 'undefined') {
      return;
    }

    // 2. Obtención segura de id_rol
    let userRolId = Number(localStorage.getItem('id_rol')) || 0;

    // Fallback: si no está en 'id_rol', buscarlo dentro de 'current_user'
    if (!userRolId) {
      try {
        const currentUser = JSON.parse(localStorage.getItem('current_user') || '{}');
        userRolId = Number(currentUser?.id_rol) || 0;
      } catch {
        userRolId = 0;
      }
    }

    // 3. Renderizar u ocultar el elemento según permisos
    if (allowedRoles.includes(userRolId) && !this.isVisible) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.isVisible = true;
    } else if (!allowedRoles.includes(userRolId) && this.isVisible) {
      this.viewContainer.clear();
      this.isVisible = false;
    }
  }
}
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
    // Obtenemos el id_rol del usuario almacenado en localStorage
    const userRolId = Number(localStorage.getItem('id_rol')) || 0;

    // Si el rol del usuario está permitido y la vista aún no está visible
    if (allowedRoles.includes(userRolId) && !this.isVisible) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.isVisible = true;
    } 
    // Si el rol no está permitido y la vista está visible, la removemos del DOM
    else if (!allowedRoles.includes(userRolId) && this.isVisible) {
      this.viewContainer.clear();
      this.isVisible = false;
    }
  }
}
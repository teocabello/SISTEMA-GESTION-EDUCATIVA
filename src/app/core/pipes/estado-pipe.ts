import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'estadoLabel',
  standalone: true
})
export class EstadoPipe implements PipeTransform {
  // Transforma el número de estado de MySQL (1 o 0) en un texto amigable
  transform(value: number | undefined): string {
    if (value === 1) {
      return 'Activo';
    } else if (value === 0) {
      return 'Inactivo';
    }
    return 'Desconocido';
  }
}
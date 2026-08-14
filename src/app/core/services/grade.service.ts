import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Calificacion } from '../models/calificacion.model';

@Injectable({
  providedIn: 'root'
})
export class GradeService {
  private http = inject(HttpClient);
  private readonly API_URL = 'http://localhost:3000/api/notas';

  getNotas(): Observable<Calificacion[]> {
    return this.http.get<Calificacion[]>(this.API_URL);
  }

  createNota(nota: Calificacion): Observable<any> {
    return this.http.post(this.API_URL, nota);
  }

  updateNota(id: number, nota: Partial<Calificacion>): Observable<any> {
    return this.http.put(`${this.API_URL}/${id}`, nota);
  }

  deleteNota(id: number): Observable<any> {
    return this.http.delete(`${this.API_URL}/${id}`);
  }
}
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Partido, PartidoRequest } from '../models/models';

import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class PartidoService {
  private api = inject(ApiService);

  listar(): Observable<Partido[]> {
    return this.api.get<Partido[]>('/partidos');
  }
  buscar(id: number): Observable<Partido> {
    return this.api.get<Partido>(`/partidos/${id}`);
  }
  cadastrar(dados: PartidoRequest): Observable<Partido> {
    return this.api.post<Partido>('/partidos', dados);
  }
  atualizar(id: number, dados: PartidoRequest): Observable<Partido> {
    return this.api.put<Partido>(`/partidos/${id}`, dados);
  }
  excluir(id: number): Observable<void> {
    return this.api.delete(`/partidos/${id}`);
  }
}

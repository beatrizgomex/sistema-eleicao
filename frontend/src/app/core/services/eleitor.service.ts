import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Eleitor, EleitorRequest, EleitorUpdateRequest } from '../models/models';

import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class EleitorService {
  private api = inject(ApiService);

  listar(): Observable<Eleitor[]> {
    return this.api.get<Eleitor[]>('/eleitores');
  }
  buscar(id: number): Observable<Eleitor> {
    return this.api.get<Eleitor>(`/eleitores/${id}`);
  }
  cadastrar(dados: EleitorRequest): Observable<Eleitor> {
    return this.api.post<Eleitor>('/eleitores', dados);
  }
  atualizar(id: number, dados: EleitorUpdateRequest): Observable<Eleitor> {
    return this.api.put<Eleitor>(`/eleitores/${id}`, dados);
  }
  excluir(id: number): Observable<void> {
    return this.api.delete(`/eleitores/${id}`);
  }
}

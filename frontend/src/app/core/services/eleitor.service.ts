import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Eleitor, EleitorRequest, EleitorUpdateRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class EleitorService {
  private api = inject(ApiService);

  listar() {
    return this.api.get<Eleitor[]>('/eleitores');
  }
  buscar(id: number) {
    return this.api.get<Eleitor>(`/eleitores/${id}`);
  }
  cadastrar(dados: EleitorRequest) {
    return this.api.post<Eleitor>('/eleitores', dados);
  }
  atualizar(id: number, dados: EleitorUpdateRequest) {
    return this.api.put<Eleitor>(`/eleitores/${id}`, dados);
  }
  excluir(id: number) {
    return this.api.delete(`/eleitores/${id}`);
  }
}

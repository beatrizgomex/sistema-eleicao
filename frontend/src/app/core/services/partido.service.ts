import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Partido, PartidoRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class PartidoService {
  private api = inject(ApiService);

  listar() {
    return this.api.get<Partido[]>('/partidos');
  }
  buscar(id: number) {
    return this.api.get<Partido>(`/partidos/${id}`);
  }
  cadastrar(dados: PartidoRequest) {
    return this.api.post<Partido>('/partidos', dados);
  }
  atualizar(id: number, dados: PartidoRequest) {
    return this.api.put<Partido>(`/partidos/${id}`, dados);
  }
  excluir(id: number) {
    return this.api.delete(`/partidos/${id}`);
  }
}

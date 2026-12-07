import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Eleicao } from '../models/models';
import { Turno } from '../enums';

export interface EleicaoRequest {
  data: string;
  turno: Turno;
  horaAbertura: string;
  horaEncerramento: string;
}

@Injectable({ providedIn: 'root' })
export class EleicaoService {
  private api = inject(ApiService);

  listar() {
    return this.api.get<Eleicao[]>('/eleicoes');
  }

  buscar(id: number) {
    return this.api.get<Eleicao>(`/eleicoes/${id}`);
  }

  cadastrar(dados: EleicaoRequest) {
    return this.api.post<Eleicao>('/eleicoes', dados);
  }

  atualizar(id: number, dados: EleicaoRequest) {
    return this.api.put<Eleicao>(`/eleicoes/${id}`, dados);
  }

  abrir(id: number) {
    return this.api.patch<Eleicao>(`/eleicoes/${id}/abrir`);
  }

  encerrar(id: number) {
    return this.api.patch<Eleicao>(`/eleicoes/${id}/encerrar`);
  }
}
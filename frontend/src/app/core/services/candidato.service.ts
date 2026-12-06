import { Injectable, inject } from '@angular/core';
import { ApiService } from './api.service';
import { Cargo } from '../enums';
import { Candidato, CandidatoRequest, CandidatoUpdateRequest, Eleicao } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CandidatoService {
  private api = inject(ApiService);

  listar() {
    return this.api.get<Candidato[]>('/candidatos');
  }

  /** Candidatos disponíveis para votação (Pessoa 4 reaproveita no fluxo do voto). */
  listarPorCargo(eleicaoId: number, cargo: Cargo) {
    return this.api.get<Candidato[]>('/candidatos', { eleicaoId, cargo });
  }

  buscar(id: number) {
    return this.api.get<Candidato>(`/candidatos/${id}`);
  }
  cadastrar(dados: CandidatoRequest) {
    return this.api.post<Candidato>('/candidatos', dados);
  }
  atualizar(id: number, dados: CandidatoUpdateRequest) {
    return this.api.put<Candidato>(`/candidatos/${id}`, dados);
  }
  excluir(id: number) {
    return this.api.delete(`/candidatos/${id}`);
  }

  /**
   * Só leitura, para o select de eleição do formulário de candidato.
   * O CRUD da eleição é da Pessoa 2 (EleicaoService); quando ele existir, troque por ele.
   */
  listarEleicoes() {
    return this.api.get<Eleicao[]>('/eleicoes');
  }
}

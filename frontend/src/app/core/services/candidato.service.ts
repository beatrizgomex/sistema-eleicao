import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Cargo } from '../enums';
import type { Candidato, CandidatoRequest, CandidatoUpdateRequest, Eleicao } from '../models/models';

import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class CandidatoService {
  private api = inject(ApiService);

  listar(): Observable<Candidato[]> {
    return this.api.get<Candidato[]>('/candidatos');
  }

  /** Candidatos disponíveis para votação (Pessoa 4 reaproveita no fluxo do voto). */
  listarPorCargo(eleicaoId: number, cargo: Cargo): Observable<Candidato[]> {
    return this.api.get<Candidato[]>('/candidatos', { eleicaoId, cargo });
  }

  buscar(id: number): Observable<Candidato> {
    return this.api.get<Candidato>(`/candidatos/${id}`);
  }
  cadastrar(dados: CandidatoRequest): Observable<Candidato> {
    return this.api.post<Candidato>('/candidatos', dados);
  }
  atualizar(id: number, dados: CandidatoUpdateRequest): Observable<Candidato> {
    return this.api.put<Candidato>(`/candidatos/${id}`, dados);
  }
  excluir(id: number): Observable<void> {
    return this.api.delete(`/candidatos/${id}`);
  }

  /**
   * Só leitura, para o select de eleição do formulário de candidato.
   * O CRUD da eleição é da Pessoa 2 (EleicaoService); quando ele existir, troque por ele.
   */
  listarEleicoes(): Observable<Eleicao[]> {
    return this.api.get<Eleicao[]>('/eleicoes');
  }
}

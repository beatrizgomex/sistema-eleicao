import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';

import type { Turno } from '../enums';
import { SituacaoEleicao } from '../enums';
import type { Eleicao } from '../models/models';

import { ApiService } from './api.service';

export interface EleicaoRequest {
  data: string;
  turno: Turno;
  horaAbertura: string;
  horaEncerramento: string;
}

@Injectable({ providedIn: 'root' })
export class EleicaoService {
  private api = inject(ApiService);

  listar(): Observable<Eleicao[]> {
    return this.api.get<Eleicao[]>('/eleicoes');
  }

  buscar(id: number): Observable<Eleicao> {
    return this.api.get<Eleicao>(`/eleicoes/${id}`);
  }

  cadastrar(dados: EleicaoRequest): Observable<Eleicao> {
    return this.api.post<Eleicao>('/eleicoes', dados);
  }

  atualizar(id: number, dados: EleicaoRequest): Observable<Eleicao> {
    return this.api.put<Eleicao>(`/eleicoes/${id}`, dados);
  }

  abrir(id: number): Observable<Eleicao> {
    return this.api.patch<Eleicao>(`/eleicoes/${id}/abrir`);
  }

  encerrar(id: number): Observable<Eleicao> {
    return this.api.patch<Eleicao>(`/eleicoes/${id}/encerrar`);
  }

  eleicaoAtual(): Observable<Eleicao | null> {
    return this.listar().pipe(
      map((eleicoes) => eleicoes.find((eleicao) => eleicao.situacao === SituacaoEleicao.ABERTA) ?? null),
    );
  }
}

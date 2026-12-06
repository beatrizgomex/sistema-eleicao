import type { HttpErrorResponse } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';

import { environment } from '../../../environments/environment';
import type { Cargo } from '../enums';
import { SituacaoEleicao } from '../enums';
import type { CargoNaCedula, Cedula, Comprovante, Eleicao, Escolha, Voto } from '../models/votacao';

@Injectable({ providedIn: 'root' })
export class VotoService {
  private http = inject(HttpClient);
  private api = environment.apiUrl;
  private escolhas = new Map<Cargo, Voto>();

  eleicaoId: number | null = null;
  comprovante: Comprovante | null = null;
  cargosVotados: string[] = [];

  eleicaoParaVotar(): Observable<Eleicao | null> {
    return this.http
      .get<Eleicao[]>(`${this.api}/eleicoes`)
      .pipe(
        map(
          (eleicoes) =>
            eleicoes.find((e) => e.situacao === SituacaoEleicao.ABERTA) ??
            [...eleicoes].sort((a, b) => b.data.localeCompare(a.data))[0] ??
            null,
        ),
      );
  }

  cedula(eleicaoId: number): Observable<CargoNaCedula[]> {
    return this.http.get<CargoNaCedula[]>(`${this.api}/urna/cedula`, { params: { eleicaoId } });
  }

  buscarComprovante(eleicaoId: number): Observable<Comprovante> {
    return this.http.get<Comprovante>(`${this.api}/urna/comprovante`, { params: { eleicaoId } });
  }

  previa(): Observable<Escolha[]> {
    return this.http.post<Escolha[]>(`${this.api}/urna/previa`, this.montarCedula());
  }

  votar(): Observable<Comprovante> {
    return this.http.post<Comprovante>(`${this.api}/urna/votos`, this.montarCedula());
  }

  escolher(voto: Voto): void {
    this.escolhas.set(voto.cargo, voto);
  }

  escolha(cargo: Cargo): Voto | undefined {
    return this.escolhas.get(cargo);
  }

  totalEscolhido(): number {
    return this.escolhas.size;
  }

  limpar(): void {
    this.escolhas.clear();
  }

  jaVotou(erro: HttpErrorResponse): boolean {
    return erro.status === 409 && String(erro.error?.message ?? '').includes('já votou');
  }

  mensagemDeErro(erro: HttpErrorResponse): string {
    if (erro.status === 0) {
      return 'Não foi possível conectar ao servidor.';
    }
    if (this.jaVotou(erro)) {
      return 'Você já votou nesta eleição.';
    }
    return erro.error?.message ?? 'Algo deu errado. Tente de novo.';
  }

  private montarCedula(): Cedula {
    return { eleicaoId: this.eleicaoId ?? 0, votos: [...this.escolhas.values()] };
  }
}

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cargo } from '../enums';
import { ApuracaoParcial, EleicaoResumo, ResultadoCargo } from '../models/apuracao.model';

@Injectable({ providedIn: 'root' })
export class ApuracaoService {
  private readonly http = inject(HttpClient);

  listarEleicoes(): Observable<EleicaoResumo[]> {
    return this.http.get<EleicaoResumo[]>(`${environment.apiUrl}/eleicoes`);
  }

  parcial(eleicaoId: number, cargo: Cargo): Observable<ApuracaoParcial> {
    const params = new HttpParams().set('eleicaoId', eleicaoId).set('cargo', cargo);
    return this.http.get<ApuracaoParcial>(`${environment.apiUrl}/apuracao/parcial`, { params });
  }

  resultado(eleicaoId: number): Observable<ResultadoCargo[]> {
    const params = new HttpParams().set('eleicaoId', eleicaoId);
    return this.http.get<ResultadoCargo[]>(`${environment.apiUrl}/apuracao/resultado`, { params });
  }
}

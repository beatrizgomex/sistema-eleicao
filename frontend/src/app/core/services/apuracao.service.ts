import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';

import type { Cargo } from '../enums';
import type { ApuracaoParcial, ResultadoCargo } from '../models/apuracao.model';

import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ApuracaoService {
  private api = inject(ApiService);

  parcial(eleicaoId: number, cargo: Cargo): Observable<ApuracaoParcial> {
    return this.api.get<ApuracaoParcial>('/apuracao/parcial', { eleicaoId, cargo });
  }

  resultado(eleicaoId: number): Observable<ResultadoCargo[]> {
    return this.api.get<ResultadoCargo[]>('/apuracao/resultado', { eleicaoId });
  }
}

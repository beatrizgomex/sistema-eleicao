import { Injectable, inject } from '@angular/core';

import { Cargo } from '../enums';
import type { ApuracaoParcial, ResultadoCargo } from '../models/apuracao.model';

import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ApuracaoService {
  private api = inject(ApiService);

  parcial(eleicaoId: number, cargo: Cargo) {
    return this.api.get<ApuracaoParcial>('/apuracao/parcial', { eleicaoId, cargo });
  }

  resultado(eleicaoId: number) {
    return this.api.get<ResultadoCargo[]>('/apuracao/resultado', { eleicaoId });
  }
}

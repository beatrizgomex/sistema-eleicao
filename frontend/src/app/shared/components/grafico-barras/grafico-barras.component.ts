import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import type { CandidatoVotos } from '../../../core/models/apuracao.model';

export interface BarraGrafico {
  id: number;
  nome: string;
  votos: number;
  percentual: number;
}

@Component({
  selector: 'app-grafico-barras',
  templateUrl: './grafico-barras.component.html',
  styleUrls: ['./grafico-barras.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraficoBarrasComponent {
  readonly candidatos = input.required<CandidatoVotos[]>();

  readonly barras = computed<BarraGrafico[]>(() => {
    const lista = this.candidatos();
    const maximo = Math.max(0, ...lista.map((c) => c.votos));
    return lista.map((c) => ({
      id: c.id,
      nome: c.nome,
      votos: c.votos,
      percentual: maximo > 0 ? (c.votos / maximo) * 100 : 0,
    }));
  });
}

import { Component, input, computed } from '@angular/core';
import { IonBadge } from '@ionic/angular';

import { SituacaoEleicao } from '../../../core/enums';

@Component({
  selector: 'app-selo-situacao',
  templateUrl: './selo-situacao.component.html',
  styleUrls: ['./selo-situacao.component.scss'],
  imports: [IonBadge],
})
export class SeloSituacaoComponent {
  situacao = input.required<SituacaoEleicao>();

  cor = computed(() => {
    switch (this.situacao()) {
      case SituacaoEleicao.AGENDADA:
        return 'warning';

      case SituacaoEleicao.ABERTA:
        return 'success';

      case SituacaoEleicao.ENCERRADA:
        return 'medium';

      default:
        return 'medium';
    }
  });
}

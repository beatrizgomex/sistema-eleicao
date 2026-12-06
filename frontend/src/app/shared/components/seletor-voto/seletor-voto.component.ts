import { Component, input, output } from '@angular/core';
import { IonButton } from '@ionic/angular';

import { TipoVoto } from '../../../core/enums';
import type { CargoNaCedula, Voto } from '../../../core/models/votacao';
import { CandidatoCardComponent } from '../candidato-card/candidato-card.component';

@Component({
  selector: 'app-seletor-voto',
  templateUrl: './seletor-voto.component.html',
  styleUrls: ['./seletor-voto.component.scss'],
  imports: [IonButton, CandidatoCardComponent],
})
export class SeletorVotoComponent {
  cargo = input.required<CargoNaCedula>();
  escolhido = input<Voto | undefined>();
  escolheu = output<Voto>();

  readonly TipoVoto = TipoVoto;

  votarEmCandidato(numero: number): void {
    this.escolheu.emit({ cargo: this.cargo().cargo, tipo: TipoVoto.CANDIDATO, numero });
  }

  votarSemCandidato(tipo: TipoVoto): void {
    this.escolheu.emit({ cargo: this.cargo().cargo, tipo });
  }

  marcado(tipo: TipoVoto, numero?: number): boolean {
    const voto = this.escolhido();
    return !!voto && voto.tipo === tipo && (numero === undefined || voto.numero === numero);
  }
}

import { Component, input, output } from '@angular/core';
import { IonCard, IonCardContent } from '@ionic/angular';

@Component({
  selector: 'app-candidato-card',
  templateUrl: './candidato-card.component.html',
  styleUrls: ['./candidato-card.component.scss'],
  imports: [IonCard, IonCardContent],
})
export class CandidatoCardComponent {
  numero = input.required<number>();
  nome = input.required<string>();
  partido = input('');
  selecionado = input(false);
  escolher = output<void>();
}

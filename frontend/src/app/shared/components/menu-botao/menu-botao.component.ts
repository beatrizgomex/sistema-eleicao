import { Component, input } from '@angular/core';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/angular';

/** Card clicável de menu: título + frase curta. Usado nas telas de escolha. */
@Component({
  selector: 'app-menu-botao',
  imports: [IonCard, IonCardContent, IonCardHeader, IonCardTitle],
  template: `
    <ion-card button>
      <ion-card-header>
        <ion-card-title>{{ titulo() }}</ion-card-title>
      </ion-card-header>
      @if (descricao()) {
        <ion-card-content>{{ descricao() }}</ion-card-content>
      }
    </ion-card>
  `,
  styles: [
    `
      ion-card {
        margin: 8px 0;
      }
    `,
  ],
})
export class MenuBotaoComponent {
  titulo = input.required<string>();
  descricao = input<string>('');
}

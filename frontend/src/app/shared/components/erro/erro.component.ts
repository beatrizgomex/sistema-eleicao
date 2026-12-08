import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { alertCircleOutline, cloudOfflineOutline, lockClosedOutline, refreshOutline } from 'ionicons/icons';

/**
 * Bloco de erro com ícone, mensagem e o botão "Tentar de novo".
 * Uso: <app-erro [mensagem]="erro()" (tentarDeNovo)="carregar()" />
 * Passe [status] (do ErroApi) para trocar o ícone: sem conexão (0) e sem permissão (403).
 * Para esconder o botão: [mostrarBotao]="false".
 */
@Component({
  selector: 'app-erro',
  imports: [IonButton, IonIcon],
  template: `
    <div class="erro" role="alert">
      <ion-icon [icon]="icone()" color="danger" aria-hidden="true"></ion-icon>
      <h2>{{ titulo() }}</h2>
      <p>{{ mensagem() }}</p>
      @if (mostrarBotao()) {
        <ion-button fill="outline" (click)="tentarDeNovo.emit()">
          <ion-icon slot="start" [icon]="iconeTentar" aria-hidden="true"></ion-icon>
          {{ textoBotao() }}
        </ion-button>
      }
    </div>
  `,
  styles: [
    `
      .erro {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 40px 16px;
        text-align: center;
      }
      ion-icon[color='danger'] {
        font-size: 56px;
      }
      h2 {
        margin: 0;
        font-size: 1.15rem;
      }
      p {
        margin: 0 0 8px;
        color: var(--ion-color-medium);
      }
    `,
  ],
})
export class ErroComponent {
  mensagem = input<string>('Algo deu errado. Tente de novo.');
  titulo = input<string>('Não foi possível carregar');
  status = input<number | null>(null);
  mostrarBotao = input<boolean>(true);
  textoBotao = input<string>('Tentar de novo');

  tentarDeNovo = output<void>();

  readonly iconeTentar = refreshOutline;

  icone(): string {
    if (this.status() === 0) {
      return cloudOfflineOutline;
    }
    if (this.status() === 403) {
      return lockClosedOutline;
    }
    return alertCircleOutline;
  }
}

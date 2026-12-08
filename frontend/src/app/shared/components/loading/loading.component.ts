import { Component, input } from '@angular/core';
import { IonSpinner } from '@ionic/angular';

/**
 * Indicador de carregamento centralizado, com uma frase opcional.
 * Uso: @if (carregando()) { <app-loading mensagem="Carregando eleições..." /> }
 */
@Component({
  selector: 'app-loading',
  imports: [IonSpinner],
  template: `
    <div class="loading" role="status" aria-live="polite">
      <ion-spinner name="crescent" color="primary"></ion-spinner>
      @if (mensagem()) {
        <p>{{ mensagem() }}</p>
      }
    </div>
  `,
  styles: [
    `
      .loading {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        padding: 48px 16px;
        text-align: center;
        color: var(--ion-color-medium);
      }
      p {
        margin: 0;
      }
    `,
  ],
})
export class LoadingComponent {
  mensagem = input<string>('Carregando...');
}

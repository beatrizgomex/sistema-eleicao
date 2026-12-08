import { Component, input, output } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { fileTrayOutline } from 'ionicons/icons';

/**
 * Aviso de "dados não encontrados" para listas e consultas sem resultado.
 * Uso: <app-lista-vazia titulo="Nenhum candidato" mensagem="Cadastre o primeiro." textoBotao="Cadastrar" (acao)="irCadastrar()" />
 * Sem textoBotao, o botão não aparece.
 */
@Component({
  selector: 'app-lista-vazia',
  imports: [IonButton, IonIcon],
  template: `
    <div class="vazia">
      <ion-icon [icon]="icone()" color="medium" aria-hidden="true"></ion-icon>
      <h2>{{ titulo() }}</h2>
      @if (mensagem()) {
        <p>{{ mensagem() }}</p>
      }
      @if (textoBotao()) {
        <ion-button fill="outline" (click)="acao.emit()">{{ textoBotao() }}</ion-button>
      }
    </div>
  `,
  styles: [
    `
      .vazia {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 40px 16px;
        text-align: center;
      }
      ion-icon {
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
export class ListaVaziaComponent {
  titulo = input<string>('Nada por aqui');
  mensagem = input<string>('Não encontramos dados para mostrar.');
  textoBotao = input<string>('');
  /** Ícone do ionicons (valor importado de 'ionicons/icons'). */
  icone = input<string>(fileTrayOutline);

  acao = output<void>();
}

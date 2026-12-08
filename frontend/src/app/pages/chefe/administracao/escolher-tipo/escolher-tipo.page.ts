import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

import type { TipoCadastro } from '../../../../core/cadastro-tipos';
import { LISTA_TIPOS, TIPOS } from '../../../../core/cadastro-tipos';
import { MenuBotaoComponent } from '../../../../shared/components/menu-botao/menu-botao.component';

/** Mesma tela para "Cadastrar" e "Alterar": o modo vem de data na rota. */
@Component({
  selector: 'app-escolher-tipo',
  templateUrl: './escolher-tipo.page.html',
  styleUrls: ['./escolher-tipo.page.scss'],
  imports: [IonBackButton, IonButtons, IonContent, IonHeader, IonTitle, IonToolbar, MenuBotaoComponent],
})
export class EscolherTipoPage {
  private router = inject(Router);

  modo = input<'cadastrar' | 'alterar'>('cadastrar');
  readonly tipos = LISTA_TIPOS;
  readonly info = TIPOS;

  titulo = computed(() => (this.modo() === 'cadastrar' ? 'Cadastrar' : 'Alterar'));
  pergunta = computed(() => (this.modo() === 'cadastrar' ? 'Quem você quer cadastrar?' : 'O que você quer alterar?'));

  descricao(tipo: TipoCadastro): string {
    return this.modo() === 'cadastrar'
      ? this.info[tipo].descricaoCadastro
      : `Ver a lista de ${this.info[tipo].plural.toLowerCase()}, editar ou excluir.`;
  }

  abrir(tipo: TipoCadastro): void {
    this.router.navigateByUrl(`/chefe/administracao/${this.modo()}/${tipo}`);
  }
}

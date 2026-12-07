import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonBackButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonSpinner,
} from '@ionic/angular';

import { EleicaoService } from '../../../core/services/eleicao.service';
import { Eleicao, ErroApi } from '../../../core/models/models';
import { SituacaoEleicao } from '../../../core/enums';
import { SeloSituacaoComponent } from '../../../shared/components/selo-situacao/selo-situacao.component';
import { FormularioEleicaoComponent } from './formulario/formulario-eleicao.component';

@Component({
  selector: 'app-eleicao',
  templateUrl: './eleicao.page.html',
  styleUrls: ['./eleicao.page.scss'],
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonButton,
    IonSpinner,
    SeloSituacaoComponent,
    FormularioEleicaoComponent,
  ],
})
export class EleicaoPage {
  private eleicaoService = inject(EleicaoService);

  readonly SituacaoEleicao = SituacaoEleicao;

  eleicoes = signal<Eleicao[]>([]);
  carregando = signal(false);
  erro = signal('');
  exibirFormulario = signal(false);
  eleicaoSelecionada = signal<Eleicao | null>(null);

  ionViewWillEnter() {
    this.carregar();
  }

  abrirFormulario() {
    this.eleicaoSelecionada.set(null);
    this.exibirFormulario.set(true);
  }

  editarEleicao(eleicao: Eleicao) {
    if (eleicao.situacao !== SituacaoEleicao.AGENDADA) {
      return;
    }

    this.eleicaoSelecionada.set(eleicao);
    this.exibirFormulario.set(true);
  }

  fecharFormulario() {
    this.exibirFormulario.set(false);
    this.eleicaoSelecionada.set(null);
  }

  aoSalvar() {
    this.fecharFormulario();
    this.carregar();
  }

  carregar() {
    this.carregando.set(true);
    this.erro.set('');

    this.eleicaoService.listar().subscribe({
      next: (eleicoes) => {
        this.eleicoes.set(eleicoes);
        this.carregando.set(false);
      },
      error: (erro: ErroApi) => {
        this.erro.set(
          erro.mensagem || 'Não foi possível carregar as eleições.'
        );
        this.carregando.set(false);
      },
    });
  }
}
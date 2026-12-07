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
  AlertController,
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
  private alertController = inject(AlertController);

  readonly SituacaoEleicao = SituacaoEleicao;

  eleicoes = signal<Eleicao[]>([]);
  carregando = signal(false);
  erro = signal('');
  exibirFormulario = signal(false);
  eleicaoSelecionada = signal<Eleicao | null>(null);
  processando = signal<number | null>(null);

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

  async confirmarAbertura(eleicao: Eleicao) {
    if (
      eleicao.situacao !== SituacaoEleicao.AGENDADA ||
      this.processando() !== null
    ) {
      return;
    }

    this.processando.set(eleicao.id);

    try {
      const alerta = await this.alertController.create({
        header: 'Confirmar abertura',
        message:
          `Deseja abrir a eleição #${eleicao.id}? ` +
          'Após a abertura, ela não poderá mais ser editada.',
        backdropDismiss: false,
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
          },
          {
            text: 'Confirmar',
            role: 'confirm',
          },
        ],
      });

      await alerta.present();

      const resultado = await alerta.onDidDismiss();

      if (resultado.role === 'confirm') {
        this.abrirEleicao(eleicao);
      } else {
        this.processando.set(null);
      }
    } catch {
      this.processando.set(null);
      await this.exibirMensagem(
        'Erro',
        'Não foi possível exibir a confirmação.'
      );
    }
  }

  private abrirEleicao(eleicao: Eleicao) {
    this.eleicaoService.abrir(eleicao.id).subscribe({
      next: () => {
        this.carregar();
        this.processando.set(null);

        void this.exibirMensagem(
          'Sucesso',
          'Eleição aberta com sucesso!'
        );
      },
      error: (erro: ErroApi) => {
        this.processando.set(null);

        void this.exibirMensagem(
          'Não foi possível abrir a eleição',
          erro.mensagem || 'Ocorreu um erro ao abrir a eleição.'
        );
      },
    });
  }

  private async exibirMensagem(
    titulo: string,
    mensagem: string
  ) {
    const alerta = await this.alertController.create({
      header: titulo,
      message: mensagem,
      buttons: ['OK'],
    });

    await alerta.present();
  }
}
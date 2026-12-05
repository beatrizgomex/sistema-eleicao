import { DatePipe, SlicePipe } from '@angular/common';
import type { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { SituacaoEleicao, Turno } from '../../../core/enums';
import type { Comprovante, Eleicao } from '../../../core/models/votacao';
import { VotoService } from '../../../core/services/voto.service';

@Component({
  selector: 'app-eleitor-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    DatePipe,
    SlicePipe,
    IonBadge,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class HomePage {
  private votoService = inject(VotoService);
  private router = inject(Router);

  carregando = signal(true);
  erro = signal('');
  eleicao = signal<Eleicao | null>(null);
  comprovante = signal<Comprovante | null>(null);

  readonly SituacaoEleicao = SituacaoEleicao;

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.comprovante.set(null);
    this.votoService.eleicaoParaVotar().subscribe({
      next: (eleicao) => {
        this.eleicao.set(eleicao);
        if (eleicao?.situacao === SituacaoEleicao.ABERTA) {
          this.verificarSeJaVotou(eleicao.id);
        } else {
          this.carregando.set(false);
        }
      },
      error: (erro: HttpErrorResponse) => this.falhou(erro),
    });
  }

  votar(): void {
    const eleicao = this.eleicao();
    if (!eleicao) {
      return;
    }
    this.votoService.eleicaoId = eleicao.id;
    this.votoService.limpar();
    this.router.navigateByUrl('/eleitor/votacao');
  }

  verComprovante(): void {
    this.votoService.eleicaoId = this.eleicao()?.id ?? null;
    this.votoService.comprovante = this.comprovante();
    this.votoService.cargosVotados = [];
    this.router.navigateByUrl('/eleitor/comprovante');
  }

  turno(turno: Turno): string {
    return turno === Turno.PRIMEIRO ? '1º turno' : '2º turno';
  }

  corDaSituacao(situacao: SituacaoEleicao): string {
    if (situacao === SituacaoEleicao.ABERTA) {
      return 'success';
    }
    return situacao === SituacaoEleicao.AGENDADA ? 'warning' : 'medium';
  }

  private verificarSeJaVotou(eleicaoId: number): void {
    this.votoService.buscarComprovante(eleicaoId).subscribe({
      next: (comprovante) => {
        this.comprovante.set(comprovante);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 404) {
          this.carregando.set(false);
        } else {
          this.falhou(erro);
        }
      },
    });
  }

  private falhou(erro: HttpErrorResponse): void {
    this.erro.set(this.votoService.mensagemDeErro(erro));
    this.carregando.set(false);
  }
}

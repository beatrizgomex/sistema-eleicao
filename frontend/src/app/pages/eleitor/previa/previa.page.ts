import type { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonContent,
  IonFooter,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { TipoVoto } from '../../../core/enums';
import type { Comprovante, Escolha } from '../../../core/models/votacao';
import { VotoService } from '../../../core/services/voto.service';

@Component({
  selector: 'app-previa',
  templateUrl: './previa.page.html',
  styleUrls: ['./previa.page.scss'],
  imports: [IonButton, IonContent, IonFooter, IonHeader, IonItem, IonLabel, IonList, IonSpinner, IonTitle, IonToolbar],
})
export class PreviaPage {
  private votoService = inject(VotoService);
  private router = inject(Router);

  carregando = signal(true);
  erro = signal('');
  escolhas = signal<Escolha[]>([]);
  enviando = signal(false);
  erroAoConfirmar = signal('');

  readonly TipoVoto = TipoVoto;

  ionViewWillEnter(): void {
    if (this.votoService.eleicaoId === null || this.votoService.totalEscolhido() === 0) {
      this.router.navigateByUrl('/eleitor/home');
      return;
    }
    this.erroAoConfirmar.set('');
    this.conferir();
  }

  conferir(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.votoService.previa().subscribe({
      next: (escolhas) => {
        this.escolhas.set(escolhas);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(this.votoService.mensagemDeErro(erro));
        this.carregando.set(false);
      },
    });
  }

  confirmar(): void {
    if (this.enviando()) {
      return;
    }
    this.enviando.set(true);
    this.erroAoConfirmar.set('');
    this.votoService.votar().subscribe({
      next: (comprovante) => this.finalizar(comprovante),
      error: (erro: HttpErrorResponse) => {
        if (erro.status === 0 || this.votoService.jaVotou(erro)) {
          this.conferirSeOVotoEntrou(erro);
        } else {
          this.enviando.set(false);
          this.erroAoConfirmar.set(this.votoService.mensagemDeErro(erro));
        }
      },
    });
  }

  corrigir(): void {
    this.router.navigateByUrl('/eleitor/votacao');
  }

  voltarAoInicio(): void {
    this.router.navigateByUrl('/eleitor/home', { replaceUrl: true });
  }

  private conferirSeOVotoEntrou(erroOriginal: HttpErrorResponse): void {
    this.votoService.buscarComprovante(this.votoService.eleicaoId ?? 0).subscribe({
      next: (comprovante) => this.finalizar(comprovante),
      error: () => {
        this.enviando.set(false);
        this.erroAoConfirmar.set(this.votoService.mensagemDeErro(erroOriginal) + ' Tente de novo.');
      },
    });
  }

  private finalizar(comprovante: Comprovante): void {
    this.votoService.comprovante = comprovante;
    this.votoService.cargosVotados = this.escolhas().map((e) => e.descricao);
    this.votoService.limpar();
    this.enviando.set(false);
    this.router.navigateByUrl('/eleitor/comprovante', { replaceUrl: true });
  }
}

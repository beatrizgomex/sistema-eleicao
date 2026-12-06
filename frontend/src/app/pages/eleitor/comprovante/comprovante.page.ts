import { DatePipe } from '@angular/common';
import type { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircle } from 'ionicons/icons';

import type { Comprovante } from '../../../core/models/votacao';
import { VotoService } from '../../../core/services/voto.service';

@Component({
  selector: 'app-comprovante',
  templateUrl: './comprovante.page.html',
  styleUrls: ['./comprovante.page.scss'],
  imports: [
    DatePipe,
    IonButton,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonIcon,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class ComprovantePage {
  private votoService = inject(VotoService);
  private router = inject(Router);

  carregando = signal(false);
  erro = signal('');
  comprovante = signal<Comprovante | null>(null);
  cargos = signal<string[]>([]);

  constructor() {
    addIcons({ checkmarkCircle });
  }

  ionViewWillEnter(): void {
    this.cargos.set(this.votoService.cargosVotados);
    if (this.votoService.comprovante) {
      this.comprovante.set(this.votoService.comprovante);
      return;
    }
    if (this.votoService.eleicaoId === null) {
      this.voltarAoInicio();
      return;
    }
    this.carregando.set(true);
    this.votoService.buscarComprovante(this.votoService.eleicaoId).subscribe({
      next: (comprovante) => {
        this.comprovante.set(comprovante);
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(this.votoService.mensagemDeErro(erro));
        this.carregando.set(false);
      },
    });
  }

  voltarAoInicio(): void {
    this.router.navigateByUrl('/eleitor/home', { replaceUrl: true });
  }
}

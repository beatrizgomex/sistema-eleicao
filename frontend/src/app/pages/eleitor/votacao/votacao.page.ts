import type { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  IonAccordion,
  IonAccordionGroup,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonItem,
  IonLabel,
  IonNote,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import type { Cargo } from '../../../core/enums';
import { TipoVoto } from '../../../core/enums';
import type { CargoNaCedula, Voto } from '../../../core/models/votacao';
import { VotoService } from '../../../core/services/voto.service';
import { SeletorVotoComponent } from '../../../shared/components/seletor-voto/seletor-voto.component';

@Component({
  selector: 'app-votacao',
  templateUrl: './votacao.page.html',
  styleUrls: ['./votacao.page.scss'],
  imports: [
    IonAccordion,
    IonAccordionGroup,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonItem,
    IonLabel,
    IonNote,
    IonSpinner,
    IonTitle,
    IonToolbar,
    SeletorVotoComponent,
  ],
})
export class VotacaoPage {
  private votoService = inject(VotoService);
  private router = inject(Router);
  private versao = signal(0);

  carregando = signal(true);
  erro = signal('');
  cargos = signal<CargoNaCedula[]>([]);
  aberto = signal<Cargo | null>(null);

  completo = computed(() => {
    this.versao();
    return this.cargos().length > 0 && this.votoService.totalEscolhido() === this.cargos().length;
  });

  ionViewWillEnter(): void {
    if (this.votoService.eleicaoId === null) {
      this.router.navigateByUrl('/eleitor/home');
      return;
    }
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.votoService.cedula(this.votoService.eleicaoId ?? 0).subscribe({
      next: (cargos) => {
        this.cargos.set(cargos);
        this.aberto.set(this.proximoPendente());
        this.carregando.set(false);
      },
      error: (erro: HttpErrorResponse) => {
        this.erro.set(this.votoService.mensagemDeErro(erro));
        this.carregando.set(false);
      },
    });
  }

  escolha(cargo: Cargo): Voto | undefined {
    this.versao();
    return this.votoService.escolha(cargo);
  }

  escolher(voto: Voto): void {
    this.votoService.escolher(voto);
    this.versao.update((v) => v + 1);
    this.aberto.set(this.proximoPendente());
  }

  abrir(cargo: Cargo | null): void {
    this.aberto.set(cargo);
  }

  resumo(cargo: CargoNaCedula): string {
    const voto = this.escolha(cargo.cargo);
    if (!voto) {
      return 'Escolha pendente';
    }
    if (voto.tipo === TipoVoto.BRANCO) {
      return 'Branco';
    }
    if (voto.tipo === TipoVoto.NULO) {
      return 'Nulo';
    }
    const candidato = cargo.candidatos.find((c) => c.numero === voto.numero);
    return `${voto.numero}, ${candidato?.nome ?? ''}`;
  }

  revisar(): void {
    this.router.navigateByUrl('/eleitor/previa');
  }

  private proximoPendente(): Cargo | null {
    return this.cargos().find((c) => !this.votoService.escolha(c.cargo))?.cargo ?? null;
  }
}

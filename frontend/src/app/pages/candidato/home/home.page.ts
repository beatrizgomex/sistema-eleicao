import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';

import { SituacaoEleicao, Turno } from '../../../core/enums';
import type { Eleicao, ErroApi } from '../../../core/models/models';
import { AuthService } from '../../../core/services/auth.service';
import { EleicaoService } from '../../../core/services/eleicao.service';
import { ErroComponent } from '../../../shared/components/erro/erro.component';
import { ListaVaziaComponent } from '../../../shared/components/lista-vazia/lista-vazia.component';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { MenuBotaoComponent } from '../../../shared/components/menu-botao/menu-botao.component';
import { SeloSituacaoComponent } from '../../../shared/components/selo-situacao/selo-situacao.component';

/** Início do Candidato: situação da eleição e atalhos para votar e acompanhar a apuração. */
@Component({
  selector: 'app-candidato-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    DatePipe,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    ErroComponent,
    ListaVaziaComponent,
    LoadingComponent,
    MenuBotaoComponent,
    SeloSituacaoComponent,
  ],
})
export class HomePage {
  private auth = inject(AuthService);
  private eleicaoService = inject(EleicaoService);
  private nav = inject(NavController);

  usuario = this.auth.usuarioAtual;

  carregando = signal(true);
  erro = signal<ErroApi | null>(null);
  eleicao = signal<Eleicao | null>(null);

  ionViewWillEnter(): void {
    this.carregar();
  }

  carregar(): void {
    this.carregando.set(true);
    this.erro.set(null);
    this.eleicaoService.listar().subscribe({
      next: (eleicoes) => {
        this.eleicao.set(this.eleicaoEmDestaque(eleicoes));
        this.carregando.set(false);
      },
      error: (e: ErroApi) => {
        this.erro.set(e);
        this.carregando.set(false);
      },
    });
  }

  turno(turno: Turno): string {
    return turno === Turno.PRIMEIRO ? '1º turno' : '2º turno';
  }

  ir(caminho: string): void {
    void this.nav.navigateForward(caminho);
  }

  /** A eleição aberta; se não houver, a mais recente. */
  private eleicaoEmDestaque(eleicoes: Eleicao[]): Eleicao | null {
    return (
      eleicoes.find((e) => e.situacao === SituacaoEleicao.ABERTA) ??
      [...eleicoes].sort((a, b) => b.data.localeCompare(a.data))[0] ??
      null
    );
  }
}

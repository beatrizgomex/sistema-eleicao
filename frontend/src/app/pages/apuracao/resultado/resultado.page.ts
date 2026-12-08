import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { RefresherCustomEvent } from '@ionic/angular';
import {
  IonBackButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonRefresher,
  IonRefresherContent,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import type { Observable, Subscription } from 'rxjs';
import { catchError, finalize, map, of } from 'rxjs';

import { CARGO_DESCRICAO } from '../../../core/cadastro-tipos';
import { SituacaoEleicao } from '../../../core/enums';
import type { ResultadoCargo } from '../../../core/models/apuracao.model';
import type { Eleicao, ErroApi } from '../../../core/models/models';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { EleicaoService } from '../../../core/services/eleicao.service';
import { GraficoBarrasComponent } from '../../../shared/components/grafico-barras/grafico-barras.component';
import { SeloSituacaoComponent } from '../../../shared/components/selo-situacao/selo-situacao.component';

type ResultadoConsulta = { dados: ResultadoCargo[] } | { erro: string };

@Component({
  selector: 'app-resultado',
  templateUrl: './resultado.page.html',
  styleUrls: ['./resultado.page.scss'],
  imports: [
    CommonModule,
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonRefresher,
    IonRefresherContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonText,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    GraficoBarrasComponent,
    SeloSituacaoComponent,
  ],
})
export class ResultadoPage {
  private readonly apuracao = inject(ApuracaoService);
  private readonly eleicaoService = inject(EleicaoService);
  private readonly destroyRef = inject(DestroyRef);
  private consultaEmAndamento: Subscription | null = null;

  readonly cargoDescricao = CARGO_DESCRICAO;
  readonly eleicoes = signal<Eleicao[]>([]);
  readonly eleicaoId = signal<number | null>(null);
  readonly eleicaoAtual = computed(() => this.eleicoes().find((e) => e.id === this.eleicaoId()) ?? null);
  readonly resultados = signal<ResultadoCargo[]>([]);
  readonly erro = signal<string | null>(null);
  readonly carregando = signal(false);
  // Fica verdadeiro depois que a lista de eleições chega, para não mostrar "nenhuma eleição" antes da hora.
  readonly eleicoesCarregadas = signal(false);

  ionViewWillEnter(): void {
    this.eleicaoService
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (eleicoes) => {
          this.eleicoes.set(eleicoes);
          this.eleicoesCarregadas.set(true);
          // O resultado só existe depois do encerramento, então a seleção automática usa apenas eleições ENCERRADAS.
          const padrao = eleicoes.find((e) => e.situacao === SituacaoEleicao.ENCERRADA);
          if (padrao) {
            this.eleicaoId.set(padrao.id);
            this.carregar();
          } else {
            this.eleicaoId.set(null);
            this.resultados.set([]);
            this.erro.set(
              eleicoes.length === 0
                ? 'Nenhuma eleição cadastrada ainda.'
                : 'Ainda não há eleição encerrada. O resultado aparece depois que a eleição for encerrada.',
            );
          }
        },
        error: (erro: ErroApi) => {
          this.eleicoesCarregadas.set(true);
          this.erro.set(erro.mensagem || 'Não foi possível carregar as eleições.');
        },
      });
  }

  selecionarEleicao(id: number): void {
    this.eleicaoId.set(Number(id));
    this.carregar();
  }

  atualizar(evento: RefresherCustomEvent): void {
    this.carregar(() => evento.detail.complete());
  }

  private carregar(aoConcluir?: () => void): void {
    this.consultaEmAndamento?.unsubscribe();
    const eleicaoId = this.eleicaoId();
    this.erro.set(null);
    if (eleicaoId === null) {
      this.resultados.set([]);
      aoConcluir?.();
      return;
    }
    this.carregando.set(true);
    this.consultaEmAndamento = this.consultar(eleicaoId)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.carregando.set(false);
          aoConcluir?.();
        }),
      )
      .subscribe((resultado) => {
        if ('erro' in resultado) {
          this.resultados.set([]);
          this.erro.set(resultado.erro);
        } else {
          this.resultados.set(resultado.dados);
        }
      });
  }

  private consultar(eleicaoId: number): Observable<ResultadoConsulta> {
    return this.apuracao.resultado(eleicaoId).pipe(
      map((dados): ResultadoConsulta => ({ dados })),
      catchError((erro: ErroApi) =>
        of<ResultadoConsulta>({ erro: erro.mensagem || 'Não foi possível carregar o resultado.' }),
      ),
    );
  }
}

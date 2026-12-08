import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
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
  RefresherCustomEvent,
} from '@ionic/angular';
import { Observable, Subscription, catchError, finalize, map, of } from 'rxjs';
import { SituacaoEleicao } from '../../../core/enums';
import { EleicaoResumo, ResultadoCargo } from '../../../core/models/apuracao.model';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { ROTULOS_CARGO } from '../parcial/parcial.page';
import { GraficoBarrasComponent } from '../../../shared/components/grafico-barras/grafico-barras.component';

@Component({
  selector: 'app-resultado',
  templateUrl: './resultado.page.html',
  styleUrls: ['./resultado.page.scss'],
  imports: [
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
  ],
})
export class ResultadoPage implements OnInit {
  private readonly apuracao = inject(ApuracaoService);
  private readonly destroyRef = inject(DestroyRef);
  private consultaEmAndamento: Subscription | null = null;

  readonly rotulosCargo = ROTULOS_CARGO;
  readonly eleicoes = signal<EleicaoResumo[]>([]);
  readonly eleicaoId = signal<number | null>(null);
  readonly resultados = signal<ResultadoCargo[]>([]);
  readonly erro = signal<string | null>(null);
  readonly carregando = signal(false);

  ngOnInit(): void {
    this.apuracao
      .listarEleicoes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (eleicoes) => {
          this.eleicoes.set(eleicoes);
          const padrao = eleicoes.find((e) => e.situacao === SituacaoEleicao.ENCERRADA) ?? eleicoes[0];
          if (padrao) {
            this.eleicaoId.set(padrao.id);
            this.carregar();
          }
        },
        error: () => this.erro.set('Não foi possível carregar as eleições.'),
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

  private consultar(eleicaoId: number): Observable<{ dados: ResultadoCargo[] } | { erro: string }> {
    return this.apuracao.resultado(eleicaoId).pipe(
      map((dados) => ({ dados })),
      catchError((err: HttpErrorResponse) => of({ erro: this.mensagemErro(err) })),
    );
  }

  private mensagemErro(err: HttpErrorResponse): string {
    switch (err.status) {
      case 409:
        return 'Resultado disponível após o encerramento da eleição.';
      case 404:
        return 'Eleição não encontrada.';
      default:
        return 'Não foi possível carregar o resultado.';
    }
  }
}


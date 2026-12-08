import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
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
  IonTitle,
  IonToolbar,
  RefresherCustomEvent,
} from '@ionic/angular';
import { BehaviorSubject, EMPTY, Observable, Subject, catchError, exhaustMap, map, of, startWith, switchMap, timer } from 'rxjs';
import { Cargo, SituacaoEleicao } from '../../../core/enums';
import { ApuracaoParcial, EleicaoResumo } from '../../../core/models/apuracao.model';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { GraficoBarrasComponent } from '../../../shared/components/grafico-barras/grafico-barras.component';

export const INTERVALO_POLLING_MS = 5000;

export const ROTULOS_CARGO: Record<Cargo, string> = {
  [Cargo.DEPUTADO_ESTADUAL]: 'Deputado Estadual',
  [Cargo.DEPUTADO_FEDERAL]: 'Deputado Federal',
  [Cargo.SENADOR]: 'Senador',
  [Cargo.GOVERNADOR]: 'Governador',
  [Cargo.PRESIDENTE]: 'Presidente',
};

interface FiltroApuracao {
  eleicaoId: number;
  cargo: Cargo;
}

type ResultadoConsulta = { dados: ApuracaoParcial } | { erro: string };

@Component({
  selector: 'app-parcial',
  templateUrl: './parcial.page.html',
  styleUrls: ['./parcial.page.scss'],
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
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    GraficoBarrasComponent,
  ],
})
export class ParcialPage implements OnInit {
  private readonly apuracao = inject(ApuracaoService);
  private readonly destroyRef = inject(DestroyRef);

  /** Cargo vindo da rota (?cargo=...). Parâmetro temporário até existir AuthService. */
  readonly cargoRota = input<string>(undefined, { alias: 'cargo' });

  readonly cargos = Object.values(Cargo);
  readonly rotulosCargo = ROTULOS_CARGO;

  readonly eleicoes = signal<EleicaoResumo[]>([]);
  readonly eleicaoId = signal<number | null>(null);
  readonly cargoSelecionado = signal<Cargo>(Cargo.PRESIDENTE);
  readonly dados = signal<ApuracaoParcial | null>(null);
  readonly erro = signal<string | null>(null);
  readonly carregando = signal(false);

  readonly cargoFixo = computed<Cargo | null>(() => {
    const valor = this.cargoRota();
    return this.cargos.find((c) => c === valor) ?? null;
  });

  readonly total = computed(() => {
    const d = this.dados();
    if (!d) {
      return 0;
    }
    return d.candidatos.reduce((soma, c) => soma + c.votos, 0) + d.brancos + d.nulos;
  });

  private readonly filtro$ = new BehaviorSubject<FiltroApuracao | null>(null);
  private readonly atualizacao$ = new Subject<void>();
  private refresherPendente: RefresherCustomEvent | null = null;

  constructor() {
    this.filtro$
      .pipe(
        switchMap((filtro) =>
          filtro
            ? this.atualizacao$.pipe(
                startWith(undefined),
                switchMap(() => timer(0, INTERVALO_POLLING_MS).pipe(exhaustMap(() => this.consultar(filtro)))),
              )
            : EMPTY,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((resultado) => this.aplicarResultado(resultado));
  }

  ngOnInit(): void {
    this.apuracao
      .listarEleicoes()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (eleicoes) => {
          this.eleicoes.set(eleicoes);
          const padrao = eleicoes.find((e) => e.situacao === SituacaoEleicao.ABERTA) ?? eleicoes[0];
          if (padrao) {
            this.eleicaoId.set(padrao.id);
            this.aplicarFiltro();
          }
        },
        error: () => this.erro.set('Não foi possível carregar as eleições.'),
      });
  }

  selecionarEleicao(id: number): void {
    this.eleicaoId.set(Number(id));
    this.aplicarFiltro();
  }

  selecionarCargo(cargo: Cargo): void {
    this.cargoSelecionado.set(cargo);
    this.aplicarFiltro();
  }

  atualizar(evento: RefresherCustomEvent): void {
    if (this.eleicaoId() === null) {
      evento.detail.complete();
      return;
    }
    this.refresherPendente = evento;
    this.carregando.set(true);
    this.atualizacao$.next();
  }

  private aplicarFiltro(): void {
    const eleicaoId = this.eleicaoId();
    this.dados.set(null);
    this.erro.set(null);
    if (eleicaoId === null) {
      this.filtro$.next(null);
      return;
    }
    this.carregando.set(true);
    this.filtro$.next({ eleicaoId, cargo: this.cargoFixo() ?? this.cargoSelecionado() });
  }

  private consultar(filtro: FiltroApuracao): Observable<ResultadoConsulta> {
    return this.apuracao.parcial(filtro.eleicaoId, filtro.cargo).pipe(
      map((dados): ResultadoConsulta => ({ dados })),
      catchError((err: HttpErrorResponse) => of<ResultadoConsulta>({ erro: this.mensagemErro(err) })),
    );
  }

  private aplicarResultado(resultado: ResultadoConsulta): void {
    this.carregando.set(false);
    if ('erro' in resultado) {
      this.erro.set(resultado.erro);
    } else {
      this.erro.set(null);
      this.dados.set(resultado.dados);
    }
    this.refresherPendente?.detail.complete();
    this.refresherPendente = null;
  }

  private mensagemErro(err: HttpErrorResponse): string {
    switch (err.status) {
      case 409:
        return 'A apuração parcial só está disponível enquanto a eleição estiver aberta.';
      case 403:
        return 'Você não tem permissão para acompanhar a apuração deste cargo.';
      case 404:
        return 'Eleição não encontrada.';
      default:
        return 'Não foi possível atualizar a apuração. Tentando novamente...';
    }
  }
}

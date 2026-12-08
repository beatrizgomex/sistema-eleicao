import { CommonModule } from '@angular/common';
import { Component, DestroyRef, computed, inject, input, signal } from '@angular/core';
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
import type { Observable } from 'rxjs';
import {
  BehaviorSubject,
  EMPTY,
  Subject,
  catchError,
  exhaustMap,
  map,
  of,
  startWith,
  switchMap,
  takeWhile,
  timer,
} from 'rxjs';

import { CARGO_DESCRICAO } from '../../../core/cadastro-tipos';
import { Cargo, SituacaoEleicao } from '../../../core/enums';
import type { ApuracaoParcial } from '../../../core/models/apuracao.model';
import type { Eleicao, ErroApi } from '../../../core/models/models';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { EleicaoService } from '../../../core/services/eleicao.service';
import { GraficoBarrasComponent } from '../../../shared/components/grafico-barras/grafico-barras.component';
import { SeloSituacaoComponent } from '../../../shared/components/selo-situacao/selo-situacao.component';

export const INTERVALO_POLLING_MS = 5000;

/** Status em que a consulta não será bem-sucedida sem uma ação do usuário: o polling é interrompido. */
const STATUS_DEFINITIVOS = [403, 404, 409];

interface FiltroApuracao {
  eleicaoId: number;
  cargo: Cargo;
}

type ResultadoConsulta = { dados: ApuracaoParcial } | { erro: string; definitivo: boolean };

function encerraPolling(resultado: ResultadoConsulta): boolean {
  return 'erro' in resultado && resultado.definitivo;
}

@Component({
  selector: 'app-parcial',
  templateUrl: './parcial.page.html',
  styleUrls: ['./parcial.page.scss'],
  imports: [
    CommonModule,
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
    IonBackButton,
    IonButtons,
    GraficoBarrasComponent,
    SeloSituacaoComponent,
  ],
})
export class ParcialPage {
  private readonly apuracao = inject(ApuracaoService);
  private readonly eleicaoService = inject(EleicaoService);
  private readonly destroyRef = inject(DestroyRef);

  /** Cargo vindo da rota (?cargo=...). Parâmetro temporário até existir AuthService. */
  readonly cargo = input<string>();

  readonly cargos = Object.values(Cargo);
  readonly cargoDescricao = CARGO_DESCRICAO;

  readonly eleicoes = signal<Eleicao[]>([]);
  readonly eleicaoId = signal<number | null>(null);
  readonly eleicaoAtual = computed(() => this.eleicoes().find((e) => e.id === this.eleicaoId()) ?? null);
  readonly cargoSelecionado = signal<Cargo>(Cargo.PRESIDENTE);
  readonly dados = signal<ApuracaoParcial | null>(null);
  readonly erro = signal<string | null>(null);
  readonly carregando = signal(false);
  // Fica verdadeiro depois que a lista de eleições chega, para não mostrar "nenhuma eleição" antes da hora.
  readonly eleicoesCarregadas = signal(false);
  // Indica se a tela ainda está atualizando sozinha. Some quando o backend recusa a consulta de vez.
  readonly pollingAtivo = signal(false);

  readonly cargoFixo = computed<Cargo | null>(() => {
    const valor = this.cargo();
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
                switchMap(() =>
                  timer(0, INTERVALO_POLLING_MS).pipe(
                    exhaustMap(() => this.consultar(filtro)),
                    takeWhile((resultado) => !encerraPolling(resultado), true),
                  ),
                ),
              )
            : EMPTY,
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((resultado) => this.aplicarResultado(resultado));
  }

  ionViewWillEnter(): void {
    this.eleicaoService
      .listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (eleicoes) => {
          this.eleicoes.set(eleicoes);
          this.eleicoesCarregadas.set(true);
          // Escolhe a eleição aberta, se houver; senão usa a primeira da lista para mostrar o motivo do bloqueio.
          const padrao = eleicoes.find((e) => e.situacao === SituacaoEleicao.ABERTA) ?? eleicoes[0];
          if (padrao) {
            this.eleicaoId.set(padrao.id);
            this.aplicarFiltro();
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
      this.pollingAtivo.set(false);
      this.filtro$.next(null);
      return;
    }
    this.pollingAtivo.set(true);
    this.carregando.set(true);
    this.filtro$.next({ eleicaoId, cargo: this.cargoFixo() ?? this.cargoSelecionado() });
  }

  private consultar(filtro: FiltroApuracao): Observable<ResultadoConsulta> {
    return this.apuracao.parcial(filtro.eleicaoId, filtro.cargo).pipe(
      map((dados): ResultadoConsulta => ({ dados })),
      catchError((erro: ErroApi) =>
        of<ResultadoConsulta>({
          erro: erro.mensagem || 'Não foi possível atualizar a apuração. Tentando novamente...',
          definitivo: STATUS_DEFINITIVOS.includes(erro.status),
        }),
      ),
    );
  }

  private aplicarResultado(resultado: ResultadoConsulta): void {
    // Quando o erro é definitivo, o polling para e o texto de atualização automática deve sumir.
    this.pollingAtivo.set(!encerraPolling(resultado));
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
}

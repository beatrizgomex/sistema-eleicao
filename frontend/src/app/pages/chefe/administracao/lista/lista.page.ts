import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonRefresher,
  IonRefresherContent,
  IonSearchbar,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import type { Observable } from 'rxjs';
import { map } from 'rxjs';

import type { TipoCadastro } from '../../../../core/cadastro-tipos';
import { CARGO_DESCRICAO, TIPOS, tipoValido } from '../../../../core/cadastro-tipos';
import type { Candidato, Eleitor, ErroApi, Partido } from '../../../../core/models/models';
import { CandidatoService } from '../../../../core/services/candidato.service';
import { EleitorService } from '../../../../core/services/eleitor.service';
import { PartidoService } from '../../../../core/services/partido.service';
import { SeletorCargoComponent } from '../../../../shared/components/seletor-cargo/seletor-cargo.component';

interface ItemLista {
  id: number;
  titulo: string;
  detalhe: string;
  cargo?: string;
}

const semAcento = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

@Component({
  selector: 'app-lista',
  templateUrl: './lista.page.html',
  styleUrls: ['./lista.page.scss'],
  imports: [
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonSpinner,
    IonTitle,
    IonToolbar,
    SeletorCargoComponent,
  ],
})
export class ListaPage {
  private router = inject(Router);
  private eleitores = inject(EleitorService);
  private candidatos = inject(CandidatoService);
  private partidos = inject(PartidoService);

  tipo = input.required<string>();
  tipoAtual = computed<TipoCadastro | null>(() => {
    const t = this.tipo();
    return tipoValido(t) ? t : null;
  });
  info = computed(() => TIPOS[this.tipoAtual() ?? 'eleitor']);

  itens = signal<ItemLista[]>([]);
  carregando = signal(false);
  erro = signal('');
  busca = signal('');
  filtroCargo = signal('');

  filtrados = computed(() => {
    const termo = semAcento(this.busca().trim());
    const cargo = this.filtroCargo();
    return this.itens().filter(
      (i) => (!cargo || i.cargo === cargo) && (!termo || semAcento(`${i.titulo} ${i.detalhe}`).includes(termo)),
    );
  });
  temFiltro = computed(() => !!this.busca().trim() || !!this.filtroCargo());

  /** Roda toda vez que a tela aparece, então a lista volta atualizada depois de editar/excluir. */
  ionViewWillEnter(): void {
    if (!this.tipoAtual()) {
      this.router.navigateByUrl('/chefe/administracao/alterar');
      return;
    }
    this.carregar();
  }

  carregar(aoTerminar?: () => void): void {
    this.carregando.set(true);
    this.erro.set('');
    this.requisicao().subscribe({
      next: (lista) => {
        this.itens.set(lista);
        this.carregando.set(false);
        aoTerminar?.();
      },
      error: (e: ErroApi) => {
        this.erro.set(e.mensagem);
        this.carregando.set(false);
        aoTerminar?.();
      },
    });
  }

  atualizar(evento: CustomEvent): void {
    this.carregar(() => (evento.target as HTMLIonRefresherElement).complete());
  }

  aoDigitar(evento: Event): void {
    this.busca.set(((evento as CustomEvent).detail.value ?? '') as string);
  }

  limparFiltros(): void {
    this.busca.set('');
    this.filtroCargo.set('');
  }

  abrir(item: ItemLista): void {
    this.router.navigateByUrl(`/chefe/administracao/alterar/${this.tipoAtual()}/${item.id}`);
  }

  irCadastrar(): void {
    this.router.navigateByUrl(`/chefe/administracao/cadastrar/${this.tipoAtual()}`);
  }

  private requisicao(): Observable<ItemLista[]> {
    switch (this.tipoAtual()) {
      case 'eleitor':
        return this.eleitores
          .listar()
          .pipe(
            map((l: Eleitor[]) => l.map((e) => ({ id: e.id, titulo: e.nome, detalhe: `Documento ${e.documento}` }))),
          );
      case 'partido':
        return this.partidos
          .listar()
          .pipe(map((l: Partido[]) => l.map((p) => ({ id: p.id, titulo: p.sigla, detalhe: p.nome }))));
      default:
        return this.candidatos.listar().pipe(
          map((l: Candidato[]) =>
            l.map((c) => ({
              id: c.id,
              titulo: c.nome,
              detalhe: `Número ${c.numero}, ${c.partidoSigla}, ${CARGO_DESCRICAO[c.cargo]}`,
              cargo: c.cargo,
            })),
          ),
        );
    }
  }
}

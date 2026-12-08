import type { OnInit } from '@angular/core';
import { Component, computed, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
  ToastController,
} from '@ionic/angular';
import type { Observable } from 'rxjs';
import { finalize, forkJoin } from 'rxjs';

import type { TipoCadastro } from '../../../../core/cadastro-tipos';
import { TIPOS, tipoValido } from '../../../../core/cadastro-tipos';
import type { Cargo } from '../../../../core/enums';
import { Turno } from '../../../../core/enums';
import type { ErroApi, Eleicao, Partido } from '../../../../core/models/models';
import { CandidatoService } from '../../../../core/services/candidato.service';
import { EleitorService } from '../../../../core/services/eleitor.service';
import { PartidoService } from '../../../../core/services/partido.service';
import { FormCampoComponent } from '../../../../shared/components/form-campo/form-campo.component';
import { SeletorCargoComponent } from '../../../../shared/components/seletor-cargo/seletor-cargo.component';

type Campo = 'nome' | 'documento' | 'login' | 'senha' | 'numero' | 'cargo' | 'partidoId' | 'eleicaoId' | 'sigla';

/**
 * Um único formulário para os três cadastros.
 * - /cadastrar/:tipo      -> cria
 * - /alterar/:tipo/:id    -> edita e exclui
 */
@Component({
  selector: 'app-formulario',
  templateUrl: './formulario.page.html',
  styleUrls: ['./formulario.page.scss'],
  imports: [
    ReactiveFormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTitle,
    IonToolbar,
    FormCampoComponent,
    SeletorCargoComponent,
  ],
})
export class FormularioPage implements OnInit {
  private router = inject(Router);
  private nav = inject(NavController);
  private alertas = inject(AlertController);
  private toasts = inject(ToastController);
  private eleitores = inject(EleitorService);
  private candidatos = inject(CandidatoService);
  private partidos = inject(PartidoService);

  tipo = input.required<string>();
  id = input<string>();

  tipoAtual = computed<TipoCadastro | null>(() => {
    const t = this.tipo();
    return tipoValido(t) ? t : null;
  });
  info = computed(() => TIPOS[this.tipoAtual() ?? 'eleitor']);
  editando = computed(() => !!this.id());
  titulo = computed(() => `${this.editando() ? 'Alterar' : 'Cadastrar'} ${this.info().singular.toLowerCase()}`);
  pergunta = computed(() => {
    if (this.editando()) return 'O que você quer mudar?';
    switch (this.tipoAtual()) {
      case 'candidato':
        return 'Quem vai concorrer?';
      case 'partido':
        return 'Qual partido vai entrar?';
      default:
        return 'Quem vai votar?';
    }
  });

  form = new FormGroup({
    nome: new FormControl('', { nonNullable: true }),
    documento: new FormControl('', { nonNullable: true }),
    login: new FormControl('', { nonNullable: true }),
    senha: new FormControl('', { nonNullable: true }),
    numero: new FormControl<number | null>(null),
    cargo: new FormControl('', { nonNullable: true }),
    partidoId: new FormControl<number | null>(null),
    eleicaoId: new FormControl<number | null>(null),
    sigla: new FormControl('', { nonNullable: true }),
  });

  partidosOpcoes = signal<Partido[]>([]);
  eleicoesOpcoes = signal<Eleicao[]>([]);
  campos = signal<Set<Campo>>(new Set());
  carregando = signal(false);
  salvando = signal(false);
  erro = signal('');
  faltaDependencia = signal('');

  ngOnInit(): void {
    if (!this.tipoAtual()) {
      this.router.navigateByUrl('/chefe/administracao');
      return;
    }
    this.configurar();
    this.carregarDados();
  }

  mostra(campo: Campo): boolean {
    return this.campos().has(campo);
  }

  /** Quais campos aparecem e quais são obrigatórios em cada tela. */
  private configurar() {
    const editando = this.editando();
    const tipo = this.tipoAtual()!;

    let editaveis: Campo[];
    let leitura: Campo[] = [];
    if (tipo === 'eleitor') {
      editaveis = editando ? ['nome', 'documento'] : ['nome', 'documento', 'login', 'senha'];
    } else if (tipo === 'partido') {
      editaveis = ['sigla', 'nome'];
    } else if (editando) {
      editaveis = ['nome', 'partidoId'];
      leitura = ['numero', 'cargo', 'eleicaoId'];
    } else {
      editaveis = ['nome', 'numero', 'cargo', 'partidoId', 'eleicaoId', 'login', 'senha'];
    }

    this.campos.set(new Set([...editaveis, ...leitura]));

    for (const nome of Object.keys(this.form.controls) as Campo[]) {
      const c = this.form.controls[nome] as FormControl;
      c.clearValidators();
      if (editaveis.includes(nome)) {
        c.enable({ emitEvent: false });
        const regras = [Validators.required];
        if (nome === 'numero') regras.push(Validators.min(1), Validators.pattern(/^\d+$/));
        c.setValidators(regras);
      } else {
        c.disable({ emitEvent: false });
      }
      c.updateValueAndValidity({ emitEvent: false });
    }
  }

  private carregarDados() {
    const tipo = this.tipoAtual()!;
    const precisaOpcoes = tipo === 'candidato';
    const id = this.id() ? Number(this.id()) : null;

    this.carregando.set(true);
    const falhou = (e: ErroApi) => {
      this.erro.set(e.mensagem);
      this.carregando.set(false);
    };

    const aposOpcoes = () => {
      if (id === null) {
        this.carregando.set(false);
        return;
      }
      this.buscarExistente(id)
        .pipe(finalize(() => this.carregando.set(false)))
        .subscribe({
          next: (dados) => this.form.patchValue(dados as never),
          error: (e: ErroApi) => this.erro.set(e.mensagem),
        });
    };

    if (!precisaOpcoes) {
      aposOpcoes();
      return;
    }

    forkJoin({ partidos: this.partidos.listar(), eleicoes: this.candidatos.listarEleicoes() }).subscribe({
      next: ({ partidos, eleicoes }) => {
        this.partidosOpcoes.set(partidos);
        this.eleicoesOpcoes.set(eleicoes);
        if (!this.editando()) {
          if (partidos.length === 0) this.faltaDependencia.set('Cadastre um partido antes de cadastrar candidatos.');
          else if (eleicoes.length === 0)
            this.faltaDependencia.set('Cadastre uma eleição antes de cadastrar candidatos.');
        }
        aposOpcoes();
      },
      error: falhou,
    });
  }

  private buscarExistente(id: number): Observable<unknown> {
    switch (this.tipoAtual()) {
      case 'eleitor':
        return this.eleitores.buscar(id);
      case 'partido':
        return this.partidos.buscar(id);
      default:
        return this.candidatos.buscar(id);
    }
  }

  rotuloEleicao(e: Eleicao): string {
    const [ano, mes, dia] = e.data.split('-');
    const turno = e.turno === Turno.PRIMEIRO ? '1º turno' : '2º turno';
    return `${dia}/${mes}/${ano}, ${turno} (${e.situacao.toLowerCase()})`;
  }

  irParaPartidos(): void {
    this.router.navigateByUrl('/chefe/administracao/cadastrar/partido');
  }

  salvar(): void {
    this.erro.set('');
    if (this.faltaDependencia()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erro.set('Confira os campos destacados.');
      return;
    }

    this.salvando.set(true);
    this.montarRequisicao()
      .pipe(finalize(() => this.salvando.set(false)))
      .subscribe({
        next: () => this.aoSalvar(),
        error: (e: ErroApi) => this.aoFalhar(e),
      });
  }

  private montarRequisicao(): Observable<unknown> {
    const v = this.form.getRawValue();
    const id = this.id() ? Number(this.id()) : null;

    switch (this.tipoAtual()) {
      case 'eleitor':
        return id === null
          ? this.eleitores.cadastrar({
              nome: v.nome.trim(),
              documento: v.documento.trim(),
              login: v.login.trim(),
              senha: v.senha,
            })
          : this.eleitores.atualizar(id, { nome: v.nome.trim(), documento: v.documento.trim() });
      case 'partido':
        return id === null
          ? this.partidos.cadastrar({ sigla: v.sigla.trim(), nome: v.nome.trim() })
          : this.partidos.atualizar(id, { sigla: v.sigla.trim(), nome: v.nome.trim() });
      default:
        return id === null
          ? this.candidatos.cadastrar({
              nome: v.nome.trim(),
              numero: Number(v.numero),
              cargo: v.cargo as Cargo,
              partidoId: Number(v.partidoId),
              eleicaoId: Number(v.eleicaoId),
              login: v.login.trim(),
              senha: v.senha,
            })
          : this.candidatos.atualizar(id, { nome: v.nome.trim(), partidoId: Number(v.partidoId) });
    }
  }

  private async aoSalvar() {
    if (this.editando()) {
      await this.avisar('Alterações salvas.');
      this.nav.navigateBack(`/chefe/administracao/alterar/${this.tipoAtual()}`);
    } else {
      await this.avisar(`${this.info().singular} cadastrado.`);
      this.form.reset();
      this.configurar();
    }
  }

  /** Mostra a mensagem do back e destaca o campo que causou o conflito (409). */
  private aoFalhar(e: ErroApi) {
    const texto = e.mensagem.toLowerCase();
    const campo: Campo | null =
      e.status !== 409
        ? null
        : texto.includes('documento')
          ? 'documento'
          : texto.includes('sigla')
            ? 'sigla'
            : texto.includes('login')
              ? 'login'
              : texto.includes('número')
                ? 'numero'
                : null;

    if (campo) {
      // A mensagem aparece no próprio campo, então não repetimos no rodapé.
      const c = this.form.controls[campo];
      c.setErrors({ servidor: e.mensagem });
      c.markAsTouched();
    } else {
      this.erro.set(e.mensagem);
    }
  }

  async confirmarExclusao(): Promise<void> {
    this.erro.set('');
    const alerta = await this.alertas.create({
      header: `Excluir ${this.info().singular.toLowerCase()}?`,
      message: 'Isso não pode ser desfeito.',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Excluir', role: 'confirm' },
      ],
    });
    await alerta.present();
    const { role } = await alerta.onDidDismiss();
    if (role === 'confirm') this.excluir();
  }

  private excluir() {
    const id = Number(this.id());
    const req: Observable<unknown> =
      this.tipoAtual() === 'eleitor'
        ? this.eleitores.excluir(id)
        : this.tipoAtual() === 'partido'
          ? this.partidos.excluir(id)
          : this.candidatos.excluir(id);

    this.salvando.set(true);
    req.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: async () => {
        await this.avisar(`${this.info().singular} excluído.`);
        this.nav.navigateBack(`/chefe/administracao/alterar/${this.tipoAtual()}`);
      },
      error: (e: ErroApi) => this.erro.set(e.mensagem),
    });
  }

  private async avisar(mensagem: string) {
    const toast = await this.toasts.create({ message: mensagem, duration: 2200, position: 'top' });
    await toast.present();
  }
}

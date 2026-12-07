import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError, Subject } from 'rxjs';

import { EleicaoPage } from './eleicao.page';
import { EleicaoService } from '../../../core/services/eleicao.service';
import type { Eleicao } from '../../../core/models/models';
import { SituacaoEleicao, Turno } from '../../../core/enums';

describe('EleicaoPage', () => {
  let component: EleicaoPage;
  let fixture: ComponentFixture<EleicaoPage>;

  const agendada: Eleicao = {
    id: 1,
    data: '2026-12-07',
    turno: Turno.PRIMEIRO,
    horaAbertura: '08:00',
    horaEncerramento: '17:00',
    situacao: SituacaoEleicao.AGENDADA,
  };

  const aberta: Eleicao = {
    ...agendada,
    id: 2,
    situacao: SituacaoEleicao.ABERTA,
  };

  const encerrada: Eleicao = {
    ...agendada,
    id: 3,
    situacao: SituacaoEleicao.ENCERRADA,
  };

  const serviceMock = {
    listar: vi.fn(),
    abrir: vi.fn(),
    encerrar: vi.fn(),
  };

  const alertaMock = {
    present: vi.fn(),
    onDidDismiss: vi.fn(),
  };

  const alertControllerMock = {
    create: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    serviceMock.listar.mockReturnValue(
      of([agendada, aberta, encerrada]),
    );

    serviceMock.abrir.mockReturnValue(
      of({
        ...agendada,
        situacao: SituacaoEleicao.ABERTA,
      }),
    );

    serviceMock.encerrar.mockReturnValue(
      of({
        ...aberta,
        situacao: SituacaoEleicao.ENCERRADA,
      }),
    );

    alertaMock.present.mockResolvedValue(undefined);

    alertaMock.onDidDismiss.mockResolvedValue({
      role: 'confirm',
    });

    alertControllerMock.create.mockResolvedValue(
      alertaMock,
    );

    await TestBed.configureTestingModule({
      imports: [EleicaoPage],
      providers: [
        provideRouter([]),
        {
          provide: EleicaoService,
          useValue: serviceMock,
        },
        {
          provide: AlertController,
          useValue: alertControllerMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EleicaoPage);
    component = fixture.componentInstance;
  });

  it('deve criar a pagina', () => {
    expect(component).toBeTruthy();
  });

  it('deve carregar as eleicoes ao entrar na pagina', () => {
    component.ionViewWillEnter();

    expect(serviceMock.listar).toHaveBeenCalledTimes(1);

    expect(component.eleicoes()).toEqual([
      agendada,
      aberta,
      encerrada,
    ]);

    expect(component.carregando()).toBe(false);
  });

  it('deve tratar uma lista vazia', () => {
    serviceMock.listar.mockReturnValue(of([]));

    component.carregar();

    expect(component.eleicoes()).toEqual([]);
    expect(component.carregando()).toBe(false);
    expect(component.erro()).toBe('');
  });

  it('deve exibir erro ao falhar o carregamento', () => {
    serviceMock.listar.mockReturnValue(
      throwError(() => ({
        status: 500,
        mensagem: 'Erro ao consultar eleicoes',
      })),
    );

    component.carregar();

    expect(component.erro()).toBe(
      'Erro ao consultar eleicoes',
    );

    expect(component.carregando()).toBe(false);
  });

  it('deve abrir o formulario de cadastro', () => {
    component.abrirFormulario();

    expect(component.exibirFormulario()).toBe(true);
    expect(component.eleicaoSelecionada()).toBeNull();
  });

  it('deve permitir editar uma eleicao agendada', () => {
    component.editarEleicao(agendada);

    expect(component.exibirFormulario()).toBe(true);

    expect(component.eleicaoSelecionada()).toEqual(
      agendada,
    );
  });

  it('deve impedir a edicao de uma eleicao aberta', () => {
    component.editarEleicao(aberta);

    expect(component.exibirFormulario()).toBe(false);
    expect(component.eleicaoSelecionada()).toBeNull();
  });

  it('deve impedir a edicao de uma eleicao encerrada', () => {
    component.editarEleicao(encerrada);

    expect(component.exibirFormulario()).toBe(false);
    expect(component.eleicaoSelecionada()).toBeNull();
  });

  it('deve fechar o formulario e limpar a selecao', () => {
    component.editarEleicao(agendada);

    component.fecharFormulario();

    expect(component.exibirFormulario()).toBe(false);
    expect(component.eleicaoSelecionada()).toBeNull();
  });

  it('deve atualizar a listagem depois de salvar', () => {
    component.abrirFormulario();

    component.aoSalvar();

    expect(component.exibirFormulario()).toBe(false);
    expect(serviceMock.listar).toHaveBeenCalledTimes(1);
  });

  it('deve abrir uma eleicao apos a confirmacao', async () => {
    await component.confirmarAbertura(agendada);

    expect(alertControllerMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Confirmar abertura',
      }),
    );

    expect(serviceMock.abrir).toHaveBeenCalledWith(1);
    expect(serviceMock.listar).toHaveBeenCalledTimes(1);
    expect(component.processando()).toBeNull();
  });

  it('nao deve abrir uma eleicao quando o usuario cancelar', async () => {
    alertaMock.onDidDismiss.mockResolvedValue({
      role: 'cancel',
    });

    await component.confirmarAbertura(agendada);

    expect(serviceMock.abrir).not.toHaveBeenCalled();
    expect(component.processando()).toBeNull();
  });

  it('deve impedir a abertura de uma eleicao encerrada', async () => {
    await component.confirmarAbertura(encerrada);

    expect(serviceMock.abrir).not.toHaveBeenCalled();

    expect(
      alertControllerMock.create,
    ).not.toHaveBeenCalled();
  });

  it('deve encerrar uma eleicao apos a confirmacao', async () => {
    await component.confirmarEncerramento(aberta);

    expect(alertControllerMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Confirmar encerramento',
      }),
    );

    expect(serviceMock.encerrar).toHaveBeenCalledWith(2);
    expect(serviceMock.listar).toHaveBeenCalledTimes(1);
    expect(component.processando()).toBeNull();
  });

  it('nao deve encerrar uma eleicao quando o usuario cancelar', async () => {
    alertaMock.onDidDismiss.mockResolvedValue({
      role: 'cancel',
    });

    await component.confirmarEncerramento(aberta);

    expect(serviceMock.encerrar).not.toHaveBeenCalled();
    expect(component.processando()).toBeNull();
  });

  it('deve impedir o encerramento de uma eleicao agendada', async () => {
    await component.confirmarEncerramento(agendada);

    expect(serviceMock.encerrar).not.toHaveBeenCalled();

    expect(
      alertControllerMock.create,
    ).not.toHaveBeenCalled();
  });

  it('deve exibir a mensagem de erro 409 da abertura', async () => {
    const mensagem =
      'Eleicao fora do horario permitido para abertura';

    serviceMock.abrir.mockReturnValue(
      throwError(() => ({
        status: 409,
        mensagem,
      })),
    );

    await component.confirmarAbertura(agendada);

    expect(alertControllerMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Não foi possível abrir a eleição',
        message: mensagem,
      }),
    );

    expect(component.processando()).toBeNull();
    expect(serviceMock.listar).not.toHaveBeenCalled();
  });

  it('deve exibir a mensagem de erro 409 do encerramento', async () => {
    const mensagem =
      'Transicao de situacao nao permitida';

    serviceMock.encerrar.mockReturnValue(
      throwError(() => ({
        status: 409,
        mensagem,
      })),
    );

    await component.confirmarEncerramento(aberta);

    expect(alertControllerMock.create).toHaveBeenCalledWith(
      expect.objectContaining({
        header: 'Não foi possível encerrar a eleição',
        message: mensagem,
      }),
    );

    expect(component.processando()).toBeNull();
    expect(serviceMock.listar).not.toHaveBeenCalled();
  });

  it('deve impedir operacoes simultaneas', async () => {
    const resposta = new Subject<Eleicao>();

    serviceMock.abrir.mockReturnValue(resposta);

    await component.confirmarAbertura(agendada);

    expect(component.processando()).toBe(1);
    expect(component.acaoAtual()).toBe('abrir');

    await component.confirmarEncerramento(aberta);

    expect(serviceMock.encerrar).not.toHaveBeenCalled();

    resposta.next({
      ...agendada,
      situacao: SituacaoEleicao.ABERTA,
    });

    resposta.complete();

    expect(component.processando()).toBeNull();
    expect(component.acaoAtual()).toBeNull();
  });

  it('deve exibir as eleicoes na interface', () => {
    component.carregar();

    fixture.detectChanges();

    const conteudo = fixture.nativeElement.textContent;

    expect(conteudo).toContain('Eleição #1');
    expect(conteudo).toContain('Eleição #2');
    expect(conteudo).toContain('Eleição #3');

    expect(conteudo).toContain('AGENDADA');
    expect(conteudo).toContain('ABERTA');
    expect(conteudo).toContain('ENCERRADA');
  });
});
import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { of, throwError, Subject } from 'rxjs';

import { FormularioEleicaoComponent } from './formulario-eleicao.component';
import { EleicaoService } from '../../../../core/services/eleicao.service';
import type { Eleicao } from '../../../../core/models/models';
import { SituacaoEleicao, Turno } from '../../../../core/enums';

describe('FormularioEleicaoComponent', () => {
  let component: FormularioEleicaoComponent;
  let fixture: ComponentFixture<FormularioEleicaoComponent>;

  const dadosValidos = {
    data: '2026-12-07',
    turno: Turno.PRIMEIRO,
    horaAbertura: '08:00',
    horaEncerramento: '17:00',
  };

  const eleicao: Eleicao = {
    id: 1,
    ...dadosValidos,
    situacao: SituacaoEleicao.AGENDADA,
  };

  const serviceMock = {
    cadastrar: vi.fn(),
    atualizar: vi.fn(),
  };

  beforeEach(async () => {
    vi.resetAllMocks();

    serviceMock.cadastrar.mockReturnValue(of(eleicao));
    serviceMock.atualizar.mockReturnValue(of(eleicao));

    await TestBed.configureTestingModule({
      imports: [FormularioEleicaoComponent],
      providers: [
        {
          provide: EleicaoService,
          useValue: serviceMock,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(
      FormularioEleicaoComponent,
    );

    component = fixture.componentInstance;
  });

  function preencherFormulario() {
    component.dados = { ...dadosValidos };
  }

  it('deve criar o componente', () => {
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('deve cadastrar uma nova eleicao', () => {
    fixture.detectChanges();

    preencherFormulario();

    const salvo = vi.spyOn(component.salvo, 'emit');

    component.salvar();

    expect(serviceMock.cadastrar).toHaveBeenCalledWith(
      dadosValidos,
    );

    expect(serviceMock.atualizar).not.toHaveBeenCalled();
    expect(salvo).toHaveBeenCalledTimes(1);
    expect(component.salvando()).toBe(false);
  });

  it('deve preencher os campos durante a edicao', () => {
    fixture.componentRef.setInput('eleicao', eleicao);

    fixture.detectChanges();

    expect(component.dados).toEqual(dadosValidos);
  });

  it('deve atualizar uma eleicao existente', () => {
    fixture.componentRef.setInput('eleicao', eleicao);

    fixture.detectChanges();

    component.dados.horaEncerramento = '18:00';

    const salvo = vi.spyOn(component.salvo, 'emit');

    component.salvar();

    expect(serviceMock.atualizar).toHaveBeenCalledWith(
      1,
      {
        ...dadosValidos,
        horaEncerramento: '18:00',
      },
    );

    expect(serviceMock.cadastrar).not.toHaveBeenCalled();
    expect(salvo).toHaveBeenCalledTimes(1);
  });

  it('deve impedir o envio de campos obrigatorios vazios', () => {
    fixture.detectChanges();

    component.salvar();

    expect(component.erro()).toBe(
      'Preencha todos os campos.',
    );

    expect(serviceMock.cadastrar).not.toHaveBeenCalled();
  });

  it('deve impedir o cadastro com data invalida', () => {
    fixture.detectChanges();

    preencherFormulario();

    component.dados.data = '2026-02-30';

    component.salvar();

    expect(component.erro()).toBe(
      'Informe uma data válida.',
    );

    expect(serviceMock.cadastrar).not.toHaveBeenCalled();
  });

  it('deve impedir o cadastro com horario invalido', () => {
    fixture.detectChanges();

    preencherFormulario();

    component.dados.horaAbertura = '25:00';

    component.salvar();

    expect(component.erro()).toBe(
      'Informe horários válidos.',
    );

    expect(serviceMock.cadastrar).not.toHaveBeenCalled();
  });

  it('deve impedir encerramento anterior a abertura', () => {
    fixture.detectChanges();

    preencherFormulario();

    component.dados.horaEncerramento = '07:00';

    component.salvar();

    expect(component.erro()).toBe(
      'O horário de encerramento deve ser posterior ao horário de abertura.',
    );

    expect(serviceMock.cadastrar).not.toHaveBeenCalled();
  });

  it('deve impedir horarios de abertura e encerramento iguais', () => {
    fixture.detectChanges();

    preencherFormulario();

    component.dados.horaEncerramento = '08:00';

    component.salvar();

    expect(component.erro()).toBe(
      'O horário de encerramento deve ser posterior ao horário de abertura.',
    );

    expect(serviceMock.cadastrar).not.toHaveBeenCalled();
  });

  it('deve exibir a mensagem de erro retornada pela API', () => {
    fixture.detectChanges();

    preencherFormulario();

    const mensagem = 'Nao foi possivel cadastrar a eleicao';

    serviceMock.cadastrar.mockReturnValue(
      throwError(() => ({
        status: 409,
        mensagem,
      })),
    );

    const salvo = vi.spyOn(component.salvo, 'emit');

    component.salvar();

    expect(component.erro()).toBe(mensagem);
    expect(component.salvando()).toBe(false);
    expect(salvo).not.toHaveBeenCalled();
  });

  it('deve impedir envios duplicados durante o salvamento', () => {
    fixture.detectChanges();

    preencherFormulario();

    const resposta = new Subject<Eleicao>();

    serviceMock.cadastrar.mockReturnValue(resposta);

    component.salvar();

    expect(component.salvando()).toBe(true);

    component.salvar();

    expect(serviceMock.cadastrar).toHaveBeenCalledTimes(1);

    resposta.next(eleicao);
    resposta.complete();

    expect(component.salvando()).toBe(false);
  });

  it('deve emitir o evento de cancelamento', () => {
    fixture.detectChanges();

    const cancelado = vi.spyOn(
      component.cancelado,
      'emit',
    );

    component.cancelar();

    expect(cancelado).toHaveBeenCalledTimes(1);
    expect(serviceMock.cadastrar).not.toHaveBeenCalled();
    expect(serviceMock.atualizar).not.toHaveBeenCalled();
  });
});
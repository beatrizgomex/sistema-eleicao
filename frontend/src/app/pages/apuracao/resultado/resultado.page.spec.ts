import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import type { RefresherCustomEvent } from '@ionic/angular';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Cargo, SituacaoEleicao, Turno } from '../../../core/enums';
import type { ResultadoCargo } from '../../../core/models/apuracao.model';
import type { Eleicao, ErroApi } from '../../../core/models/models';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { EleicaoService } from '../../../core/services/eleicao.service';

import { ResultadoPage } from './resultado.page';

const eleicao: Eleicao = {
  id: 3,
  data: '2026-10-04',
  turno: Turno.PRIMEIRO,
  horaAbertura: '2026-10-04T08:00:00',
  horaEncerramento: '2026-10-04T17:00:00',
  situacao: SituacaoEleicao.ENCERRADA,
};

const empate: ResultadoCargo = {
  cargo: Cargo.GOVERNADOR,
  candidatos: [
    { id: 1, nome: 'Ana', votos: 5 },
    { id: 2, nome: 'Bruno', votos: 5 },
  ],
  brancos: 0,
  nulos: 1,
  vencedor: null,
  empate: true,
};

describe('ResultadoPage', () => {
  let fixture: ComponentFixture<ResultadoPage>;
  let apuracao: { resultado: ReturnType<typeof vi.fn> };
  let eleicoes: { listar: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    vi.useFakeTimers();
    apuracao = { resultado: vi.fn(() => of([empate])) };
    eleicoes = { listar: vi.fn(() => of([eleicao])) };

    await TestBed.configureTestingModule({
      imports: [ResultadoPage],
      providers: [
        { provide: ApuracaoService, useValue: apuracao },
        { provide: EleicaoService, useValue: eleicoes },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultadoPage);
    fixture.detectChanges();
    fixture.componentInstance.ionViewWillEnter();
  });

  afterEach(() => {
    fixture.destroy();
    vi.useRealTimers();
  });

  it('carrega o resultado da eleição encerrada uma única vez, sem polling', () => {
    vi.advanceTimersByTime(60000);

    expect(apuracao.resultado).toHaveBeenCalledTimes(1);
    expect(apuracao.resultado).toHaveBeenCalledWith(3);
  });

  it('exibe mensagem de empate quando não há vencedor', () => {
    fixture.detectChanges();

    expect(fixture.componentInstance.resultados()[0].empate).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Empate: não há vencedor');
  });

  it('exibe a mensagem retornada pelo backend quando o resultado ainda não está disponível (409)', () => {
    const erro: ErroApi = { status: 409, mensagem: 'Resultado disponível após o encerramento da eleição.' };
    apuracao.resultado.mockReturnValue(throwError(() => erro));
    fixture.componentInstance.selecionarEleicao(3);

    expect(fixture.componentInstance.erro()).toBe('Resultado disponível após o encerramento da eleição.');
  });

  it('pull-to-refresh consulta novamente e conclui o refresher', () => {
    const complete = vi.fn();

    fixture.componentInstance.atualizar({ detail: { complete } } as unknown as RefresherCustomEvent);

    expect(apuracao.resultado).toHaveBeenCalledTimes(2);
    expect(complete).toHaveBeenCalled();
  });

  it('escolhe automaticamente apenas a eleição encerrada, mesmo que uma aberta venha antes na lista', () => {
    const aberta: Eleicao = { ...eleicao, id: 9, situacao: SituacaoEleicao.ABERTA };
    eleicoes.listar.mockReturnValue(of([aberta, eleicao]));

    fixture.componentInstance.ionViewWillEnter();

    expect(apuracao.resultado).toHaveBeenLastCalledWith(3);
    expect(apuracao.resultado).not.toHaveBeenCalledWith(9);
  });

  it('não consulta o resultado quando só existe eleição aberta e mostra uma mensagem explicativa', () => {
    const aberta: Eleicao = { ...eleicao, id: 9, situacao: SituacaoEleicao.ABERTA };
    eleicoes.listar.mockReturnValue(of([aberta]));
    apuracao.resultado.mockClear();

    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();

    expect(apuracao.resultado).not.toHaveBeenCalled();
    expect(fixture.componentInstance.erro()).toContain('Ainda não há eleição encerrada');
    expect(fixture.nativeElement.textContent).toContain('Ainda não há eleição encerrada');
  });

  it('mostra mensagem de estado vazio quando não há nenhuma eleição cadastrada', () => {
    eleicoes.listar.mockReturnValue(of([]));
    apuracao.resultado.mockClear();

    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();

    expect(apuracao.resultado).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Nenhuma eleição cadastrada ainda');
  });

  it('mostra aviso quando a eleição encerrada ainda não tem resultados', () => {
    apuracao.resultado.mockReturnValue(of([]));

    fixture.componentInstance.selecionarEleicao(3);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Nenhum resultado disponível para esta eleição');
  });
});

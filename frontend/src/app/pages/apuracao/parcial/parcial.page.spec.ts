import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import type { RefresherCustomEvent } from '@ionic/angular';
import type { Observable } from 'rxjs';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Cargo, SituacaoEleicao, Turno } from '../../../core/enums';
import type { ApuracaoParcial } from '../../../core/models/apuracao.model';
import type { Eleicao, ErroApi } from '../../../core/models/models';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { EleicaoService } from '../../../core/services/eleicao.service';

import { INTERVALO_POLLING_MS, ParcialPage } from './parcial.page';

const eleicao: Eleicao = {
  id: 7,
  data: '2026-10-04',
  turno: Turno.PRIMEIRO,
  horaAbertura: '2026-10-04T08:00:00',
  horaEncerramento: '2026-10-04T17:00:00',
  situacao: SituacaoEleicao.ABERTA,
};

const parcial: ApuracaoParcial = {
  cargo: Cargo.PRESIDENTE,
  candidatos: [
    { id: 1, nome: 'Ana', votos: 4 },
    { id: 2, nome: 'Bruno', votos: 0 },
  ],
  brancos: 1,
  nulos: 2,
};

function erroApi(status: number, mensagem: string): ErroApi {
  return { status, mensagem };
}

describe('ParcialPage', () => {
  let fixture: ComponentFixture<ParcialPage>;
  let apuracao: { parcial: ReturnType<typeof vi.fn> };
  let eleicoes: { listar: ReturnType<typeof vi.fn> };

  function criar(cargoRota?: string): void {
    fixture = TestBed.createComponent(ParcialPage);
    if (cargoRota !== undefined) {
      fixture.componentRef.setInput('cargo', cargoRota);
    }
    fixture.detectChanges();
    fixture.componentInstance.ionViewWillEnter();
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    apuracao = {
      parcial: vi.fn((): Observable<ApuracaoParcial> => of(parcial)),
    };
    eleicoes = { listar: vi.fn(() => of([eleicao])) };

    await TestBed.configureTestingModule({
      imports: [ParcialPage],
      providers: [
        { provide: ApuracaoService, useValue: apuracao },
        { provide: EleicaoService, useValue: eleicoes },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('seleciona a eleição ABERTA e consulta a parcial do cargo fixo da rota', () => {
    criar(Cargo.SENADOR);
    vi.advanceTimersByTime(0);

    expect(eleicoes.listar).toHaveBeenCalled();
    expect(apuracao.parcial).toHaveBeenCalledWith(7, Cargo.SENADOR);
    fixture.destroy();
  });

  it('repete a consulta a cada intervalo de polling e para ao ser destruída', () => {
    criar(Cargo.PRESIDENTE);
    vi.advanceTimersByTime(0);
    expect(apuracao.parcial).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(INTERVALO_POLLING_MS);
    expect(apuracao.parcial).toHaveBeenCalledTimes(2);

    fixture.destroy();
    vi.advanceTimersByTime(INTERVALO_POLLING_MS * 3);
    expect(apuracao.parcial).toHaveBeenCalledTimes(2);
  });

  it.each([403, 404, 409])('interrompe o polling após erro definitivo %i', (status) => {
    apuracao.parcial.mockReturnValue(throwError(() => erroApi(status, 'Mensagem do backend')));
    criar(Cargo.PRESIDENTE);
    vi.advanceTimersByTime(0);
    vi.advanceTimersByTime(INTERVALO_POLLING_MS * 3);

    expect(apuracao.parcial).toHaveBeenCalledTimes(1);
    expect(fixture.componentInstance.erro()).toBe('Mensagem do backend');
    fixture.destroy();
  });

  it('mantém o polling após erro transitório', () => {
    apuracao.parcial.mockReturnValue(throwError(() => erroApi(500, '')));
    criar(Cargo.PRESIDENTE);
    vi.advanceTimersByTime(0);
    vi.advanceTimersByTime(INTERVALO_POLLING_MS);

    expect(apuracao.parcial).toHaveBeenCalledTimes(2);
    fixture.destroy();
  });

  it('exibe a mensagem retornada pelo backend quando a eleição não está aberta (409)', () => {
    apuracao.parcial.mockReturnValue(
      throwError(() => erroApi(409, 'A apuração parcial só fica disponível com a eleição ABERTA')),
    );
    criar(Cargo.PRESIDENTE);
    vi.advanceTimersByTime(0);
    fixture.detectChanges();

    expect(fixture.componentInstance.erro()).toBe('A apuração parcial só fica disponível com a eleição ABERTA');
    fixture.destroy();
  });

  it('pull-to-refresh dispara nova consulta imediatamente e conclui o refresher', () => {
    criar(Cargo.PRESIDENTE);
    vi.advanceTimersByTime(0);
    const complete = vi.fn();

    fixture.componentInstance.atualizar({ detail: { complete } } as unknown as RefresherCustomEvent);
    vi.advanceTimersByTime(0);

    expect(apuracao.parcial).toHaveBeenCalledTimes(2);
    expect(complete).toHaveBeenCalled();
    fixture.destroy();
  });

  it('mostra o rótulo da eleição com data, turno e situação', () => {
    criar(Cargo.PRESIDENTE);
    fixture.detectChanges();

    const opcao = fixture.nativeElement.querySelector('ion-select-option') as HTMLElement;
    expect(opcao.textContent).toContain('04/10/2026');
    expect(opcao.textContent).toContain('1º turno');
    expect(opcao.textContent).toContain('ABERTA');
    fixture.destroy();
  });

  it('mostra mensagem de estado vazio e não consulta a parcial quando não há eleições', () => {
    eleicoes.listar.mockReturnValue(of([]));
    criar(Cargo.PRESIDENTE);
    fixture.detectChanges();

    expect(apuracao.parcial).not.toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('Nenhuma eleição cadastrada ainda');
    fixture.destroy();
  });

  it('mostra o aviso de atualização automática enquanto o polling está ativo e o esconde após erro definitivo', () => {
    apuracao.parcial.mockReturnValueOnce(of(parcial)).mockReturnValue(throwError(() => erroApi(403, 'Acesso negado')));
    criar(Cargo.PRESIDENTE);
    vi.advanceTimersByTime(0);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('atualização a cada 5 segundos');

    vi.advanceTimersByTime(INTERVALO_POLLING_MS);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).not.toContain('atualização a cada 5 segundos');
    fixture.destroy();
  });
});

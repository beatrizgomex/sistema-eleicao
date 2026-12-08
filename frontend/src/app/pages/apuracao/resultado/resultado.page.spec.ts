import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RefresherCustomEvent } from '@ionic/angular';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Cargo, SituacaoEleicao, Turno } from '../../../core/enums';
import { EleicaoResumo, ResultadoCargo } from '../../../core/models/apuracao.model';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { ResultadoPage } from './resultado.page';

const eleicao: EleicaoResumo = {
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
  let apuracao: { listarEleicoes: ReturnType<typeof vi.fn>; resultado: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    apuracao = {
      listarEleicoes: vi.fn(() => of([eleicao])),
      resultado: vi.fn(() => of([empate])),
    };

    await TestBed.configureTestingModule({
      imports: [ResultadoPage],
      providers: [{ provide: ApuracaoService, useValue: apuracao }],
    }).compileComponents();

    fixture = TestBed.createComponent(ResultadoPage);
    fixture.detectChanges();
  });

  it('carrega o resultado da eleição encerrada uma única vez, sem polling', fakeAsync(() => {
    tick(60000);

    expect(apuracao.resultado).toHaveBeenCalledTimes(1);
    expect(apuracao.resultado).toHaveBeenCalledWith(3);
    fixture.destroy();
  }));

  it('exibe mensagem de empate quando não há vencedor', fakeAsync(() => {
    tick();
    fixture.detectChanges();

    expect(fixture.componentInstance.resultados()[0].empate).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Empate: não há vencedor');
    fixture.destroy();
  }));

  it('exibe orientação quando o resultado ainda não está disponível (409)', fakeAsync(() => {
    apuracao.resultado.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 409 })));
    fixture.componentInstance.selecionarEleicao(3);
    tick();

    expect(fixture.componentInstance.erro()).toBe('Resultado disponível após o encerramento da eleição.');
    fixture.destroy();
  }));

  it('pull-to-refresh consulta novamente e conclui o refresher', fakeAsync(() => {
    tick();
    const complete = vi.fn();

    fixture.componentInstance.atualizar({ detail: { complete } } as unknown as RefresherCustomEvent);
    tick();

    expect(apuracao.resultado).toHaveBeenCalledTimes(2);
    expect(complete).toHaveBeenCalled();
    fixture.destroy();
  }));
});


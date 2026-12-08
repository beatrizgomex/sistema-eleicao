import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { RefresherCustomEvent } from '@ionic/angular';
import { Observable, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Cargo, SituacaoEleicao, Turno } from '../../../core/enums';
import { ApuracaoParcial, EleicaoResumo } from '../../../core/models/apuracao.model';
import { ApuracaoService } from '../../../core/services/apuracao.service';
import { INTERVALO_POLLING_MS, ParcialPage } from './parcial.page';

const eleicao: EleicaoResumo = {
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

describe('ParcialPage', () => {
  let fixture: ComponentFixture<ParcialPage>;
  let apuracao: { listarEleicoes: ReturnType<typeof vi.fn>; parcial: ReturnType<typeof vi.fn> };

  function criar(cargoRota?: string): void {
    fixture = TestBed.createComponent(ParcialPage);
    if (cargoRota !== undefined) {
      fixture.componentRef.setInput('cargo', cargoRota);
    }
    fixture.detectChanges();
  }

  beforeEach(async () => {
    apuracao = {
      listarEleicoes: vi.fn(() => of([eleicao])),
      parcial: vi.fn((): Observable<ApuracaoParcial> => of(parcial)),
    };

    await TestBed.configureTestingModule({
      imports: [ParcialPage],
      providers: [{ provide: ApuracaoService, useValue: apuracao }],
    }).compileComponents();
  });

  it('seleciona a eleição ABERTA e consulta a parcial do cargo fixo da rota', fakeAsync(() => {
    criar(Cargo.SENADOR);
    tick();

    expect(apuracao.listarEleicoes).toHaveBeenCalled();
    expect(apuracao.parcial).toHaveBeenCalledWith(7, Cargo.SENADOR);
    fixture.destroy();
  }));

  it('repete a consulta a cada intervalo de polling e para ao ser destruída', fakeAsync(() => {
    criar(Cargo.PRESIDENTE);
    tick();
    expect(apuracao.parcial).toHaveBeenCalledTimes(1);

    tick(INTERVALO_POLLING_MS);
    expect(apuracao.parcial).toHaveBeenCalledTimes(2);

    fixture.destroy();
    tick(INTERVALO_POLLING_MS * 3);
    expect(apuracao.parcial).toHaveBeenCalledTimes(2);
  }));

  it('exibe mensagem específica quando a eleição não está aberta (409)', fakeAsync(() => {
    apuracao.parcial.mockReturnValue(throwError(() => new HttpErrorResponse({ status: 409 })));
    criar(Cargo.PRESIDENTE);
    tick();
    fixture.detectChanges();

    expect(fixture.componentInstance.erro()).toContain('eleição estiver aberta');
    fixture.destroy();
  }));

  it('pull-to-refresh dispara nova consulta imediatamente e conclui o refresher', fakeAsync(() => {
    criar(Cargo.PRESIDENTE);
    tick();
    const complete = vi.fn();

    fixture.componentInstance.atualizar({ detail: { complete } } as unknown as RefresherCustomEvent);
    tick();

    expect(apuracao.parcial).toHaveBeenCalledTimes(2);
    expect(complete).toHaveBeenCalled();
    fixture.destroy();
  }));
});


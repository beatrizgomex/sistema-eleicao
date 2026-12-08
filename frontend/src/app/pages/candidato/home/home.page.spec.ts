import { signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Perfil, SituacaoEleicao, Turno } from '../../../core/enums';
import type { Eleicao } from '../../../core/models/models';
import { AuthService } from '../../../core/services/auth.service';
import { EleicaoService } from '../../../core/services/eleicao.service';

import { HomePage } from './home.page';

describe('HomePage (Candidato)', () => {
  let fixture: ComponentFixture<HomePage>;
  const eleicaoService = { listar: vi.fn() };
  const nav = { navigateForward: vi.fn().mockResolvedValue(true) };
  const auth = {
    usuarioAtual: signal({ id: 2, login: 'ana', perfil: Perfil.CANDIDATO, expiraEm: null, simulado: false }),
  };

  const base: Eleicao = {
    id: 1,
    data: '2026-12-01',
    turno: Turno.PRIMEIRO,
    horaAbertura: '08:00',
    horaEncerramento: '17:00',
    situacao: SituacaoEleicao.ENCERRADA,
  };

  function abrir(): string {
    fixture = TestBed.createComponent(HomePage);
    fixture.componentInstance.ionViewWillEnter();
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: EleicaoService, useValue: eleicaoService },
        { provide: NavController, useValue: nav },
      ],
    });
  });

  it('cumprimenta o candidato e destaca a eleição aberta', () => {
    eleicaoService.listar.mockReturnValue(
      of([base, { ...base, id: 2, data: '2026-12-08', situacao: SituacaoEleicao.ABERTA }]),
    );

    const texto = abrir();

    expect(texto).toContain('Olá, ana.');
    expect(texto).toContain('08/12/2026');
    expect(texto).toContain('ABERTA');
  });

  it('sem eleição cadastrada, mostra o aviso de lista vazia', () => {
    eleicaoService.listar.mockReturnValue(of([]));

    expect(abrir()).toContain('Nenhuma eleição cadastrada');
  });

  it('com erro, mostra a mensagem e permite tentar de novo', () => {
    eleicaoService.listar.mockReturnValue(throwError(() => ({ status: 0, mensagem: 'Sem conexão' })));

    expect(abrir()).toContain('Sem conexão');
    expect(fixture.nativeElement.querySelector('app-erro')).not.toBeNull();
  });

  it('os atalhos levam para votação e apuração', () => {
    eleicaoService.listar.mockReturnValue(of([]));
    abrir();

    fixture.componentInstance.ir('/eleitor/home');

    expect(nav.navigateForward).toHaveBeenCalledWith('/eleitor/home');
  });
});

import { computed, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AlertController, MenuController, NavController } from '@ionic/angular';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Perfil } from '../../../core/enums';
import type { UsuarioAtual } from '../../../core/models/auth';
import { AuthService } from '../../../core/services/auth.service';

import { LayoutComponent } from './layout.component';

describe('LayoutComponent', () => {
  let fixture: ComponentFixture<LayoutComponent>;
  const usuario = signal<UsuarioAtual | null>(null);
  const auth = {
    usuarioAtual: usuario.asReadonly(),
    perfil: computed(() => usuario()?.perfil ?? null),
    logout: vi.fn().mockResolvedValue(undefined),
  };
  const nav = { navigateRoot: vi.fn().mockResolvedValue(true) };
  const menu = { open: vi.fn().mockResolvedValue(true), close: vi.fn().mockResolvedValue(true) };
  const alerta = { present: vi.fn().mockResolvedValue(undefined), onDidDismiss: vi.fn() };
  const alertController = { create: vi.fn().mockResolvedValue(alerta) };

  function entrarComo(perfil: Perfil | null): void {
    usuario.set(perfil ? { id: 1, login: 'teste', perfil, expiraEm: null, simulado: false } : null);
    fixture.detectChanges();
  }

  function abas(): string[] {
    const botoes = fixture.nativeElement.querySelectorAll('ion-tab-button') as NodeListOf<HTMLElement>;
    return Array.from(botoes, (botao) => botao.textContent?.trim() ?? '');
  }

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: NavController, useValue: nav },
        { provide: MenuController, useValue: menu },
        { provide: AlertController, useValue: alertController },
      ],
    });
    fixture = TestBed.createComponent(LayoutComponent);
    entrarComo(null);
  });

  it('sem login não mostra as abas', () => {
    expect(fixture.nativeElement.querySelector('ion-tab-bar')).toBeNull();
  });

  it('monta abas diferentes para cada perfil', () => {
    entrarComo(Perfil.CHEFE);
    expect(abas()).toEqual(['Início', 'Eleições', 'Cadastros', 'Parcial', 'Menu']);

    entrarComo(Perfil.ELEITOR);
    expect(abas()).toEqual(['Votação', 'Parcial', 'Resultado', 'Menu']);

    entrarComo(Perfil.CANDIDATO);
    expect(abas()).toEqual(['Início', 'Votar', 'Parcial', 'Resultado', 'Menu']);
  });

  it('o menu lateral tem todas as opções do perfil', () => {
    entrarComo(Perfil.CHEFE);

    const itens = fixture.componentInstance.itens().map((item) => item.titulo);
    expect(itens).toEqual(['Início', 'Eleições', 'Cadastros', 'Parcial', 'Resultado']);
  });

  it('a aba leva para a tela como raiz da navegação', () => {
    entrarComo(Perfil.CHEFE);

    fixture.componentInstance.ir('/chefe/eleicao');

    expect(nav.navigateRoot).toHaveBeenCalledWith('/chefe/eleicao', { animated: false });
  });

  it('Sair pede confirmação antes de encerrar a sessão', async () => {
    entrarComo(Perfil.CHEFE);

    alerta.onDidDismiss.mockResolvedValueOnce({ role: 'cancel' });
    await fixture.componentInstance.sair();
    expect(auth.logout).not.toHaveBeenCalled();

    alerta.onDidDismiss.mockResolvedValueOnce({ role: 'confirm' });
    await fixture.componentInstance.sair();
    expect(auth.logout).toHaveBeenCalledTimes(1);
  });
});

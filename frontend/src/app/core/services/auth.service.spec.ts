import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Preferences } from '@capacitor/preferences';
import { NavController } from '@ionic/angular';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { expiraEm, tokenDeTeste } from '../auth/jwt.testing';
import { Perfil } from '../enums';

import { AuthService, CHAVE_SESSAO_DEV, CHAVE_TOKEN } from './auth.service';
import { NotificacaoService } from './notificacao.service';

describe('AuthService', () => {
  const nav = { navigateRoot: vi.fn().mockResolvedValue(true) };
  const notificacao = { aviso: vi.fn().mockResolvedValue(undefined), erro: vi.fn().mockResolvedValue(undefined) };
  let http: HttpTestingController;

  function criarServico(): AuthService {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: NavController, useValue: nav },
        { provide: NotificacaoService, useValue: notificacao },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    return TestBed.inject(AuthService);
  }

  beforeEach(async () => {
    vi.clearAllMocks();
    await Preferences.clear();
  });

  afterEach(() => http?.verify());

  it('faz login em POST /auth/login, guarda o token e expõe o usuário atual', async () => {
    const auth = criarServico();
    await auth.aguardarSessao();
    const token = tokenDeTeste({ sub: 'maria', id: 5, perfil: 'ELEITOR', exp: expiraEm(60) });

    const resultado = firstValueFrom(auth.login('  maria ', 'segredo'));
    const req = http.expectOne((r) => r.url.endsWith('/auth/login'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ login: 'maria', senha: 'segredo' });
    req.flush({ token, tipo: 'Bearer', expiraEm: '2026-12-08T20:00:00Z', perfil: 'ELEITOR' });

    const usuario = await resultado;
    expect(usuario.perfil).toBe(Perfil.ELEITOR);
    expect(auth.usuarioAtual()?.login).toBe('maria');
    expect(auth.logado()).toBe(true);
    expect(auth.obterToken()).toBe(token);
    expect((await Preferences.get({ key: CHAVE_TOKEN })).value).toBe(token);
  });

  it('logout apaga a sessão salva e volta para o login', async () => {
    const auth = criarServico();
    await auth.aguardarSessao();
    const resultado = firstValueFrom(auth.login('chefe', 'x'));
    http
      .expectOne((r) => r.url.endsWith('/auth/login'))
      .flush({
        token: tokenDeTeste({ sub: 'chefe', id: 1, perfil: 'CHEFE' }),
        tipo: 'Bearer',
        expiraEm: '',
        perfil: 'CHEFE',
      });
    await resultado;

    await auth.logout();

    expect(auth.usuarioAtual()).toBeNull();
    expect(auth.obterToken()).toBeNull();
    expect((await Preferences.get({ key: CHAVE_TOKEN })).value).toBeNull();
    expect(nav.navigateRoot).toHaveBeenCalledWith('/login');
  });

  it('restaura a sessão salva quando o app abre', async () => {
    const token = tokenDeTeste({ sub: 'ana', id: 9, perfil: 'CANDIDATO', exp: expiraEm(30) });
    await Preferences.set({ key: CHAVE_TOKEN, value: token });

    const auth = criarServico();
    await auth.aguardarSessao();

    expect(auth.perfil()).toBe(Perfil.CANDIDATO);
    expect(auth.obterToken()).toBe(token);
  });

  it('descarta token salvo que já venceu', async () => {
    await Preferences.set({
      key: CHAVE_TOKEN,
      value: tokenDeTeste({ sub: 'ana', id: 9, perfil: 'CHEFE', exp: expiraEm(-1) }),
    });

    const auth = criarServico();
    await auth.aguardarSessao();

    expect(auth.logado()).toBe(false);
    expect((await Preferences.get({ key: CHAVE_TOKEN })).value).toBeNull();
  });

  it('no 401, encerra a sessão uma vez só, avisa e guarda a tela atual', async () => {
    await Preferences.set({ key: CHAVE_TOKEN, value: tokenDeTeste({ sub: 'chefe', id: 1, perfil: 'CHEFE' }) });
    const auth = criarServico();
    await auth.aguardarSessao();

    await Promise.all([auth.encerrarSessaoExpirada('/chefe/eleicao'), auth.encerrarSessaoExpirada('/chefe/eleicao')]);

    expect(auth.logado()).toBe(false);
    expect(notificacao.aviso).toHaveBeenCalledTimes(1);
    expect(nav.navigateRoot).toHaveBeenCalledTimes(1);
    expect(nav.navigateRoot).toHaveBeenCalledWith('/login', { queryParams: { voltarPara: '/chefe/eleicao' } });
  });

  it('modo dev: entra sem token com o perfil e o id escolhidos', async () => {
    const auth = criarServico();
    await auth.aguardarSessao();

    await auth.entrarModoDev(Perfil.ELEITOR, 3);

    expect(auth.usuarioAtual()).toMatchObject({ id: 3, perfil: Perfil.ELEITOR, simulado: true });
    expect(auth.obterToken()).toBeNull();
    expect((await Preferences.get({ key: CHAVE_SESSAO_DEV })).value).toContain('ELEITOR');
  });

  it('leva cada perfil para a sua home', () => {
    const auth = criarServico();

    expect(auth.homeDoPerfil(Perfil.CHEFE)).toBe('/chefe/home');
    expect(auth.homeDoPerfil(Perfil.ELEITOR)).toBe('/eleitor/home');
    expect(auth.homeDoPerfil(Perfil.CANDIDATO)).toBe('/candidato/home');
    expect(auth.homeDoPerfil(null)).toBe('/login');
  });
});

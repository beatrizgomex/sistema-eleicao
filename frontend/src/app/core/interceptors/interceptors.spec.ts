import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { environment } from '../../../environments/environment';
import { Perfil } from '../enums';
import type { UsuarioAtual } from '../models/auth';
import { AuthService } from '../services/auth.service';
import { NotificacaoService } from '../services/notificacao.service';

import { authInterceptor } from './auth.interceptor';
import { devInterceptor } from './dev.interceptor';
import type { ErroHttp } from './error.interceptor';
import { SEM_AVISO_DE_ERRO, errorInterceptor } from './error.interceptor';

describe('Interceptors', () => {
  const api = environment.apiUrl;
  let http: HttpClient;
  let controle: HttpTestingController;
  let token: string | null;
  const usuario = signal<UsuarioAtual | null>(null);
  const auth = {
    aguardarSessao: () => Promise.resolve(),
    obterToken: () => token,
    usuarioAtual: usuario,
    encerrarSessaoExpirada: vi.fn().mockResolvedValue(undefined),
  };
  const notificacao = { erro: vi.fn().mockResolvedValue(undefined) };

  beforeEach(() => {
    vi.clearAllMocks();
    token = null;
    usuario.set(null);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, devInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: AuthService, useValue: auth },
        { provide: NotificacaoService, useValue: notificacao },
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
  });

  /** Dispara a requisição e espera ela chegar ao "back" falso (os interceptors esperam a sessão). */
  async function enviar(url: string, opcoes: { context?: HttpContext } = {}) {
    const resposta = firstValueFrom(http.get(url, opcoes)).catch((e: ErroHttp) => e);
    await Promise.resolve();
    await Promise.resolve();
    return { req: controle.expectOne(url), resposta };
  }

  describe('token', () => {
    it('vai em toda requisição para a API', async () => {
      token = 'abc.def.ghi';
      const { req } = await enviar(`${api}/eleicoes`);

      expect(req.request.headers.get('Authorization')).toBe('Bearer abc.def.ghi');
      req.flush([]);
    });

    it('não vai no próprio login nem para outros endereços', async () => {
      token = 'abc.def.ghi';
      const login = await enviar(`${api}/auth/login`);
      expect(login.req.request.headers.has('Authorization')).toBe(false);
      login.req.flush({});

      const fora = await enviar('https://exemplo.com/dados');
      expect(fora.req.request.headers.has('Authorization')).toBe(false);
      fora.req.flush({});
    });
  });

  it.runIf(environment.modoDev)('modo dev: manda X-Usuario-Id e X-Perfil do usuário da sessão', async () => {
    usuario.set({ id: 4, login: 'dev', perfil: Perfil.CANDIDATO, expiraEm: null, simulado: true });
    const { req } = await enviar(`${api}/apuracao/parcial`);

    expect(req.request.headers.get('X-Usuario-Id')).toBe('4');
    expect(req.request.headers.get('X-Perfil')).toBe('CANDIDATO');
    req.flush({});
  });

  describe('erros', () => {
    it('entrega { status, mensagem } com a mensagem da API e deixa 409 para a tela', async () => {
      const { req, resposta } = await enviar(`${api}/eleicoes/1/abrir`);
      req.flush({ status: 409, message: 'Eleição fora do horário' }, { status: 409, statusText: 'Conflict' });

      const erro = (await resposta) as ErroHttp;
      expect(erro.status).toBe(409);
      expect(erro.mensagem).toBe('Eleição fora do horário');
      expect(erro.error).toEqual({ status: 409, message: 'Eleição fora do horário' });
      expect(notificacao.erro).not.toHaveBeenCalled();
    });

    it('sem conexão: mensagem clara e toast', async () => {
      const { req, resposta } = await enviar(`${api}/eleicoes`);
      req.error(new ProgressEvent('error'), { status: 0 });

      const erro = (await resposta) as ErroHttp;
      expect(erro.mensagem).toContain('Não foi possível conectar ao servidor');
      expect(notificacao.erro).toHaveBeenCalledWith(erro.mensagem);
    });

    it('401 fora do login: encerra a sessão e volta para o login', async () => {
      const { req, resposta } = await enviar(`${api}/eleicoes`);
      req.flush({ message: 'Token JWT inválido ou expirado' }, { status: 401, statusText: 'Unauthorized' });

      const erro = (await resposta) as ErroHttp;
      expect(erro.mensagem).toBe('Sua sessão expirou. Entre de novo.');
      expect(auth.encerrarSessaoExpirada).toHaveBeenCalled();
      expect(notificacao.erro).not.toHaveBeenCalled();
    });

    it('401 no login: mostra a mensagem da API e não mexe na sessão', async () => {
      const { req, resposta } = await enviar(`${api}/auth/login`);
      req.flush({ message: 'Login ou senha inválidos' }, { status: 401, statusText: 'Unauthorized' });

      const erro = (await resposta) as ErroHttp;
      expect(erro.mensagem).toBe('Login ou senha inválidos');
      expect(auth.encerrarSessaoExpirada).not.toHaveBeenCalled();
      expect(notificacao.erro).not.toHaveBeenCalled();
    });

    it('403 e 500 geram toast', async () => {
      const proibido = await enviar(`${api}/eleitores`);
      proibido.req.flush(
        { message: 'Acesso negado para o perfil do usuário autenticado' },
        { status: 403, statusText: 'Forbidden' },
      );
      expect(((await proibido.resposta) as ErroHttp).mensagem).toBe(
        'Acesso negado para o perfil do usuário autenticado',
      );

      const falha = await enviar(`${api}/partidos`);
      falha.req.flush({ message: 'could not execute statement' }, { status: 500, statusText: 'Server Error' });
      expect(((await falha.resposta) as ErroHttp).mensagem).toBe(
        'O servidor teve um problema ao responder. Tente de novo em instantes.',
      );

      expect(notificacao.erro).toHaveBeenCalledTimes(2);
    });

    it('SEM_AVISO_DE_ERRO desliga o toast da requisição', async () => {
      const { req, resposta } = await enviar(`${api}/apuracao/parcial`, {
        context: new HttpContext().set(SEM_AVISO_DE_ERRO, true),
      });
      req.error(new ProgressEvent('error'), { status: 0 });

      await resposta;
      expect(notificacao.erro).not.toHaveBeenCalled();
    });
  });
});

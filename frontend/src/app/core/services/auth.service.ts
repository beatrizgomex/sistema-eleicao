import { Injectable, computed, inject, signal } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { NavController } from '@ionic/angular';
import type { Observable } from 'rxjs';
import { from, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { ehPerfil, usuarioDoToken } from '../auth/jwt';
import type { Perfil } from '../enums';
import type { RespostaLogin, SolicitacaoLogin, UsuarioAtual } from '../models/auth';
import type { ErroApi } from '../models/models';
import { HOME_POR_PERFIL } from '../navegacao/perfis';

import { ApiService } from './api.service';
import { NotificacaoService } from './notificacao.service';

/** Chaves usadas no Capacitor Preferences (no navegador ele grava no localStorage). */
export const CHAVE_TOKEN = 'eleicao.token';
export const CHAVE_SESSAO_DEV = 'eleicao.sessao-dev';

/**
 * Sessão do usuário: login, logout e quem está logado (usuarioAtual).
 *
 * - O token JWT fica guardado no Capacitor Preferences, então a sessão continua
 *   depois de fechar e abrir o app, até o token expirar.
 * - O perfil sai do próprio token (ver core/auth/jwt.ts).
 * - Os guards e o authInterceptor leem a sessão por aqui.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = inject(ApiService);
  private nav = inject(NavController);
  private notificacao = inject(NotificacaoService);

  private token: string | null = null;
  private readonly usuario = signal<UsuarioAtual | null>(null);
  private encerrando = false;

  /** Usuário logado (ou null). É um signal: as telas e o menu atualizam sozinhos. */
  readonly usuarioAtual = this.usuario.asReadonly();
  readonly logado = computed(() => this.usuario() !== null);
  readonly perfil = computed(() => this.usuario()?.perfil ?? null);

  /** Lê a sessão salva uma única vez, quando o app abre. */
  private readonly sessaoRestaurada: Promise<void> = this.restaurarSessao();

  /** Guards e interceptors esperam a sessão salva ser lida antes de decidir. */
  aguardarSessao(): Promise<void> {
    return this.sessaoRestaurada;
  }

  obterToken(): string | null {
    return this.token;
  }

  /** POST /auth/login. Guarda o token e devolve o usuário (com o perfil) para a tela redirecionar. */
  login(login: string, senha: string): Observable<UsuarioAtual> {
    const corpo: SolicitacaoLogin = { login: login.trim(), senha };
    return this.api
      .post<RespostaLogin>('/auth/login', corpo)
      .pipe(switchMap((resposta) => from(this.iniciarSessao(resposta))));
  }

  /**
   * Só no modo dev (npm start): entra sem login, escolhendo perfil e id do usuário.
   * Não existe token; o devInterceptor manda X-Usuario-Id e X-Perfil e o back no perfil "dev" usa esses headers.
   */
  async entrarModoDev(perfil: Perfil, usuarioId: number): Promise<UsuarioAtual> {
    if (!environment.modoDev) {
      throw new Error('O modo dev está desligado neste ambiente.');
    }
    const usuario: UsuarioAtual = {
      id: usuarioId,
      login: `dev-${perfil.toLowerCase()}`,
      perfil,
      expiraEm: null,
      simulado: true,
    };
    this.token = null;
    this.usuario.set(usuario);
    this.encerrando = false;
    await Preferences.remove({ key: CHAVE_TOKEN });
    await Preferences.set({ key: CHAVE_SESSAO_DEV, value: JSON.stringify({ perfil, id: usuarioId }) });
    return usuario;
  }

  /** Botão "Sair": apaga a sessão e volta para o login. */
  async logout(): Promise<void> {
    await this.limparSessao();
    await this.nav.navigateRoot('/login');
  }

  /**
   * Chamado no 401 (token expirado ou inválido): limpa a sessão, avisa e volta para o login.
   * Guarda a tela atual em "voltarPara" para o usuário continuar de onde parou.
   * Se várias requisições derem 401 juntas, só a primeira faz isso.
   */
  async encerrarSessaoExpirada(urlAtual?: string): Promise<void> {
    if (this.encerrando) {
      return;
    }
    this.encerrando = true;
    await this.limparSessao();
    void this.notificacao.aviso('Sua sessão expirou. Entre de novo.');
    const voltarPara = urlAtual && urlAtual !== '/login' && !urlAtual.startsWith('/login?') ? urlAtual : undefined;
    await this.nav.navigateRoot('/login', { queryParams: voltarPara ? { voltarPara } : {} });
  }

  async limparSessao(): Promise<void> {
    this.token = null;
    this.usuario.set(null);
    await Preferences.remove({ key: CHAVE_TOKEN });
    await Preferences.remove({ key: CHAVE_SESSAO_DEV });
  }

  /** true quando há usuário mas o token já passou da validade. */
  sessaoExpirada(): boolean {
    const expiraEm = this.usuario()?.expiraEm;
    return expiraEm != null && Date.now() >= expiraEm;
  }

  temPerfil(perfis: readonly Perfil[]): boolean {
    const perfil = this.perfil();
    return perfil !== null && perfis.includes(perfil);
  }

  /** Rota da tela inicial do perfil (ou do login, se ninguém estiver logado). */
  homeDoPerfil(perfil: Perfil | null = this.perfil()): string {
    return perfil ? HOME_POR_PERFIL[perfil] : '/login';
  }

  private async iniciarSessao(resposta: RespostaLogin): Promise<UsuarioAtual> {
    const usuario = resposta?.token ? usuarioDoToken(resposta.token) : null;
    if (!usuario) {
      const erro: ErroApi = { status: 500, mensagem: 'O servidor devolveu um login inválido. Tente de novo.' };
      throw erro;
    }

    this.token = resposta.token;
    this.usuario.set(usuario);
    this.encerrando = false;
    await Preferences.remove({ key: CHAVE_SESSAO_DEV });
    await Preferences.set({ key: CHAVE_TOKEN, value: resposta.token });
    return usuario;
  }

  private async restaurarSessao(): Promise<void> {
    try {
      const { value: token } = await Preferences.get({ key: CHAVE_TOKEN });
      if (token) {
        const usuario = usuarioDoToken(token);
        if (usuario && (usuario.expiraEm === null || Date.now() < usuario.expiraEm)) {
          this.token = token;
          this.usuario.set(usuario);
          return;
        }
        await Preferences.remove({ key: CHAVE_TOKEN });
      }

      if (environment.modoDev) {
        const { value: sessaoDev } = await Preferences.get({ key: CHAVE_SESSAO_DEV });
        const dev = sessaoDev ? (JSON.parse(sessaoDev) as { perfil?: unknown; id?: unknown }) : null;
        if (dev && ehPerfil(dev.perfil) && Number.isFinite(Number(dev.id))) {
          this.usuario.set({
            id: Number(dev.id),
            login: `dev-${dev.perfil.toLowerCase()}`,
            perfil: dev.perfil,
            expiraEm: null,
            simulado: true,
          });
        }
      }
    } catch {
      // Armazenamento indisponível ou dado corrompido: o app abre sem sessão e pede login.
      this.token = null;
      this.usuario.set(null);
    }
  }
}

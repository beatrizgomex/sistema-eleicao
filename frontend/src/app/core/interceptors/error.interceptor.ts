import type { HttpInterceptorFn } from '@angular/common/http';
import { HttpContextToken, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import type { ErroApi } from '../models/models';
import { AuthService } from '../services/auth.service';
import { NotificacaoService } from '../services/notificacao.service';

import { ehRequisicaoDeLogin } from './requisicao';

/**
 * Coloque { context: new HttpContext().set(SEM_AVISO_DE_ERRO, true) } numa requisição
 * quando a tela já mostra o erro e não quer o toast global (ex.: atualização automática).
 */
export const SEM_AVISO_DE_ERRO = new HttpContextToken<boolean>(() => false);

/**
 * Erro entregue para as telas: { status, mensagem } com a mensagem pronta para exibir.
 * "error" guarda o corpo original da API para quem ainda lê no formato do HttpErrorResponse.
 */
export interface ErroHttp extends ErroApi {
  error: unknown;
}

/**
 * Transforma qualquer erro HTTP em { status, mensagem }.
 * O back devolve { timestamp, status, error, message, path }; usamos o "message".
 *
 * Além disso:
 * - 401 (fora do login): limpa a sessão, avisa "Sua sessão expirou" e volta para o login.
 * - Sem conexão, 403 e erro do servidor (5xx): mostra um toast padronizado.
 * - 400, 404 e 409 ficam só com a tela, que mostra a mensagem perto do campo ou da ação.
 * - O POST /auth/login não gera toast: a tela de login mostra o erro no formulário.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const notificacao = inject(NotificacaoService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: unknown) => {
      if (!(err instanceof HttpErrorResponse)) {
        return throwError(() => err);
      }

      const ehLogin = ehRequisicaoDeLogin(req.url);
      const erro = paraErroApi(err, ehLogin);

      if (err.status === 401 && !ehLogin) {
        void auth.encerrarSessaoExpirada(router.url);
      } else if (!ehLogin && !req.context.get(SEM_AVISO_DE_ERRO) && mereceAvisoGlobal(err.status)) {
        void notificacao.erro(erro.mensagem);
      }

      return throwError(() => erro);
    }),
  );
};

export function paraErroApi(err: HttpErrorResponse, ehLogin = false): ErroHttp {
  const doServidor = mensagemDoServidor(err.error);
  let mensagem: string;

  if (err.status === 0) {
    mensagem = 'Não foi possível conectar ao servidor. Confira a rede e se o back-end está no ar.';
  } else if (err.status === 401) {
    mensagem = ehLogin ? doServidor || 'Login ou senha inválidos.' : 'Sua sessão expirou. Entre de novo.';
  } else if (err.status === 403) {
    mensagem = doServidor || 'Você não tem permissão para fazer isso.';
  } else if (err.status === 404) {
    mensagem = doServidor || 'Não encontramos o que você procurou.';
  } else if (err.status === 429) {
    mensagem =
      'Muitas tentativas seguidas. Por segurança, o acesso foi bloqueado por um tempo. Tente novamente mais tarde.';
  } else if (err.status >= 500) {
    mensagem = 'O servidor teve um problema ao responder. Tente de novo em instantes.';
  } else {
    mensagem = doServidor || 'Algo deu errado. Tente de novo.';
  }

  return { status: err.status, mensagem, error: err.error };
}

function mereceAvisoGlobal(status: number): boolean {
  return status === 0 || status === 403 || status >= 500;
}

function mensagemDoServidor(corpo: unknown): string {
  if (corpo && typeof corpo === 'object') {
    const { message, mensagem } = corpo as { message?: unknown; mensagem?: unknown };
    const texto = message ?? mensagem;
    if (typeof texto === 'string' && texto.trim()) {
      return texto;
    }
  }
  return '';
}

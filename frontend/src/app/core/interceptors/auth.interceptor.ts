import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';

import { AuthService } from '../services/auth.service';

import { ehDaApi, ehRequisicaoDeLogin } from './requisicao';

/**
 * Anexa o token JWT (Authorization: Bearer ...) em toda requisição para a API.
 * O token vem do AuthService, que o guarda no Capacitor Preferences.
 * Espera a sessão salva ser lida, para nenhuma requisição sair sem token logo que o app abre.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!ehDaApi(req.url) || ehRequisicaoDeLogin(req.url)) {
    return next(req);
  }

  const auth = inject(AuthService);
  return from(auth.aguardarSessao()).pipe(
    switchMap(() => {
      const token = auth.obterToken();
      return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
    }),
  );
};

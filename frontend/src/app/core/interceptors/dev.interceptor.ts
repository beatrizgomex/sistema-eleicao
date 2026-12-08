import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

import { ehDaApi } from './requisicao';

/**
 * Só no modo dev (environment.modoDev, ligado no npm start).
 * Com o back rodando no perfil "dev" o token não é conferido: quem diz qual é o usuário
 * são os headers X-Usuario-Id e X-Perfil. Este interceptor manda os dois com os dados
 * do usuário da sessão, seja ela do login de verdade ou do atalho "Entrar sem login".
 * No APK (environment.prod) ele não faz nada.
 */
export const devInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.modoDev || !ehDaApi(req.url)) {
    return next(req);
  }

  const auth = inject(AuthService);
  return from(auth.aguardarSessao()).pipe(
    switchMap(() => {
      const usuario = auth.usuarioAtual();
      if (!usuario) {
        return next(req);
      }
      return next(req.clone({ setHeaders: { 'X-Usuario-Id': String(usuario.id), 'X-Perfil': usuario.perfil } }));
    }),
  );
};

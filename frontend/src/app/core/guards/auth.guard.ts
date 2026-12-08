import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { NotificacaoService } from '../services/notificacao.service';

/**
 * Exige login. Sem sessão (ou com o token vencido), manda para o login
 * guardando a tela pedida em "voltarPara".
 * Serve como canActivate e como canActivateChild.
 */
export const authGuard: CanActivateFn = async (_rota, estado) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notificacao = inject(NotificacaoService);

  await auth.aguardarSessao();

  if (auth.logado() && !auth.sessaoExpirada()) {
    return true;
  }

  if (auth.logado()) {
    await auth.limparSessao();
    void notificacao.aviso('Sua sessão expirou. Entre de novo.');
  }

  return router.createUrlTree(['/login'], { queryParams: { voltarPara: estado.url } });
};

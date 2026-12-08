import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/** Tela de login: quem já está logado vai direto para a home do seu perfil. */
export const visitanteGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  await auth.aguardarSessao();

  if (auth.logado() && !auth.sessaoExpirada()) {
    return router.createUrlTree([auth.homeDoPerfil()]);
  }
  return true;
};

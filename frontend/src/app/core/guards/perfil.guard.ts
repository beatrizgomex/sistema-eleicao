import { inject } from '@angular/core';
import type { CanActivateFn } from '@angular/router';
import { Router } from '@angular/router';

import type { Perfil } from '../enums';
import { AuthService } from '../services/auth.service';
import { NotificacaoService } from '../services/notificacao.service';

/**
 * Exige um dos perfis listados na rota: data: { perfis: [Perfil.CHEFE] }.
 * Quem tem outro perfil volta para a própria home com um aviso.
 * Rota sem "perfis" fica liberada para qualquer usuário logado.
 * Use depois do authGuard: [authGuard, perfilGuard].
 */
export const perfilGuard: CanActivateFn = async (rota) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notificacao = inject(NotificacaoService);

  await auth.aguardarSessao();

  const perfis = (rota.data['perfis'] ?? []) as readonly Perfil[];
  if (perfis.length === 0 || auth.temPerfil(perfis)) {
    return true;
  }

  if (!auth.logado()) {
    return router.createUrlTree(['/login']);
  }

  void notificacao.aviso('Essa tela não está disponível para o seu perfil.');
  return router.createUrlTree([auth.homeDoPerfil()]);
};

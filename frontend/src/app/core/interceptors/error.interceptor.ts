import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ErroApi } from '../models/models';

/**
 * Transforma qualquer erro HTTP em { status, mensagem }.
 * O back devolve { timestamp, status, error, message, path }; usamos o "message".
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const doServidor: string | undefined = err.error?.message ?? err.error?.mensagem;
      let mensagem = doServidor || 'Algo deu errado. Tente de novo.';

      if (err.status === 0) {
        mensagem = 'Não foi possível conectar ao servidor. Confira a rede e se o back-end está no ar.';
      } else if (err.status === 401) {
        mensagem = doServidor || 'Sua sessão expirou. Entre de novo.';
        if (!req.url.includes('/auth/login')) {
          localStorage.removeItem('token');
          router.navigateByUrl('/login');
        }
      } else if (err.status === 403) {
        mensagem = 'Você não tem permissão para fazer isso.';
      } else if (err.status === 404) {
        mensagem = doServidor || 'Não encontramos o que você procurou.';
      }

      const erro: ErroApi = { status: err.status, mensagem };
      return throwError(() => erro);
    }),
  );
};

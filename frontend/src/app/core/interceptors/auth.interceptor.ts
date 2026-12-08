import { HttpInterceptorFn } from '@angular/common/http';

/** Anexa o token JWT em toda requisição. A Pessoa 1 pode trocar o localStorage por Capacitor Preferences. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};

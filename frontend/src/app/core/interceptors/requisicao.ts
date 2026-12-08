import { environment } from '../../../environments/environment';

/** A requisição vai para a nossa API? (token e headers de dev só vão para ela) */
export function ehDaApi(url: string): boolean {
  return url.startsWith(environment.apiUrl);
}

export function ehRequisicaoDeLogin(url: string): boolean {
  return url.split('?')[0].endsWith('/auth/login');
}

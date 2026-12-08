import { Perfil } from '../enums';
import type { UsuarioAtual } from '../models/auth';

/**
 * Lê o conteúdo (payload) do token JWT devolvido pelo POST /auth/login.
 * O back coloca no token: sub (login), id (id do usuário), perfil e exp (expiração).
 *
 * Aqui o app só LÊ o token para saber o perfil e montar as telas. Quem confere a
 * assinatura é o back, a cada requisição. Por isso um token alterado no aparelho
 * não dá acesso a nada: a API responde 401 e o app volta para o login.
 */
export function usuarioDoToken(token: string): UsuarioAtual | null {
  const partes = token.split('.');
  if (partes.length !== 3) {
    return null;
  }

  try {
    const dados = JSON.parse(base64UrlParaTexto(partes[1])) as Record<string, unknown>;
    const id = Number(dados['id']);
    const login = dados['sub'];
    const perfil = dados['perfil'];
    const exp = dados['exp'];

    if (!Number.isFinite(id) || typeof login !== 'string' || !ehPerfil(perfil)) {
      return null;
    }

    return {
      id,
      login,
      perfil,
      expiraEm: typeof exp === 'number' ? exp * 1000 : null,
      simulado: false,
    };
  } catch {
    return null;
  }
}

export function ehPerfil(valor: unknown): valor is Perfil {
  return Object.values(Perfil).includes(valor as Perfil);
}

/** O JWT usa base64 "url safe" e pode ter acentos (UTF-8) no login. */
function base64UrlParaTexto(trecho: string): string {
  const base64 = trecho.replace(/-/g, '+').replace(/_/g, '/');
  const comPreenchimento = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binario = atob(comPreenchimento);
  const bytes = Uint8Array.from(binario, (caractere) => caractere.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

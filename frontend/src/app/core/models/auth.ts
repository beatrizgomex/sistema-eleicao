import type { Perfil } from '../enums';

/* Formato dos DTOs de autenticação do back-end (SolicitacaoLogin e RespostaLogin). */

export interface SolicitacaoLogin {
  login: string;
  senha: string;
}

export interface RespostaLogin {
  token: string;
  tipo: string;
  expiraEm: string;
  perfil: Perfil;
}

/** Quem está usando o app. Vem do token JWT (ou do atalho do modo dev). */
export interface UsuarioAtual {
  id: number;
  login: string;
  perfil: Perfil;
  /** Momento em que o token expira, em milissegundos. null na sessão simulada do modo dev. */
  expiraEm: number | null;
  /** true quando a sessão veio do atalho "Entrar sem login" do modo dev (não tem token). */
  simulado: boolean;
}

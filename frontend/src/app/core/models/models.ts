import type { Cargo, SituacaoEleicao, Turno } from '../enums';

/* Formato dos DTOs do back-end (conferido nos records Java). */

export interface Eleicao {
  id: number;
  data: string;
  turno: Turno;
  horaAbertura: string;
  horaEncerramento: string;
  situacao: SituacaoEleicao;
}

export interface Partido {
  id: number;
  sigla: string;
  nome: string;
}
export interface PartidoRequest {
  sigla: string;
  nome: string;
}

export interface Eleitor {
  id: number;
  nome: string;
  documento: string;
}
export interface EleitorRequest {
  nome: string;
  documento: string;
  login: string;
  senha: string;
}
export interface EleitorUpdateRequest {
  nome: string;
  documento: string;
}

export interface Candidato {
  id: number;
  nome: string;
  numero: number;
  cargo: Cargo;
  partidoId: number;
  partidoSigla: string;
  eleicaoId: number;
}
export interface CandidatoRequest {
  nome: string;
  numero: number;
  cargo: Cargo;
  partidoId: number;
  eleicaoId: number;
  login: string;
  senha: string;
}
export interface CandidatoUpdateRequest {
  nome: string;
  partidoId: number;
}

/** Erro já tratado pelo errorInterceptor, pronto para mostrar na tela. */
export interface ErroApi {
  status: number;
  mensagem: string;
}

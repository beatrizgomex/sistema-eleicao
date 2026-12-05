import type { Cargo, SituacaoEleicao, TipoVoto, Turno } from '../enums';

export interface Eleicao {
  id: number;
  data: string;
  turno: Turno;
  horaAbertura: string;
  horaEncerramento: string;
  situacao: SituacaoEleicao;
}

export interface CandidatoNaCedula {
  id: number;
  nome: string;
  numero: number;
  cargo: Cargo;
  partidoId: number;
  partidoSigla: string;
  eleicaoId: number;
}

export interface CargoNaCedula {
  cargo: Cargo;
  descricao: string;
  candidatos: CandidatoNaCedula[];
}

export interface Voto {
  cargo: Cargo;
  tipo: TipoVoto;
  numero?: number;
}

export interface Cedula {
  eleicaoId: number;
  votos: Voto[];
}

export interface Escolha {
  cargo: Cargo;
  descricao: string;
  tipo: TipoVoto;
  numero: number | null;
  candidato: string | null;
  partido: string | null;
}

export interface Comprovante {
  codigo: string;
  eleicaoId: number;
  emitidoEm: string;
}

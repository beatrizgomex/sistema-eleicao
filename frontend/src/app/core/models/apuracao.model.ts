import { Cargo, SituacaoEleicao, Turno } from '../enums';

export interface CandidatoVotos {
  id: number;
  nome: string;
  votos: number;
}

export interface ApuracaoParcial {
  cargo: Cargo;
  candidatos: CandidatoVotos[];
  brancos: number;
  nulos: number;
}

export interface ResultadoCargo {
  cargo: Cargo;
  candidatos: CandidatoVotos[];
  brancos: number;
  nulos: number;
  vencedor: CandidatoVotos | null;
  empate: boolean;
}

export interface EleicaoResumo {
  id: number;
  data: string;
  turno: Turno;
  horaAbertura: string;
  horaEncerramento: string;
  situacao: SituacaoEleicao;
}

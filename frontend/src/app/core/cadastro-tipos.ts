import { Cargo } from './enums';

export type TipoCadastro = 'eleitor' | 'candidato' | 'partido';

export interface InfoTipo {
  singular: string;
  plural: string;
  descricaoCadastro: string;
}

export const TIPOS: Record<TipoCadastro, InfoTipo> = {
  eleitor: { singular: 'Eleitor', plural: 'Eleitores', descricaoCadastro: 'Quem vai votar na eleição' },
  candidato: { singular: 'Candidato', plural: 'Candidatos', descricaoCadastro: 'Quem concorre a um cargo' },
  partido: { singular: 'Partido', plural: 'Partidos', descricaoCadastro: 'Sigla e nome do partido' },
};

export const LISTA_TIPOS: TipoCadastro[] = ['eleitor', 'candidato', 'partido'];

export function tipoValido(valor: unknown): valor is TipoCadastro {
  return valor === 'eleitor' || valor === 'candidato' || valor === 'partido';
}

export const CARGO_DESCRICAO: Record<Cargo, string> = {
  [Cargo.DEPUTADO_ESTADUAL]: 'Deputado Estadual',
  [Cargo.DEPUTADO_FEDERAL]: 'Deputado Federal',
  [Cargo.SENADOR]: 'Senador',
  [Cargo.GOVERNADOR]: 'Governador',
  [Cargo.PRESIDENTE]: 'Presidente da República',
};

export const LISTA_CARGOS: Cargo[] = Object.values(Cargo);

import {
  barChartOutline,
  calendarOutline,
  checkboxOutline,
  homeOutline,
  peopleOutline,
  trophyOutline,
} from 'ionicons/icons';

import { Perfil } from '../enums';

/** Tela inicial de cada perfil. É para onde o login leva. */
export const HOME_POR_PERFIL: Record<Perfil, string> = {
  [Perfil.CHEFE]: '/chefe/home',
  [Perfil.ELEITOR]: '/eleitor/home',
  [Perfil.CANDIDATO]: '/candidato/home',
};

export const NOME_DO_PERFIL: Record<Perfil, string> = {
  [Perfil.CHEFE]: 'Chefe da Seção',
  [Perfil.ELEITOR]: 'Eleitor',
  [Perfil.CANDIDATO]: 'Candidato',
};

/** Grupos de perfis usados nas rotas: data: { perfis: [...] }. */
export const PERFIS = {
  chefe: [Perfil.CHEFE],
  votantes: [Perfil.ELEITOR, Perfil.CANDIDATO],
  candidato: [Perfil.CANDIDATO],
  todos: [Perfil.CHEFE, Perfil.ELEITOR, Perfil.CANDIDATO],
} as const satisfies Record<string, readonly Perfil[]>;

export interface ItemMenu {
  titulo: string;
  rota: string;
  /** Ícone do ionicons (o valor importado de 'ionicons/icons'). */
  icone: string;
  /** Prefixos de URL que deixam o item marcado. Padrão: a própria rota e as telas abaixo dela. */
  ativoEm?: string[];
}

/**
 * O que cada perfil vê no menu lateral e nas abas de baixo.
 * Para uma tela nova aparecer no menu, basta adicionar aqui (e a rota no app.routes.ts).
 */
export const MENU_POR_PERFIL: Record<Perfil, ItemMenu[]> = {
  [Perfil.CHEFE]: [
    { titulo: 'Início', rota: '/chefe/home', icone: homeOutline },
    { titulo: 'Eleições', rota: '/chefe/eleicao', icone: calendarOutline },
    { titulo: 'Cadastros', rota: '/chefe/administracao', icone: peopleOutline },
    { titulo: 'Parcial', rota: '/apuracao/parcial', icone: barChartOutline },
    { titulo: 'Resultado', rota: '/apuracao/resultado', icone: trophyOutline },
  ],
  [Perfil.ELEITOR]: [
    { titulo: 'Votação', rota: '/eleitor/home', icone: checkboxOutline, ativoEm: ['/eleitor'] },
    { titulo: 'Parcial', rota: '/apuracao/parcial', icone: barChartOutline },
    { titulo: 'Resultado', rota: '/apuracao/resultado', icone: trophyOutline },
  ],
  [Perfil.CANDIDATO]: [
    { titulo: 'Início', rota: '/candidato/home', icone: homeOutline },
    { titulo: 'Votar', rota: '/eleitor/home', icone: checkboxOutline, ativoEm: ['/eleitor'] },
    { titulo: 'Parcial', rota: '/apuracao/parcial', icone: barChartOutline },
    { titulo: 'Resultado', rota: '/apuracao/resultado', icone: trophyOutline },
  ],
};

/** Quantos itens do menu cabem nas abas de baixo (a última aba é sempre "Menu"). */
export const MAXIMO_DE_ABAS = 4;

/** O item do menu está marcado para esta URL? */
export function itemAtivo(item: ItemMenu, url: string): boolean {
  const caminho = url.split(/[?#]/)[0];
  return (item.ativoEm ?? [item.rota]).some((prefixo) => caminho === prefixo || caminho.startsWith(`${prefixo}/`));
}

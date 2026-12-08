import type { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { perfilGuard } from './core/guards/perfil.guard';
import { visitanteGuard } from './core/guards/visitante.guard';
import { PERFIS } from './core/navegacao/perfis';

/*
 * Navegação do app.
 * - Login e Sobre são públicas.
 * - As outras rotas ficam em grupos, um por perfil. Cada grupo diz quem pode entrar em
 *   data: { perfis: [...] }. Em toda navegação para dentro do grupo (canActivateChild),
 *   o authGuard exige login e o perfilGuard confere o perfil.
 * - As rotas de cada módulo continuam como foram criadas; aqui elas só foram agrupadas.
 */
export const routes: Routes = [
  // Abre no login. Quem já tem sessão salva vai direto para a home do seu perfil (visitanteGuard).
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  {
    path: 'login',
    canActivate: [visitanteGuard],
    loadComponent: () => import('./pages/auth/login/login.page').then((m) => m.LoginPage),
  },

  // ----- Sobre (pública: aparece no login e no menu) -----
  {
    path: 'sobre',
    loadComponent: () => import('./pages/sobre/integrantes/integrantes.page').then((m) => m.IntegrantesPage),
  },

  // ----- Chefe -----
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.chefe },
    children: [
      { path: 'chefe/home', loadComponent: () => import('./pages/chefe/home/home.page').then((m) => m.HomePage) },
      {
        path: 'chefe/eleicao',
        loadComponent: () => import('./pages/chefe/eleicao/eleicao.page').then((m) => m.EleicaoPage),
      },

      // Administração (Pessoa 3): cadastrar / alterar eleitores, candidatos e partidos
      {
        path: 'chefe/administracao',
        loadComponent: () => import('./pages/chefe/administracao/administracao.page').then((m) => m.AdministracaoPage),
      },
      {
        path: 'chefe/administracao/cadastrar',
        data: { modo: 'cadastrar' },
        loadComponent: () =>
          import('./pages/chefe/administracao/escolher-tipo/escolher-tipo.page').then((m) => m.EscolherTipoPage),
      },
      {
        path: 'chefe/administracao/cadastrar/:tipo',
        loadComponent: () =>
          import('./pages/chefe/administracao/formulario/formulario.page').then((m) => m.FormularioPage),
      },
      {
        path: 'chefe/administracao/alterar',
        data: { modo: 'alterar' },
        loadComponent: () =>
          import('./pages/chefe/administracao/escolher-tipo/escolher-tipo.page').then((m) => m.EscolherTipoPage),
      },
      {
        path: 'chefe/administracao/alterar/:tipo',
        loadComponent: () => import('./pages/chefe/administracao/lista/lista.page').then((m) => m.ListaPage),
      },
      {
        path: 'chefe/administracao/alterar/:tipo/:id',
        loadComponent: () =>
          import('./pages/chefe/administracao/formulario/formulario.page').then((m) => m.FormularioPage),
      },
    ],
  },

  // ----- Eleitor (o candidato também vota com a própria conta) -----
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.votantes },
    children: [
      {
        path: 'eleitor/home',
        loadComponent: () => import('./pages/eleitor/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'eleitor/votacao',
        loadComponent: () => import('./pages/eleitor/votacao/votacao.page').then((m) => m.VotacaoPage),
      },
      {
        path: 'eleitor/previa',
        loadComponent: () => import('./pages/eleitor/previa/previa.page').then((m) => m.PreviaPage),
      },

      { path: 'eleitor/home', loadComponent: () => import('./pages/eleitor/home/home.page').then((m) => m.HomePage) },
      {
        path: 'eleitor/votacao',
        loadComponent: () => import('./pages/eleitor/votacao/votacao.page').then((m) => m.VotacaoPage),
      },
      {
        path: 'eleitor/previa',
        loadComponent: () => import('./pages/eleitor/previa/previa.page').then((m) => m.PreviaPage),
      },
      {
        path: 'eleitor/comprovante',
        loadComponent: () => import('./pages/eleitor/comprovante/comprovante.page').then((m) => m.ComprovantePage),
      },
    ],
  },

  // ----- Candidato -----
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.candidato },
    children: [
      {
        path: 'candidato/home',
        loadComponent: () => import('./pages/candidato/home/home.page').then((m) => m.HomePage),
      },
    ],
  },

  // ----- Apuração -----
  {
    path: 'apuracao/parcial',
    loadComponent: () => import('./pages/apuracao/parcial/parcial.page').then((m) => m.ParcialPage),
  },
  // ----- Apuração (os três perfis; o filtro do cargo do candidato é feito pelo back) -----
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.todos },
    children: [
      {
        path: 'apuracao/parcial',
        loadComponent: () => import('./pages/apuracao/parcial/parcial.page').then((m) => m.ParcialPage),
      },
      {
        path: 'apuracao/resultado',
        loadComponent: () => import('./pages/apuracao/resultado/resultado.page').then((m) => m.ResultadoPage),
      },
    ],
  },

  // Endereço desconhecido: volta para o login (ou para a home, se já estiver logado).
  { path: '**', redirectTo: 'login' },
];

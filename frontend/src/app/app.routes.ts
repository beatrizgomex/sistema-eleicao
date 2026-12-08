import type { Routes } from '@angular/router';

export const routes: Routes = [
  // Enquanto o login (Pessoa 1) não existe, abre direto na home do chefe.
  { path: '', redirectTo: 'chefe/home', pathMatch: 'full' },

  { path: 'login', loadComponent: () => import('./pages/auth/login/login.page').then((m) => m.LoginPage) },

  // ----- Chefe -----
  { path: 'chefe/home', loadComponent: () => import('./pages/chefe/home/home.page').then((m) => m.HomePage) },
  { path: 'chefe/eleicao', loadComponent: () => import('./pages/chefe/eleicao/eleicao.page').then((m) => m.EleicaoPage) },

  // Administração (Pessoa 3): cadastrar / alterar eleitores, candidatos e partidos
  {
    path: 'chefe/administracao',
    loadComponent: () =>
      import('./pages/chefe/administracao/administracao.page').then((m) => m.AdministracaoPage),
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

  // ----- Eleitor -----
  { path: 'eleitor/home', loadComponent: () => import('./pages/eleitor/home/home.page').then((m) => m.HomePage) },
  { path: 'eleitor/votacao', loadComponent: () => import('./pages/eleitor/votacao/votacao.page').then((m) => m.VotacaoPage) },
  { path: 'eleitor/previa', loadComponent: () => import('./pages/eleitor/previa/previa.page').then((m) => m.PreviaPage) },
  {
    path: 'eleitor/comprovante',
    loadComponent: () => import('./pages/eleitor/comprovante/comprovante.page').then((m) => m.ComprovantePage),
  },

  // ----- Candidato -----
  { path: 'candidato/home', loadComponent: () => import('./pages/candidato/home/home.page').then((m) => m.HomePage) },

  // ----- Apuração -----
  {
    path: 'apuracao/parcial',
    loadComponent: () => import('./pages/apuracao/parcial/parcial.page').then((m) => m.ParcialPage),
  },
  {
    path: 'apuracao/resultado',
    loadComponent: () => import('./pages/apuracao/resultado/resultado.page').then((m) => m.ResultadoPage),
  },

  // ----- Sobre -----
  { path: 'sobre', loadComponent: () => import('./pages/sobre/integrantes/integrantes.page').then((m) => m.IntegrantesPage) },
];

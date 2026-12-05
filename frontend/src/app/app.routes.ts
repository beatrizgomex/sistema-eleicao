import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/chefe/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'eleicao',
    loadComponent: () => import('./pages/chefe/eleicao/eleicao.page').then((m) => m.EleicaoPage),
  },
  {
    path: 'eleitores',
    loadComponent: () => import('./pages/chefe/eleitores/eleitores.page').then((m) => m.EleitoresPage),
  },
  {
    path: 'candidatos',
    loadComponent: () => import('./pages/chefe/candidatos/candidatos.page').then((m) => m.CandidatosPage),
  },
  {
    path: 'partidos',
    loadComponent: () => import('./pages/chefe/partidos/partidos.page').then((m) => m.PartidosPage),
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
  {
    path: 'eleitor/comprovante',
    loadComponent: () => import('./pages/eleitor/comprovante/comprovante.page').then((m) => m.ComprovantePage),
  },
  {
    path: 'home',
    loadComponent: () => import('./pages/candidato/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'parcial',
    loadComponent: () => import('./pages/apuracao/parcial/parcial.page').then((m) => m.ParcialPage),
  },
  {
    path: 'resultado',
    loadComponent: () => import('./pages/apuracao/resultado/resultado.page').then((m) => m.ResultadoPage),
  },
  {
    path: 'integrantes',
    loadComponent: () => import('./pages/sobre/integrantes/integrantes.page').then((m) => m.IntegrantesPage),
  },
];

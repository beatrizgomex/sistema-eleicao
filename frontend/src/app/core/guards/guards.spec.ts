import { Component, computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Routes } from '@angular/router';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { routes as rotasDoApp } from '../../app.routes';
import { Perfil } from '../enums';
import type { UsuarioAtual } from '../models/auth';
import { HOME_POR_PERFIL, PERFIS } from '../navegacao/perfis';
import { AuthService } from '../services/auth.service';
import { NotificacaoService } from '../services/notificacao.service';

import { authGuard } from './auth.guard';
import { perfilGuard } from './perfil.guard';
import { visitanteGuard } from './visitante.guard';

@Component({ template: 'tela' })
class TelaDeTesteComponent {}

class AuthFalso {
  usuario = signal<UsuarioAtual | null>(null);
  expirada = false;
  logado = computed(() => this.usuario() !== null);
  perfil = computed(() => this.usuario()?.perfil ?? null);
  aguardarSessao = (): Promise<void> => Promise.resolve();
  sessaoExpirada = (): boolean => this.expirada;
  temPerfil = (perfis: readonly Perfil[]): boolean => !!this.perfil() && perfis.includes(this.perfil() as Perfil);
  homeDoPerfil = (perfil: Perfil | null = this.perfil()): string => (perfil ? HOME_POR_PERFIL[perfil] : '/login');
  limparSessao = vi.fn(async () => this.usuario.set(null));

  entrarComo(perfil: Perfil): void {
    this.usuario.set({ id: 1, login: 'teste', perfil, expiraEm: null, simulado: false });
  }
}

/** Mesma estrutura do app.routes.ts: grupos por perfil com canActivateChild. */
const rotas: Routes = [
  { path: 'login', canActivate: [visitanteGuard], component: TelaDeTesteComponent },
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.chefe },
    children: [
      { path: 'chefe/home', component: TelaDeTesteComponent },
      { path: 'chefe/administracao/cadastrar', data: { modo: 'cadastrar' }, component: TelaDeTesteComponent },
    ],
  },
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.votantes },
    children: [{ path: 'eleitor/home', component: TelaDeTesteComponent }],
  },
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.candidato },
    children: [{ path: 'candidato/home', component: TelaDeTesteComponent }],
  },
  {
    path: '',
    canActivateChild: [authGuard, perfilGuard],
    data: { perfis: PERFIS.todos },
    children: [{ path: 'apuracao/parcial', component: TelaDeTesteComponent }],
  },
];

describe('Guards de navegação', () => {
  let auth: AuthFalso;
  let notificacao: { aviso: ReturnType<typeof vi.fn> };
  let harness: RouterTestingHarness;
  let router: Router;

  beforeEach(async () => {
    auth = new AuthFalso();
    notificacao = { aviso: vi.fn().mockResolvedValue(undefined) };
    TestBed.configureTestingModule({
      providers: [
        provideRouter(rotas),
        { provide: AuthService, useValue: auth },
        { provide: NotificacaoService, useValue: notificacao },
      ],
    });
    harness = await RouterTestingHarness.create();
    router = TestBed.inject(Router);
  });

  it('sem login, manda para o login guardando a tela pedida', async () => {
    await harness.navigateByUrl('/chefe/home');

    expect(router.url).toBe('/login?voltarPara=%2Fchefe%2Fhome');
  });

  it('o Chefe entra nas telas do Chefe, inclusive nas que têm data própria', async () => {
    auth.entrarComo(Perfil.CHEFE);

    await harness.navigateByUrl('/chefe/home');
    expect(router.url).toBe('/chefe/home');

    await harness.navigateByUrl('/chefe/administracao/cadastrar');
    expect(router.url).toBe('/chefe/administracao/cadastrar');
  });

  it('bloqueia a rota de outro perfil e volta para a home do usuário com aviso', async () => {
    auth.entrarComo(Perfil.ELEITOR);

    await harness.navigateByUrl('/chefe/administracao/cadastrar');

    expect(router.url).toBe('/eleitor/home');
    expect(notificacao.aviso).toHaveBeenCalledWith('Essa tela não está disponível para o seu perfil.');
  });

  it('o Candidato entra na votação e na apuração, mas não nas telas do Chefe', async () => {
    auth.entrarComo(Perfil.CANDIDATO);

    await harness.navigateByUrl('/eleitor/home');
    expect(router.url).toBe('/eleitor/home');

    await harness.navigateByUrl('/apuracao/parcial');
    expect(router.url).toBe('/apuracao/parcial');

    await harness.navigateByUrl('/chefe/home');
    expect(router.url).toBe('/candidato/home');
  });

  it('o Eleitor não entra na home do Candidato', async () => {
    auth.entrarComo(Perfil.ELEITOR);

    await harness.navigateByUrl('/candidato/home');

    expect(router.url).toBe('/eleitor/home');
  });

  it('sessão vencida é limpa e volta para o login', async () => {
    auth.entrarComo(Perfil.CHEFE);
    auth.expirada = true;

    await harness.navigateByUrl('/chefe/home');

    expect(auth.limparSessao).toHaveBeenCalled();
    expect(router.url).toBe('/login?voltarPara=%2Fchefe%2Fhome');
  });

  it('quem já está logado não vê o login: vai para a sua home', async () => {
    auth.entrarComo(Perfil.CANDIDATO);

    await harness.navigateByUrl('/login');

    expect(router.url).toBe('/candidato/home');
  });
});

describe('app.routes.ts', () => {
  function grupoDa(caminho: string) {
    return rotasDoApp.find((rota) => rota.children?.some((filha) => filha.path === caminho));
  }

  it.each([
    ['chefe/home', [Perfil.CHEFE]],
    ['chefe/eleicao', [Perfil.CHEFE]],
    ['chefe/administracao/alterar/:tipo/:id', [Perfil.CHEFE]],
    ['eleitor/home', [Perfil.ELEITOR, Perfil.CANDIDATO]],
    ['eleitor/comprovante', [Perfil.ELEITOR, Perfil.CANDIDATO]],
    ['candidato/home', [Perfil.CANDIDATO]],
    ['apuracao/parcial', [Perfil.CHEFE, Perfil.ELEITOR, Perfil.CANDIDATO]],
    ['apuracao/resultado', [Perfil.CHEFE, Perfil.ELEITOR, Perfil.CANDIDATO]],
  ])('%s exige login e os perfis certos', (caminho, perfis) => {
    const grupo = grupoDa(caminho);

    expect(grupo?.canActivateChild).toEqual([authGuard, perfilGuard]);
    expect(grupo?.data?.['perfis']).toEqual(perfis);
  });

  it('só login e sobre abrem uma tela fora dos grupos protegidos', () => {
    const telasSemGrupo = rotasDoApp.filter((rota) => rota.loadComponent || rota.component).map((rota) => rota.path);

    expect(telasSemGrupo).toEqual(['login', 'sobre']);
  });

  it('cada tela protegida é declarada uma vez só', () => {
    const caminhos = rotasDoApp.flatMap((rota) => rota.children ?? []).map((filha) => filha.path);

    expect(new Set(caminhos).size).toBe(caminhos.length);
  });

  it('login e sobre são públicas', () => {
    const login = rotasDoApp.find((rota) => rota.path === 'login');
    const sobre = rotasDoApp.find((rota) => rota.path === 'sobre');

    expect(login?.canActivate).toEqual([visitanteGuard]);
    expect(sobre?.canActivate).toBeUndefined();
    expect(sobre?.canActivateChild).toBeUndefined();
  });
});

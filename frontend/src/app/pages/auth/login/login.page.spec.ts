import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { NavController } from '@ionic/angular';
import { Subject, of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Perfil } from '../../../core/enums';
import type { UsuarioAtual } from '../../../core/models/auth';
import type { ErroApi } from '../../../core/models/models';
import { HOME_POR_PERFIL } from '../../../core/navegacao/perfis';
import { AuthService } from '../../../core/services/auth.service';

import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  const auth = {
    login: vi.fn(),
    entrarModoDev: vi.fn(),
    homeDoPerfil: (perfil: Perfil) => HOME_POR_PERFIL[perfil],
  };
  const nav = { navigateRoot: vi.fn().mockResolvedValue(true), navigateForward: vi.fn().mockResolvedValue(true) };

  const usuario = (perfil: Perfil): UsuarioAtual => ({ id: 1, login: 'x', perfil, expiraEm: null, simulado: false });

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: NavController, useValue: nav },
      ],
    });
    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function preencher(login: string, senha: string): void {
    component.form.setValue({ login, senha });
  }

  function textoDaTela(): string {
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent ?? '';
  }

  it('não chama a API com campos vazios e marca os campos', () => {
    component.entrar();

    expect(auth.login).not.toHaveBeenCalled();
    expect(component.campoInvalido('login')).toBe(true);
    expect(component.campoInvalido('senha')).toBe(true);
  });

  it.each([
    [Perfil.CHEFE, '/chefe/home'],
    [Perfil.ELEITOR, '/eleitor/home'],
    [Perfil.CANDIDATO, '/candidato/home'],
  ])('leva o %s para a sua home', async (perfil, home) => {
    auth.login.mockReturnValue(of(usuario(perfil)));
    preencher('usuario', 'senha');

    component.entrar();
    await fixture.whenStable();

    expect(auth.login).toHaveBeenCalledWith('usuario', 'senha');
    expect(nav.navigateRoot).toHaveBeenCalledWith(home);
  });

  it('volta para a tela que o usuário tentou abrir', async () => {
    fixture.componentRef.setInput('voltarPara', '/chefe/eleicao');
    auth.login.mockReturnValue(of(usuario(Perfil.CHEFE)));
    preencher('chefe', 'senha');

    component.entrar();
    await fixture.whenStable();

    expect(nav.navigateRoot).toHaveBeenCalledWith('/chefe/eleicao');
  });

  it('ignora voltarPara que aponta para fora do app', async () => {
    fixture.componentRef.setInput('voltarPara', '//site-falso.com');
    auth.login.mockReturnValue(of(usuario(Perfil.ELEITOR)));
    preencher('eleitor', 'senha');

    component.entrar();
    await fixture.whenStable();

    expect(nav.navigateRoot).toHaveBeenCalledWith('/eleitor/home');
  });

  it('mostra carregando e evita envio duplo enquanto espera a API', () => {
    const resposta = new Subject<UsuarioAtual>();
    auth.login.mockReturnValue(resposta);
    preencher('chefe', 'senha');

    component.entrar();
    component.entrar();

    expect(auth.login).toHaveBeenCalledTimes(1);
    expect(component.carregando()).toBe(true);
    expect(textoDaTela()).toContain('Entrando...');
  });

  it('credencial errada: mostra a mensagem e limpa só a senha', () => {
    const erro: ErroApi = { status: 401, mensagem: 'Login ou senha inválidos' };
    auth.login.mockReturnValue(new Subject<UsuarioAtual>());
    preencher('chefe', 'errada');
    component.entrar();

    const resposta = auth.login.mock.results[0].value as Subject<UsuarioAtual>;
    resposta.error(erro);

    expect(component.carregando()).toBe(false);
    expect(textoDaTela()).toContain('Login ou senha inválidos');
    expect(component.form.controls.login.value).toBe('chefe');
    expect(component.form.controls.senha.value).toBe('');
    expect(nav.navigateRoot).not.toHaveBeenCalled();
  });

  it('falha de rede: mostra a mensagem do interceptor', () => {
    const erro: ErroApi = { status: 0, mensagem: 'Não foi possível conectar ao servidor.' };
    const resposta = new Subject<UsuarioAtual>();
    auth.login.mockReturnValue(resposta);
    preencher('chefe', 'senha');
    component.entrar();

    resposta.error(erro);

    expect(textoDaTela()).toContain('Não foi possível conectar ao servidor.');
    expect(component.form.controls.senha.value).toBe('senha');
  });

  it('modo dev: entra sem login com o perfil escolhido', async () => {
    auth.entrarModoDev.mockResolvedValue(usuario(Perfil.CANDIDATO));
    component.perfilDev.set(Perfil.CANDIDATO);
    component.usuarioIdDev.set(7);

    await component.entrarModoDev();

    expect(auth.entrarModoDev).toHaveBeenCalledWith(Perfil.CANDIDATO, 7);
    expect(nav.navigateRoot).toHaveBeenCalledWith('/candidato/home');
  });
});

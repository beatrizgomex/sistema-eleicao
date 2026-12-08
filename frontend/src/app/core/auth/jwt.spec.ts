import { describe, expect, it } from 'vitest';

import { Perfil } from '../enums';

import { usuarioDoToken } from './jwt';
import { expiraEm, tokenDeTeste } from './jwt.testing';

describe('usuarioDoToken', () => {
  it('lê id, login, perfil e expiração do token', () => {
    const exp = expiraEm(60);
    const usuario = usuarioDoToken(tokenDeTeste({ sub: 'chefe', id: 1, perfil: 'CHEFE', exp }));

    expect(usuario).toEqual({ id: 1, login: 'chefe', perfil: Perfil.CHEFE, expiraEm: exp * 1000, simulado: false });
  });

  it('aceita acentos no login', () => {
    const usuario = usuarioDoToken(tokenDeTeste({ sub: 'joão.conceição', id: 7, perfil: 'ELEITOR' }));

    expect(usuario?.login).toBe('joão.conceição');
    expect(usuario?.expiraEm).toBeNull();
  });

  it('recusa token que não é JWT', () => {
    expect(usuarioDoToken('abc')).toBeNull();
    expect(usuarioDoToken('a.b.c')).toBeNull();
  });

  it('recusa token sem perfil válido ou sem id', () => {
    expect(usuarioDoToken(tokenDeTeste({ sub: 'x', id: 1, perfil: 'ADMIN' }))).toBeNull();
    expect(usuarioDoToken(tokenDeTeste({ sub: 'x', perfil: 'CHEFE' }))).toBeNull();
    expect(usuarioDoToken(tokenDeTeste({ id: 1, perfil: 'CHEFE' }))).toBeNull();
  });
});

import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { AuthService } from '../../../core/services/auth.service';

import { INTEGRANTES, IntegrantesPage } from './integrantes.page';

describe('IntegrantesPage', () => {
  let fixture: ComponentFixture<IntegrantesPage>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { homeDoPerfil: () => '/login' } }],
    });
    fixture = TestBed.createComponent(IntegrantesPage);
    fixture.detectChanges();
  });

  it('mostra o nome de todos os integrantes', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(INTEGRANTES.length).toBeGreaterThan(0);
    for (const nome of INTEGRANTES) {
      expect(texto).toContain(nome);
    }
  });

  it('sem login, o voltar leva para o login', () => {
    expect(fixture.componentInstance.voltarPara()).toBe('/login');
  });
});

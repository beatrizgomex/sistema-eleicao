import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { describe, it, expect, beforeEach, vi } from 'vitest';

import { HomePage } from './home.page';

describe('HomePage', () => {
  let component: HomePage;
  let fixture: ComponentFixture<HomePage>;
  let router: Router;

  beforeEach(() => {
    fixture = TestBed.createComponent(HomePage);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // Verifica se o card "Como está a apuração?" leva o chefe para a tela de acompanhamento parcial.
  it('deve navegar para a apuração parcial ao clicar no card correspondente', () => {
    clicarNoCardComTitulo('Como está a apuração?');

    expect(router.navigateByUrl).toHaveBeenCalledWith('/apuracao/parcial');
  });

  // Verifica se o card "Qual foi o resultado final?" leva o chefe para a tela de resultado.
  it('deve navegar para o resultado final ao clicar no card correspondente', () => {
    clicarNoCardComTitulo('Qual foi o resultado final?');

    expect(router.navigateByUrl).toHaveBeenCalledWith('/apuracao/resultado');
  });

  // Procura o card pelo título visível e simula um clique, como o chefe faria na tela.
  function clicarNoCardComTitulo(titulo: string) {
    const cards = Array.from(fixture.nativeElement.querySelectorAll('ion-card') as NodeListOf<HTMLElement>);
    const card = cards.find((c) => c.textContent?.includes(titulo));
    expect(card).toBeDefined();
    card!.click();
  }
});

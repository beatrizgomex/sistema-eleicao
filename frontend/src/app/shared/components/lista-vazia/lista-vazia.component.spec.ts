import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { ListaVaziaComponent } from './lista-vazia.component';

describe('ListaVaziaComponent', () => {
  it('mostra título e mensagem, sem botão por padrão', () => {
    const fixture = TestBed.createComponent(ListaVaziaComponent);
    fixture.componentRef.setInput('titulo', 'Nenhum candidato');
    fixture.componentRef.setInput('mensagem', 'Cadastre o primeiro.');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Nenhum candidato');
    expect(el.textContent).toContain('Cadastre o primeiro.');
    expect(el.querySelector('ion-button')).toBeNull();
  });

  it('mostra o botão quando recebe o texto e avisa no clique', () => {
    const fixture = TestBed.createComponent(ListaVaziaComponent);
    fixture.componentRef.setInput('textoBotao', 'Cadastrar');
    const acao = vi.fn();
    fixture.componentInstance.acao.subscribe(acao);
    fixture.detectChanges();

    const botao = fixture.nativeElement.querySelector('ion-button') as HTMLElement;
    expect(botao.textContent).toContain('Cadastrar');
    botao.dispatchEvent(new Event('click'));
    expect(acao).toHaveBeenCalledTimes(1);
  });
});

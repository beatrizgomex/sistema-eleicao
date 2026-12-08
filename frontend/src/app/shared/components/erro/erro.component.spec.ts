import { TestBed } from '@angular/core/testing';
import { cloudOfflineOutline } from 'ionicons/icons';
import { describe, expect, it, vi } from 'vitest';

import { ErroComponent } from './erro.component';

describe('ErroComponent', () => {
  it('mostra a mensagem e avisa quando clicam em Tentar de novo', () => {
    const fixture = TestBed.createComponent(ErroComponent);
    fixture.componentRef.setInput('mensagem', 'Não foi possível conectar ao servidor.');
    fixture.componentRef.setInput('status', 0);
    const tentar = vi.fn();
    fixture.componentInstance.tentarDeNovo.subscribe(tentar);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Não foi possível conectar ao servidor.');
    expect(fixture.componentInstance.icone()).toBe(cloudOfflineOutline);

    el.querySelector('ion-button')?.dispatchEvent(new Event('click'));
    expect(tentar).toHaveBeenCalledTimes(1);
  });

  it('pode esconder o botão', () => {
    const fixture = TestBed.createComponent(ErroComponent);
    fixture.componentRef.setInput('mostrarBotao', false);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ion-button')).toBeNull();
  });
});

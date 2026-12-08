import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { LoadingComponent } from './loading.component';

describe('LoadingComponent', () => {
  it('mostra o spinner e a mensagem', () => {
    const fixture = TestBed.createComponent(LoadingComponent);
    fixture.componentRef.setInput('mensagem', 'Carregando eleições...');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('ion-spinner')).not.toBeNull();
    expect(el.textContent).toContain('Carregando eleições...');
  });
});

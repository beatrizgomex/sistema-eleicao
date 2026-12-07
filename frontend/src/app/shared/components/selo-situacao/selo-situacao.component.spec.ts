import { TestBed } from '@angular/core/testing';
import type { ComponentFixture } from '@angular/core/testing';
import { describe, it, expect, beforeEach } from 'vitest';

import { SeloSituacaoComponent } from './selo-situacao.component';
import { SituacaoEleicao } from '../../../core/enums';

describe('SeloSituacaoComponent', () => {
  let component: SeloSituacaoComponent;
  let fixture: ComponentFixture<SeloSituacaoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeloSituacaoComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SeloSituacaoComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput(
      'situacao',
      SituacaoEleicao.AGENDADA,
    );

    fixture.detectChanges();
  });

  it('deve criar o componente', () => {
    expect(component).toBeTruthy();
  });

  it('deve utilizar a cor warning para eleicao agendada', () => {
    fixture.componentRef.setInput(
      'situacao',
      SituacaoEleicao.AGENDADA,
    );

    fixture.detectChanges();

    expect(component.cor()).toBe('warning');
  });

  it('deve utilizar a cor success para eleicao aberta', () => {
    fixture.componentRef.setInput(
      'situacao',
      SituacaoEleicao.ABERTA,
    );

    fixture.detectChanges();

    expect(component.cor()).toBe('success');
  });

  it('deve utilizar a cor medium para eleicao encerrada', () => {
    fixture.componentRef.setInput(
      'situacao',
      SituacaoEleicao.ENCERRADA,
    );

    fixture.detectChanges();

    expect(component.cor()).toBe('medium');
  });

  it('deve exibir o texto da situacao no selo', () => {
    fixture.componentRef.setInput(
      'situacao',
      SituacaoEleicao.ABERTA,
    );

    fixture.detectChanges();

    const selo = fixture.nativeElement.querySelector('ion-badge');

    expect(selo).not.toBeNull();
    expect(selo.textContent.trim()).toBe('ABERTA');
  });

  it('deve atualizar a cor e o texto quando a situacao mudar', () => {
    expect(component.cor()).toBe('warning');

    fixture.componentRef.setInput(
      'situacao',
      SituacaoEleicao.ABERTA,
    );

    fixture.detectChanges();

    expect(component.cor()).toBe('success');

    fixture.componentRef.setInput(
      'situacao',
      SituacaoEleicao.ENCERRADA,
    );

    fixture.detectChanges();

    expect(component.cor()).toBe('medium');

    const selo = fixture.nativeElement.querySelector('ion-badge');

    expect(selo.textContent.trim()).toBe('ENCERRADA');
  });
});
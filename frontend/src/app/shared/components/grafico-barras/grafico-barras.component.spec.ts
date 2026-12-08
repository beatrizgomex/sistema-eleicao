import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { GraficoBarrasComponent } from './grafico-barras.component';

describe('GraficoBarrasComponent', () => {
  let fixture: ComponentFixture<GraficoBarrasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GraficoBarrasComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GraficoBarrasComponent);
  });

  it('calcula o percentual de cada barra em relação ao maior total de votos', () => {
    fixture.componentRef.setInput('candidatos', [
      { id: 1, nome: 'Ana', votos: 10 },
      { id: 2, nome: 'Bruno', votos: 5 },
    ]);

    const barras = fixture.componentInstance.barras();

    expect(barras[0].percentual).toBe(100);
    expect(barras[1].percentual).toBe(50);
  });

  it('usa percentual zero quando todos os candidatos têm zero votos', () => {
    fixture.componentRef.setInput('candidatos', [
      { id: 1, nome: 'Ana', votos: 0 },
      { id: 2, nome: 'Bruno', votos: 0 },
    ]);

    const barras = fixture.componentInstance.barras();

    expect(barras.map((b) => b.percentual)).toEqual([0, 0]);
  });

  it('renderiza uma barra por candidato', () => {
    fixture.componentRef.setInput('candidatos', [
      { id: 1, nome: 'Ana', votos: 3 },
      { id: 2, nome: 'Bruno', votos: 1 },
    ]);
    fixture.detectChanges();

    const barras = fixture.nativeElement.querySelectorAll('.barra');
    expect(barras.length).toBe(2);
    expect(barras[0].style.width).toBe('100%');
  });

  it('exibe mensagem quando não há candidatos', () => {
    fixture.componentRef.setInput('candidatos', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.vazio')).not.toBeNull();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EleicaoPage } from './eleicao.page';

describe('EleicaoPage', () => {
  let component: EleicaoPage;
  let fixture: ComponentFixture<EleicaoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(EleicaoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

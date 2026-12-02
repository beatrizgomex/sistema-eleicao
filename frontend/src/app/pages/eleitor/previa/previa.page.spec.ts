import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreviaPage } from './previa.page';

describe('PreviaPage', () => {
  let component: PreviaPage;
  let fixture: ComponentFixture<PreviaPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(PreviaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

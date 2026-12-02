import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParcialPage } from './parcial.page';

describe('ParcialPage', () => {
  let component: ParcialPage;
  let fixture: ComponentFixture<ParcialPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ParcialPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EleitoresPage } from './eleitores.page';

describe('EleitoresPage', () => {
  let component: EleitoresPage;
  let fixture: ComponentFixture<EleitoresPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(EleitoresPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

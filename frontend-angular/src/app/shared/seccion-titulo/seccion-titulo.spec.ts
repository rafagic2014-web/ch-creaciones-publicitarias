import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SeccionTitulo } from './seccion-titulo';

describe('SeccionTitulo', () => {
  let component: SeccionTitulo;
  let fixture: ComponentFixture<SeccionTitulo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeccionTitulo],
    }).compileComponents();

    fixture = TestBed.createComponent(SeccionTitulo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

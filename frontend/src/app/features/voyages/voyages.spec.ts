import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';

import { Voyages } from './voyages';

describe('Voyages', () => {
  let component: Voyages;
  let fixture: ComponentFixture<Voyages>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Voyages],
      providers: [provideHttpClient()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Voyages);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

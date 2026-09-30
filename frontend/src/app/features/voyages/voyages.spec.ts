import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Voyages } from './voyages';

describe('Voyages', () => {
  let component: Voyages;
  let fixture: ComponentFixture<Voyages>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Voyages],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Voyages);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    httpMock.expectOne('/api/trips').flush([
      { id: 't1', name: 'Voyage Test', startDate: '2026-01-01', endDate: '2026-01-05', steps: [] },
    ]);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens the step form when the map is clicked after selecting a trip', () => {
    const selectButton: HTMLButtonElement = fixture.nativeElement.querySelector('.voyages__item');
    selectButton.click();
    fixture.detectChanges();

    const mapElement: HTMLElement = fixture.nativeElement.querySelector('.carte__map');
    const rect = mapElement.getBoundingClientRect();
    mapElement.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
      }),
    );
    fixture.detectChanges();

    const stepNameInput = fixture.nativeElement.querySelector('input[name="stepName"]');
    expect(stepNameInput).toBeTruthy();
  });
});

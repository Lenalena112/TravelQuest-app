import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { Voyages } from './voyages';
import { Carte } from '../carte/carte';

describe('Voyages', () => {
  let component: Voyages;
  let fixture: ComponentFixture<Voyages>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Voyages],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(Voyages);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    httpMock
      .expectOne('/api/trips')
      .flush([
        {
          id: 't1',
          name: 'Voyage Test',
          startDate: '2026-01-01',
          endDate: '2026-01-05',
          steps: [],
        },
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

  it('searches a place via Nominatim and lists the results', () => {
    component.searchQuery = 'Lisbonne';
    component.searchPlace();

    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    req.flush([{ display_name: 'Lisbonne, Portugal', lat: '38.7223', lon: '-9.1393' }]);
    fixture.detectChanges();

    const results = fixture.nativeElement.querySelectorAll(
      '.voyages__search-results .voyages__item',
    );
    expect(results.length).toBe(1);
    expect(results[0].textContent).toContain('Lisbonne, Portugal');
  });

  it('adds a search result as a step of the selected trip', () => {
    const selectButton: HTMLButtonElement = fixture.nativeElement.querySelector('.voyages__item');
    selectButton.click();
    fixture.detectChanges();

    component.addResultAsStep({ displayName: 'Lisbonne, Portugal', lat: 38.7223, lng: -9.1393 });

    const req = httpMock.expectOne('/api/trips/t1/steps');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Lisbonne, Portugal', lat: 38.7223, lng: -9.1393 });
    req.flush({ id: 's1', name: 'Lisbonne, Portugal', note: null, lat: 38.7223, lng: -9.1393 });
    fixture.detectChanges();

    const stepNames = fixture.nativeElement.querySelectorAll('.voyages__step-name');
    expect(stepNames.length).toBe(1);
    expect(stepNames[0].textContent).toContain('Lisbonne, Portugal');
  });

  it('affiche un message quand la recherche ne renvoie aucun résultat', () => {
    component.searchQuery = 'Ville introuvable';
    component.searchPlace();

    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    req.flush([]);
    fixture.detectChanges();

    const error = fixture.nativeElement.querySelector('.trip-form__error');
    expect(error.textContent).toContain('Aucun lieu trouvé.');
  });

  it('affiche un message quand la recherche échoue', () => {
    component.searchQuery = 'Lisbonne';
    component.searchPlace();

    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    req.error(new ProgressEvent('error'), { status: 0 });
    fixture.detectChanges();

    const error = fixture.nativeElement.querySelector('.trip-form__error');
    expect(error.textContent).toContain('Impossible de contacter le service de recherche.');
  });

  it("alerte l'utilisateur quand aucun voyage n'est sélectionné", () => {
    spyOn(window, 'alert');

    component.addResultAsStep({ displayName: 'Lisbonne, Portugal', lat: 38.7223, lng: -9.1393 });

    expect(window.alert).toHaveBeenCalled();
    httpMock.expectNone('/api/trips/t1/steps');
  });

  it("alerte l'utilisateur quand l'ajout d'une étape depuis un résultat échoue", () => {
    spyOn(window, 'alert');

    const selectButton: HTMLButtonElement = fixture.nativeElement.querySelector('.voyages__item');
    selectButton.click();
    fixture.detectChanges();

    component.addResultAsStep({ displayName: 'Lisbonne, Portugal', lat: 38.7223, lng: -9.1393 });

    const req = httpMock.expectOne('/api/trips/t1/steps');
    req.error(new ProgressEvent('error'), { status: 0 });

    expect(window.alert).toHaveBeenCalled();
  });

  it('focusOnResult met à jour la position transmise à app-carte (focusLocation)', () => {
    const carteDebugElement = fixture.debugElement.query(By.directive(Carte));
    const carteComponent = carteDebugElement.componentInstance as Carte;

    expect(carteComponent.focusLocation).toBeNull();

    component.focusOnResult({ displayName: 'Lisbonne, Portugal', lat: 38.7223, lng: -9.1393 });
    fixture.detectChanges();

    expect(carteComponent.focusLocation).toEqual({ lat: 38.7223, lng: -9.1393 });
  });

  it('changer de voyage sélectionné ne vide pas les résultats de recherche affichés', () => {
    // Comportement réel du composant : selectTrip ne touche pas à searchResults. On documente et
    // on protège ce comportement, sans juger s'il devrait être différent (hors périmètre de l'US).
    (component as any).trips.update((trips: any[]) => [
      ...trips,
      {
        id: 't2',
        name: 'Deuxième voyage',
        startDate: '2026-02-01',
        endDate: '2026-02-05',
        steps: [],
      },
    ]);
    fixture.detectChanges();

    component.searchQuery = 'Lisbonne';
    component.searchPlace();
    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    req.flush([{ display_name: 'Lisbonne, Portugal', lat: '38.7223', lon: '-9.1393' }]);
    fixture.detectChanges();

    let results = fixture.nativeElement.querySelectorAll('.voyages__search-results .voyages__item');
    expect(results.length).toBe(1);

    const tripButtons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll(
        '.voyages__list:not(.voyages__search-results) .voyages__item',
      ),
    );
    expect(tripButtons.length).toBe(2);
    tripButtons[1].click();
    fixture.detectChanges();

    results = fixture.nativeElement.querySelectorAll('.voyages__search-results .voyages__item');
    expect(results.length).toBe(1);
    expect(results[0].textContent).toContain('Lisbonne, Portugal');
  });
});

import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { PlaceSearchService } from './place-search.service';

describe('PlaceSearchService', () => {
  let service: PlaceSearchService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(PlaceSearchService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('search envoie un GET vers Nominatim avec la requête et convertit les résultats', () => {
    service.search('Tokyo').subscribe((result) => {
      expect(result).toEqual([{ displayName: 'Tokyo, Japon', lat: 35.6762, lng: 139.6503 }]);
    });

    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('q')).toBe('Tokyo');
    expect(req.request.params.get('format')).toBe('json');

    req.flush([{ display_name: 'Tokyo, Japon', lat: '35.6762', lon: '139.6503' }]);
  });

  it('search propage une erreur HTTP quand Nominatim est indisponible', () => {
    let receivedError: unknown;
    service.search('Tokyo').subscribe({ error: (err) => (receivedError = err) });

    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    req.error(new ProgressEvent('error'), { status: 0 });

    expect(receivedError).toBeTruthy();
  });

  it('search limite le nombre de résultats à 5 via le paramètre limit', () => {
    service.search('Tokyo').subscribe();

    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    expect(req.request.params.get('limit')).toBe('5');

    req.flush([]);
  });

  it('search transmet correctement une requête avec accents et caractères spéciaux', () => {
    const query = "Saint-Étienne & Cie, l'île";

    service.search(query).subscribe();

    // HttpTestingController décode les paramètres : on vérifie que la valeur d'origine
    // (accents, esperluette, apostrophe) est bien celle envoyée, sans corruption d'encodage.
    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    expect(req.request.params.get('q')).toBe(query);

    req.flush([]);
  });

  it('search avec une requête vide envoie tout de même la requête avec un paramètre q vide', () => {
    // Le service ne valide pas la requête : c'est à l'appelant (Voyages.searchPlace) de filtrer
    // les requêtes vides avant d'appeler le service. On documente ici le comportement réel.
    service.search('').subscribe((result) => {
      expect(result).toEqual([]);
    });

    const req = httpMock.expectOne(
      (request) => request.url === 'https://nominatim.openstreetmap.org/search',
    );
    expect(req.request.params.get('q')).toBe('');

    req.flush([]);
  });
});

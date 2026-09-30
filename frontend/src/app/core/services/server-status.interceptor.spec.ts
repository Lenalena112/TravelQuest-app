import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { serverStatusInterceptor } from './server-status.interceptor';
import { ServerStatusService } from './server-status.service';

describe('serverStatusInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let serverStatus: ServerStatusService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([serverStatusInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    serverStatus = TestBed.inject(ServerStatusService);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('marque le serveur indisponible quand un appel /api échoue avec un statut 0', () => {
    http.get('/api/trips').subscribe({ error: () => {} });

    httpMock.expectOne('/api/trips').error(new ProgressEvent('error'), { status: 0 });

    expect(serverStatus.available()).toBeFalse();
  });

  it('ignore les appels vers une API externe (ex. Nominatim) et ne touche pas au statut serveur', () => {
    http.get('https://nominatim.openstreetmap.org/search').subscribe({ error: () => {} });

    httpMock
      .expectOne('https://nominatim.openstreetmap.org/search')
      .error(new ProgressEvent('error'), { status: 0 });

    expect(serverStatus.available()).toBeTrue();
  });

  it('marque le serveur disponible quand un appel /api réussit', () => {
    serverStatus.markUnavailable();

    http.get('/api/trips').subscribe();

    httpMock.expectOne('/api/trips').flush([]);

    expect(serverStatus.available()).toBeTrue();
  });

  it('marque le serveur disponible (et non indisponible) quand un appel /api échoue avec un statut différent de 0, ex. 404', () => {
    http.get('/api/trips/inconnu').subscribe({ error: () => {} });

    httpMock
      .expectOne('/api/trips/inconnu')
      .flush({ message: 'Voyage introuvable' }, { status: 404, statusText: 'Not Found' });

    expect(serverStatus.available()).toBeTrue();
  });
});

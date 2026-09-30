import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { TripService } from './trip.service';
import { Step, StepRequest, Trip, TripRequest } from '../models/trip.model';

describe('TripService', () => {
  let service: TripService;
  let httpMock: HttpTestingController;

  const trip: Trip = {
    id: 't1',
    name: 'Japon',
    startDate: '2026-04-01',
    endDate: '2026-04-15',
    steps: [],
  };
  const step: Step = { id: 's1', name: 'Tokyo', note: null, lat: 35.6762, lng: 139.6503 };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(TripService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('createTrip envoie un POST vers /api/trips et renvoie le voyage créé', () => {
    const request: TripRequest = { name: 'Japon', startDate: '2026-04-01', endDate: '2026-04-15' };

    service.createTrip(request).subscribe((result) => {
      expect(result).toEqual(trip);
    });

    const req = httpMock.expectOne('/api/trips');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(trip);
  });

  it('getTrips envoie un GET vers /api/trips et renvoie la liste des voyages', () => {
    service.getTrips().subscribe((result) => {
      expect(result).toEqual([trip]);
    });

    const req = httpMock.expectOne('/api/trips');
    expect(req.request.method).toBe('GET');
    req.flush([trip]);
  });

  it('updateTrip envoie un PUT vers /api/trips/:id et renvoie le voyage mis à jour', () => {
    const request: TripRequest = {
      name: 'Japon (v2)',
      startDate: '2026-05-01',
      endDate: '2026-05-10',
    };

    service.updateTrip('t1', request).subscribe((result) => {
      expect(result).toEqual(trip);
    });

    const req = httpMock.expectOne('/api/trips/t1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush(trip);
  });

  it('deleteTrip envoie un DELETE vers /api/trips/:id', () => {
    service.deleteTrip('t1').subscribe();

    const req = httpMock.expectOne('/api/trips/t1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it("addStep envoie un POST vers /api/trips/:id/steps et renvoie l'étape créée", () => {
    const request: StepRequest = { name: 'Tokyo', lat: 35.6762, lng: 139.6503 };

    service.addStep('t1', request).subscribe((result) => {
      expect(result).toEqual(step);
    });

    const req = httpMock.expectOne('/api/trips/t1/steps');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(request);
    req.flush(step);
  });

  it("updateStep envoie un PUT vers /api/trips/:tripId/steps/:stepId et renvoie l'étape mise à jour", () => {
    const request: StepRequest = { name: 'Tokyo (v2)', lat: 35.6762, lng: 139.6503 };

    service.updateStep('t1', 's1', request).subscribe((result) => {
      expect(result).toEqual(step);
    });

    const req = httpMock.expectOne('/api/trips/t1/steps/s1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(request);
    req.flush(step);
  });

  it('deleteStep envoie un DELETE vers /api/trips/:tripId/steps/:stepId', () => {
    service.deleteStep('t1', 's1').subscribe();

    const req = httpMock.expectOne('/api/trips/t1/steps/s1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});

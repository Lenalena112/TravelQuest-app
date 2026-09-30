import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Step, StepRequest, Trip, TripRequest } from '../models/trip.model';

const API_URL = '/api/trips';

@Injectable({ providedIn: 'root' })
export class TripService {
  private readonly http = inject(HttpClient);

  createTrip(request: TripRequest): Observable<Trip> {
    return this.http.post<Trip>(API_URL, request);
  }

  getTrips(): Observable<Trip[]> {
    return this.http.get<Trip[]>(API_URL);
  }

  updateTrip(id: string, request: TripRequest): Observable<Trip> {
    return this.http.put<Trip>(`${API_URL}/${id}`, request);
  }

  deleteTrip(id: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${id}`);
  }

  addStep(tripId: string, request: StepRequest): Observable<Step> {
    return this.http.post<Step>(`${API_URL}/${tripId}/steps`, request);
  }

  updateStep(tripId: string, stepId: string, request: StepRequest): Observable<Step> {
    return this.http.put<Step>(`${API_URL}/${tripId}/steps/${stepId}`, request);
  }

  deleteStep(tripId: string, stepId: string): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${tripId}/steps/${stepId}`);
  }
}

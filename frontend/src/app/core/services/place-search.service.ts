import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { PlaceResult } from '../models/place.model';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

interface NominatimResult {
  display_name: string;
  lat: string;
  lon: string;
}

@Injectable({ providedIn: 'root' })
export class PlaceSearchService {
  private readonly http = inject(HttpClient);

  search(query: string): Observable<PlaceResult[]> {
    const params = new HttpParams().set('format', 'json').set('limit', '5').set('q', query);

    return this.http.get<NominatimResult[]>(NOMINATIM_URL, { params }).pipe(
      map((results) =>
        results.map((result) => ({
          displayName: result.display_name,
          lat: parseFloat(result.lat),
          lng: parseFloat(result.lon),
        })),
      ),
    );
  }
}

import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ServerStatusService {
  private readonly _available = signal(true);

  readonly available = this._available.asReadonly();

  markUnavailable(): void {
    this._available.set(false);
  }

  markAvailable(): void {
    this._available.set(true);
  }
}

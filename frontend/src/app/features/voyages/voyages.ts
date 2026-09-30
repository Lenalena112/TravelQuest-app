import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Carte } from '../carte/carte';
import { TripService } from '../../core/services/trip.service';
import { Trip, TripRequest } from '../../core/models/trip.model';

@Component({
  selector: 'app-voyages',
  imports: [FormsModule, Carte],
  templateUrl: './voyages.html',
  styleUrl: './voyages.css',
})
export class Voyages implements OnInit {
  private readonly tripService = inject(TripService);

  protected readonly trips = signal<Trip[]>([]);
  protected readonly selectedTripId = signal<string | null>(null);
  protected readonly showForm = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly loadError = signal<string | null>(null);

  protected readonly form = {
    name: '',
    startDate: '',
    endDate: '',
  };

  ngOnInit(): void {
    this.tripService.getTrips().subscribe({
      next: (trips) => this.trips.set(trips),
      error: () => this.loadError.set('Impossible de charger les voyages.'),
    });
  }

  selectTrip(trip: Trip): void {
    this.selectedTripId.set(trip.id);
  }

  deleteTrip(trip: Trip, event: Event): void {
    event.stopPropagation();

    const confirmed = window.confirm(`Supprimer le voyage « ${trip.name} » ?`);
    if (!confirmed) {
      return;
    }

    this.tripService.deleteTrip(trip.id).subscribe({
      next: () => {
        this.trips.update((trips) => trips.filter((t) => t.id !== trip.id));
        if (this.selectedTripId() === trip.id) {
          this.selectedTripId.set(null);
        }
      },
      error: () => {
        window.alert('Impossible de supprimer ce voyage. Réessayez plus tard.');
      },
    });
  }

  openForm(): void {
    this.showForm.set(true);
    this.errorMessage.set(null);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.resetForm();
  }

  submitForm(): void {
    this.errorMessage.set(null);

    if (!this.form.name.trim()) {
      this.errorMessage.set('Le nom du voyage est obligatoire.');
      return;
    }
    if (!this.form.startDate || !this.form.endDate) {
      this.errorMessage.set('Les dates de début et de fin sont obligatoires.');
      return;
    }
    if (this.form.endDate < this.form.startDate) {
      this.errorMessage.set('La date de fin ne peut pas être avant la date de début.');
      return;
    }

    const request: TripRequest = {
      name: this.form.name.trim(),
      startDate: this.form.startDate,
      endDate: this.form.endDate,
    };

    this.tripService.createTrip(request).subscribe({
      next: (trip) => {
        this.trips.update((trips) => [...trips, trip]);
        this.cancelForm();
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message ?? 'Une erreur est survenue.');
      },
    });
  }

  private resetForm(): void {
    this.form.name = '';
    this.form.startDate = '';
    this.form.endDate = '';
  }
}

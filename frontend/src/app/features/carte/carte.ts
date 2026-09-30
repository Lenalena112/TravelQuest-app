import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { Step } from '../../core/models/trip.model';

const EUROPE_CENTER: L.LatLngTuple = [50, 15];
const INITIAL_ZOOM = 4;

// Le bundler Angular casse la résolution des icônes par défaut de Leaflet (chemins relatifs) :
// on les repointe explicitement vers les copies servies depuis public/leaflet.
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'leaflet/marker-icon-2x.png',
  iconUrl: 'leaflet/marker-icon.png',
  shadowUrl: 'leaflet/marker-shadow.png',
});

@Component({
  selector: 'app-carte',
  imports: [],
  templateUrl: './carte.html',
  styleUrl: './carte.css',
})
export class Carte implements AfterViewInit, OnChanges, OnDestroy {
  @Input() steps: Step[] = [];
  @Input() focusLocation: { lat: number; lng: number } | null = null;
  @Output() mapClick = new EventEmitter<L.LatLng>();
  @Output() deleteStep = new EventEmitter<string>();

  @ViewChild('mapContainer') private mapContainer!: ElementRef<HTMLDivElement>;

  private map?: L.Map;
  private markers: L.Marker[] = [];
  private polyline?: L.Polyline;

  ngAfterViewInit(): void {
    this.map = L.map(this.mapContainer.nativeElement).setView(EUROPE_CENTER, INITIAL_ZOOM);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.map.on('click', (event: L.LeafletMouseEvent) => this.mapClick.emit(event.latlng));

    this.renderSteps();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['steps'] && this.map) {
      this.renderSteps();
    }
    if (changes['focusLocation'] && this.map && this.focusLocation) {
      this.map.setView([this.focusLocation.lat, this.focusLocation.lng], 13);
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private renderSteps(): void {
    this.markers.forEach((marker) => marker.remove());
    this.markers = this.steps.map((step, index) => {
      const marker = L.marker([step.lat, step.lng]).addTo(this.map!);
      marker.bindPopup(this.buildPopupContent(step, index + 1));
      return marker;
    });

    this.polyline?.remove();
    this.polyline = undefined;

    if (this.steps.length === 0) {
      return;
    }

    const points: L.LatLngTuple[] = this.steps.map((step) => [step.lat, step.lng]);

    if (points.length > 1) {
      this.polyline = L.polyline(points, {
        color: this.getThemeColor('--color-primary'),
        weight: 3,
        opacity: 0.85,
      }).addTo(this.map!);

      this.map!.fitBounds(L.latLngBounds(points), { padding: [40, 40] });
    } else {
      this.map!.setView(points[0], 13);
    }
  }

  private getThemeColor(variableName: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(variableName).trim();
  }

  private buildPopupContent(step: Step, number: number): HTMLElement {
    const container = document.createElement('div');

    const title = document.createElement('strong');
    title.textContent = `${number}. ${step.name}`;
    container.appendChild(title);

    if (step.note) {
      const note = document.createElement('p');
      note.textContent = step.note;
      container.appendChild(note);
    }

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'carte-popup__delete';
    deleteButton.textContent = 'Supprimer';
    deleteButton.addEventListener('click', (event) => {
      // Empêche le clic de se propager à la carte (qui ouvrirait sinon le formulaire de nouvelle étape).
      event.stopPropagation();
      this.deleteStep.emit(step.id);
    });
    container.appendChild(deleteButton);

    return container;
  }
}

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

@Component({
  selector: 'app-carte',
  imports: [],
  templateUrl: './carte.html',
  styleUrl: './carte.css',
})
export class Carte implements AfterViewInit, OnChanges, OnDestroy {
  @Input() steps: Step[] = [];
  @Output() mapClick = new EventEmitter<L.LatLng>();

  @ViewChild('mapContainer') private mapContainer!: ElementRef<HTMLDivElement>;

  private map?: L.Map;
  private markers: L.Marker[] = [];

  ngAfterViewInit(): void {
    this.map = L.map(this.mapContainer.nativeElement).setView(EUROPE_CENTER, INITIAL_ZOOM);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(this.map);

    this.map.on('click', (event: L.LeafletMouseEvent) => {
      console.log('[Carte] clic Leaflet détecté', event.latlng);
      this.mapClick.emit(event.latlng);
    });

    this.renderSteps();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['steps'] && this.map) {
      this.renderSteps();
    }
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  private renderSteps(): void {
    this.markers.forEach((marker) => marker.remove());
    this.markers = this.steps.map((step) => L.marker([step.lat, step.lng]).addTo(this.map!));
  }
}
